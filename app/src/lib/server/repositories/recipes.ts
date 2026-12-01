import { ObjectId } from 'mongodb';
import { getCollections } from '#lib/server/db/collections.ts';
import { toRecipeData } from '#lib/server/db/mappers.ts';
import type { RecipeData } from '#lib/types/recipe.ts';
import { createVariation, deleteVariationsOfRecipe } from './variations.ts';

export async function getRecipe(userId: string, recipeId: ObjectId): Promise<RecipeData | null> {
	const { recipes } = await getCollections();
	const doc = await recipes.findOne({ _id: recipeId, userId });
	return doc ? toRecipeData(doc) : null;
}

export async function createRecipe(userId: string, title: string): Promise<RecipeData> {
	const { recipes } = await getCollections();
	const now = new Date();
	const recipeId = new ObjectId();
	await recipes.insertOne({ _id: recipeId, userId, title, createdAt: now, updatedAt: now });
	await createVariation(userId, recipeId, { name: 'Original' });
	return { id: recipeId.toHexString(), title };
}

export async function renameRecipe(
	userId: string,
	recipeId: ObjectId,
	title: string
): Promise<boolean> {
	const { recipes } = await getCollections();
	const result = await recipes.updateOne(
		{ _id: recipeId, userId },
		{ $set: { title, updatedAt: new Date() } }
	);
	return result.matchedCount === 1;
}

export async function deleteRecipe(userId: string, recipeId: ObjectId): Promise<boolean> {
	const { recipes } = await getCollections();
	const result = await recipes.deleteOne({ _id: recipeId, userId });
	if (result.deletedCount === 1) await deleteVariationsOfRecipe(userId, recipeId);
	return result.deletedCount === 1;
}