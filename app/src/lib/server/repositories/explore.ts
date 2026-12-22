import { type Filter, MongoServerError, ObjectId } from 'mongodb';
import { DEFAULT_COURSE } from '#lib/constants/recipe.ts';
import { getCollections } from '#lib/server/db/collections.ts';
import { toRecipeData, toVariationData } from '#lib/server/db/mappers.ts';
import type { RecipeDoc, RecipeVariationDoc } from '#lib/server/db/schema.ts';
import type { ExploreCard, LikeState } from '#lib/types/explore.ts';
import type { RecipeData, VariationData } from '#lib/types/recipe.ts';
import { isCourse } from '#lib/utils/recipe.ts';
import { getIngredientNames } from './ingredients.ts';
import { authorIdOf } from './ownership.ts';
import { newVariationDoc } from './variations.ts';

const FEED_LIMIT = 200;
const DUPLICATE_KEY = 11000;

export const exploreImageUrl = (id: string, version: Date | undefined) =>
	`/api/explore/${id}/image?v=${version?.getTime() ?? 0}`;

function publicTitle(publicName: string | undefined, recipeName: string): string {
	return publicName?.trim() || recipeName.trim() || 'Untitled recipe';
}

interface FeedRow {
	_id: ObjectId;
	likes?: number;
	updatedAt?: Date;
	hasImage: boolean;
	publicName?: string;
	recipe: Pick<RecipeDoc, '_id' | 'authorId' | 'name' | 'cuisine' | 'course' | 'durationMinutes'>;
}

export async function listExploreCards(userId: string): Promise<ExploreCard[]> {
	const me = authorIdOf(userId);
	return me ? findCards(me, {}, FEED_LIMIT) : [];
}

export async function listPostedCards(userId: string): Promise<ExploreCard[]> {
	const me = authorIdOf(userId);
	if (!me) return [];

	const { recipes } = await getCollections();
	const own = await recipes.find({ authorId: me }, { projection: { _id: 1 } }).toArray();
	if (own.length === 0) return [];

	return findCards(me, { recipeId: { $in: own.map((recipe) => recipe._id) } }, FEED_LIMIT);
}

export async function getExploreCards(userId: string, ids: ObjectId[]): Promise<ExploreCard[]> {
	const me = authorIdOf(userId);
	if (!me || ids.length === 0) return [];

	const cards = await findCards(me, { _id: { $in: ids } }, ids.length);
	const byId = new Map(cards.map((card) => [card.id, card]));
	return ids.flatMap((id) => byId.get(id.toHexString()) ?? []);
}

export async function getExploreCardsForRecipes(
	userId: string,
	recipeIds: ObjectId[],
	limit: number
): Promise<ExploreCard[]> {
	const me = authorIdOf(userId);
	if (!me || recipeIds.length === 0) return [];
	return findCards(me, { recipeId: { $in: recipeIds } }, limit);
}

async function findCards(
	me: ObjectId,
	filter: Filter<RecipeVariationDoc>,
	limit: number
): Promise<ExploreCard[]> {
	const { recipes, variations } = await getCollections();
	const rows = await variations
		.aggregate<FeedRow>([
			{ $match: { ...filter, visibility: true } },
			{ $sort: { likes: -1, _id: -1 } },
			{
				$project: {
					recipeId: 1,
					likes: 1,
					updatedAt: 1,
					publicName: 1,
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
			{ $limit: limit }
		])
		.toArray();

	const liked = await likedIds(
		me,
		rows.map((row) => row._id)
	);

	return rows.map(({ _id, likes: count, updatedAt, hasImage, publicName, recipe }) => {
		const id = _id.toHexString();
		return {
			id,
			title: publicTitle(publicName, recipe.name),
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
		recipe: { ...toRecipeData(recipe), title: publicTitle(doc.publicName, recipe.name) },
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

export type LikeResult = LikeState | 'not-found';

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
		if (!variation.visibility) return 'not-found';
		const recipe = await recipes.findOne(
			{ _id: variation.recipeId },
			{ projection: { _id: 1 } }
		);
		if (!recipe) return 'not-found';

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

export async function copyExploreRecipe(
	userId: string,
	variationId: ObjectId
): Promise<string | null> {
	const authorId = authorIdOf(userId);
	if (!authorId) return null;

	const { recipes, variations } = await getCollections();
	const source = await variations.findOne({ _id: variationId, visibility: true });
	if (!source) return null;
	const original = await recipes.findOne({ _id: source.recipeId });
	if (!original) return null;

	const recipeId = new ObjectId();
	const variation = newVariationDoc(recipeId, 'Original');
	const { notes, pictureKey, prep, steps, ingredients, nutritionalValue } = source;
	Object.assign(variation, { prep, steps, ingredients });
	if (notes !== undefined) variation.notes = notes;
	if (pictureKey !== undefined) variation.pictureKey = pictureKey;
	if (nutritionalValue !== undefined) variation.nutritionalValue = nutritionalValue;

	const doc: RecipeDoc = {
		_id: recipeId,
		authorId,
		name: publicTitle(source.publicName, original.name),
		description: '',
		cuisine: original.cuisine ?? '',
		...(original.durationMinutes !== undefined && { durationMinutes: original.durationMinutes }),
		course: isCourse(original.course) ? original.course : DEFAULT_COURSE,
		variations: [{ _id: variation._id, name: variation.name }],
		updatedAt: new Date()
	};

	await variations.insertOne(variation);
	try {
		await recipes.insertOne(doc);
	} catch (error) {
		await variations.deleteOne({ _id: variation._id });
		throw error;
	}
	return recipeId.toHexString();
}