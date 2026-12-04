import { ObjectId } from 'mongodb';
import { DEFAULT_COURSE } from '#lib/constants/recipe.ts';
import { getCollections } from '#lib/server/db/collections.ts';
import { toRecipeData } from '#lib/server/db/mappers.ts';
import type { RecipeDoc } from '#lib/server/db/schema.ts';
import type { Course, RecipeData, RecipePatch } from '#lib/types/recipe.ts';
import { authorIdOf, findOwnedRecipe } from './ownership.ts';
import { newVariationDoc } from './variations.ts';

export async function getRecipe(userId: string, recipeId: ObjectId): Promise<RecipeData | null> {
	const doc = await findOwnedRecipe(userId, recipeId);
	return doc ? toRecipeData(doc) : null;
}

export interface NewRecipe {
	title: string;
	cuisine: string;
	durationMinutes: number;
	course?: Course;
}

export async function createRecipe(userId: string, recipe: NewRecipe): Promise<RecipeData> {
	const authorId = authorIdOf(userId);
	if (!authorId) throw new Error('Unknown user.');

	const { recipes, variations } = await getCollections();
	const recipeId = new ObjectId();
	const variation = newVariationDoc(recipeId, 'Original');
	const doc: RecipeDoc = {
		_id: recipeId,
		authorId,
		name: recipe.title,
		description: '',
		cuisine: recipe.cuisine,
		durationMinutes: recipe.durationMinutes,
		course: recipe.course ?? DEFAULT_COURSE,
		variations: [{ _id: variation._id, name: variation.name }],
		updatedAt: new Date()
	};
	await recipes.insertOne(doc);
	await variations.insertOne(variation);
	return toRecipeData(doc);
}

export async function updateRecipe(
	userId: string,
	recipeId: ObjectId,
	patch: RecipePatch
): Promise<boolean> {
	const authorId = authorIdOf(userId);
	if (!authorId) return false;

	const set: Partial<RecipeDoc> = { updatedAt: new Date() };
	if (patch.title !== undefined) set.name = patch.title;
	if (patch.cuisine !== undefined) set.cuisine = patch.cuisine;
	if (patch.course !== undefined) set.course = patch.course;
	if (patch.durationMinutes != null) set.durationMinutes = patch.durationMinutes;

	const { recipes } = await getCollections();
	const result = await recipes.updateOne({ _id: recipeId, authorId }, { $set: set });
	return result.matchedCount === 1;
}

export async function deleteRecipe(userId: string, recipeId: ObjectId): Promise<boolean> {
	const authorId = authorIdOf(userId);
	if (!authorId) return false;

	const { recipes, variations } = await getCollections();
	const result = await recipes.deleteOne({ _id: recipeId, authorId });
	if (result.deletedCount === 1) await variations.deleteMany({ recipeId });
	return result.deletedCount === 1;
}