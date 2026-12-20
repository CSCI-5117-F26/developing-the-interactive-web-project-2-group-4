import { MongoServerError, ObjectId } from 'mongodb';
import { DEFAULT_COURSE } from '#lib/constants/recipe.ts';
import { getCollections } from '#lib/server/db/collections.ts';
import { toRecipeData, toVariationData } from '#lib/server/db/mappers.ts';
import type { RecipeDoc } from '#lib/server/db/schema.ts';
import type { ExploreCard, LikeState } from '#lib/types/explore.ts';
import type { RecipeData, VariationData } from '#lib/types/recipe.ts';
import { isCourse } from '#lib/utils/recipe.ts';
import { getIngredientNames } from './ingredients.ts';
import { authorIdOf } from './ownership.ts';

const FEED_LIMIT = 200;
const DUPLICATE_KEY = 11000;

export const exploreImageUrl = (id: string, version: Date | undefined) =>
	`/api/explore/${id}/image?v=${version?.getTime() ?? 0}`;

interface FeedRow {
	_id: ObjectId;
	likes?: number;
	updatedAt?: Date;
	hasImage: boolean;
	recipe: Pick<RecipeDoc, '_id' | 'authorId' | 'name' | 'cuisine' | 'course' | 'durationMinutes'>;
}

/**
 * Every posted variation, most liked first, including the viewer's own (flagged `own`). The photo is served by a
 * separate endpoint so the feed does not ship every image as an inline data URL.
 */
export async function listExploreCards(userId: string): Promise<ExploreCard[]> {
	const me = authorIdOf(userId);
	if (!me) return [];

	const { recipes, variations } = await getCollections();
	const rows = await variations
		.aggregate<FeedRow>([
			{ $match: { visibility: true } },
			{ $sort: { likes: -1, _id: -1 } },
			{
				$project: {
					recipeId: 1,
					likes: 1,
					updatedAt: 1,
					hasImage: {
						$and: [{ $eq: [{ $type: '$pictureKey' }, 'string'] }, { $ne: ['$pictureKey', ''] }]
					}
				}
			},
			{
				$lookup: {
					from: recipes.collectionName,
					localField: 'recipeId',
					foreignField: '_id',
					as: 'recipe',
					pipeline: [
						{ $project: { authorId: 1, name: 1, cuisine: 1, course: 1, durationMinutes: 1 } }
					]
				}
			},
			{ $unwind: '$recipe' },
			{ $limit: FEED_LIMIT }
		])
		.toArray();

	const liked = await likedIds(
		me,
		rows.map((row) => row._id)
	);

	return rows.map(({ _id, likes: count, updatedAt, hasImage, recipe }) => {
		const id = _id.toHexString();
		return {
			id,
			title: recipe.name,
			cuisine: recipe.cuisine ?? '',
			course: isCourse(recipe.course) ? recipe.course : DEFAULT_COURSE,
			durationMinutes: recipe.durationMinutes ?? null,
			image: hasImage ? exploreImageUrl(id, updatedAt) : null,
			likes: count ?? 0,
			liked: liked.has(id),
			own: recipe.authorId.equals(me)
		};
	});
}

async function likedIds(userId: ObjectId, ids: ObjectId[]): Promise<Set<string>> {
	if (ids.length === 0) return new Set();
	const { likes } = await getCollections();
	const docs = await likes
		.find({ userId, variationId: { $in: ids } }, { projection: { variationId: 1 } })
		.toArray();
	return new Set(docs.map((doc) => doc.variationId.toHexString()));
}

export interface ExploreRecipe extends LikeState {
	recipe: RecipeData;
	variation: VariationData;
	/** True when the viewer is the one who posted it; they cannot like it. */
	own: boolean;
}

export async function getExploreRecipe(
	userId: string,
	variationId: ObjectId
): Promise<ExploreRecipe | null> {
	const me = authorIdOf(userId);
	if (!me) return null;

	const { recipes, variations, likes } = await getCollections();
	const doc = await variations.findOne({ _id: variationId, visibility: true });
	if (!doc) return null;

	const [recipe, names, like] = await Promise.all([
		recipes.findOne({ _id: doc.recipeId }),
		getIngredientNames((doc.ingredients ?? []).map((item) => item.ingredientId)),
		likes.findOne({ userId: me, variationId }, { projection: { _id: 1 } })
	]);
	if (!recipe) return null;

	const variation = toVariationData(doc, 1, names);
	if (variation.image) variation.image = exploreImageUrl(variation.id, doc.updatedAt);

	return {
		recipe: toRecipeData(recipe),
		variation,
		likes: doc.likes ?? 0,
		liked: like !== null,
		own: recipe.authorId.equals(me)
	};
}

export async function getExploreImage(variationId: ObjectId): Promise<string | null> {
	const { variations } = await getCollections();
	const doc = await variations.findOne(
		{ _id: variationId, visibility: true },
		{ projection: { pictureKey: 1 } }
	);
	return doc?.pictureKey || null;
}

export type LikeResult = LikeState | 'not-found' | 'own';

/**
 * Records or removes the viewer's like. The unique (userId, variationId) index
 * means repeated clicks can never count twice; the counter on the variation is
 * only moved when a like document was actually inserted or deleted.
 */
export async function setLike(
	userId: string,
	variationId: ObjectId,
	liked: boolean
): Promise<LikeResult> {
	const me = authorIdOf(userId);
	if (!me) return 'not-found';

	const { recipes, variations, likes } = await getCollections();
	const variation = await variations.findOne(
		{ _id: variationId },
		{ projection: { recipeId: 1, visibility: 1, likes: 1 } }
	);
	if (!variation) return 'not-found';

	if (liked) {
		// Only posted recipes can gain likes. Unliking stays allowed after the
		// creator unposts, so nobody is stuck with a like they cannot take back.
		if (!variation.visibility) return 'not-found';
		const recipe = await recipes.findOne(
			{ _id: variation.recipeId },
			{ projection: { authorId: 1 } }
		);
		if (!recipe) return 'not-found';
		if (recipe.authorId.equals(me)) return 'own';

		// Upsert only inserts when this user has no like yet, so a repeat click is a
		// no-op even before the unique index exists; the index covers concurrent clicks.
		let inserted = false;
		try {
			const result = await likes.updateOne(
				{ userId: me, variationId },
				{ $setOnInsert: { _id: new ObjectId(), createdAt: new Date() } },
				{ upsert: true }
			);
			inserted = result.upsertedCount === 1;
		} catch (error) {
			if (!(error instanceof MongoServerError && error.code === DUPLICATE_KEY)) throw error;
		}
		if (!inserted) return { liked: true, likes: variation.likes ?? 0 };

		const updated = await variations.findOneAndUpdate(
			{ _id: variationId },
			{ $inc: { likes: 1 } },
			{ returnDocument: 'after', projection: { likes: 1 } }
		);
		return { liked: true, likes: updated?.likes ?? 0 };
	}

	const removed = await likes.deleteOne({ userId: me, variationId });
	if (removed.deletedCount === 0) return { liked: false, likes: variation.likes ?? 0 };

	const updated = await variations.findOneAndUpdate(
		{ _id: variationId },
		[{ $set: { likes: { $max: [0, { $subtract: [{ $ifNull: ['$likes', 0] }, 1] }] } } }],
		{ returnDocument: 'after', projection: { likes: 1 } }
	);
	return { liked: false, likes: updated?.likes ?? 0 };
}
