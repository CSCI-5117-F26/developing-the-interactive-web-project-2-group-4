import { MongoServerError, ObjectId } from 'mongodb';
import { getCollections } from '#lib/server/db/collections.ts';
import { toVariationData } from '#lib/server/db/mappers.ts';
import type { VariationDoc } from '#lib/server/db/schema.ts';
import type { VariationContent, VariationData, VariationPatch } from '#lib/types/recipe.ts';
import { emptyVariationContent } from '#lib/utils/recipe.ts';
import { rememberIngredientNames } from './ingredients.ts';

export async function getVariationByNumber(
	userId: string,
	recipeId: ObjectId,
	number: number
): Promise<VariationData | null> {
	const { variations } = await getCollections();
	const doc = await variations.findOne({ userId, recipeId, number });
	return doc ? toVariationData(doc) : null;
}

export async function updateVariation(
	userId: string,
	variationId: ObjectId,
	patch: VariationPatch
): Promise<string | null> {
	const { variations, recipes } = await getCollections();
	const updatedAt = new Date();
	const doc = await variations.findOneAndUpdate(
		{ _id: variationId, userId },
		{ $set: { ...patch, updatedAt } },
		{ projection: { recipeId: 1 } }
	);
	if (!doc) return null;

	await Promise.all([
		recipes.updateOne({ _id: doc.recipeId, userId }, { $set: { updatedAt } }),
		patch.ingredients &&
			rememberIngredientNames(
				userId,
				patch.ingredients.map((line) => line.name)
			)
	]);
	return updatedAt.toISOString();
}

export async function createVariation(
	userId: string,
	recipeId: ObjectId,
	content: Partial<VariationContent> = {},
	copyFrom?: number
): Promise<number> {
	const { variations } = await getCollections();
	const source = copyFrom ? await variations.findOne({ userId, recipeId, number: copyFrom }) : null;
	const base = source ? pickContent(source) : emptyVariationContent();

	for (let attempt = 0; attempt < 3; attempt++) {
		const last = await variations.findOne(
			{ recipeId },
			{ sort: { number: -1 }, projection: { number: 1 } }
		);
		const number = (last?.number ?? 0) + 1;
		const now = new Date();
		const doc: VariationDoc = {
			_id: new ObjectId(),
			...base,
			...content,
			recipeId,
			userId,
			number,
			createdAt: now,
			updatedAt: now
		};
		try {
			await variations.insertOne(doc);
			return number;
		} catch (error) {
			if (!(error instanceof MongoServerError && error.code === 11000)) throw error;
		}
	}
	throw new Error('Could not create a variation, please try again.');
}

export async function deleteVariationsOfRecipe(userId: string, recipeId: ObjectId) {
	const { variations } = await getCollections();
	await variations.deleteMany({ userId, recipeId });
}

function pickContent(doc: VariationContent): VariationContent {
	const { name, cuisine, course, duration, image, notes, nutrition } = doc;
	const { ingredients, preparation, procedure } = doc;
	return {
		name,
		cuisine,
		course,
		duration,
		image,
		notes,
		nutrition,
		ingredients,
		preparation,
		procedure
	};
}