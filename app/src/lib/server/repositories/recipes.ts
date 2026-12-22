import { ObjectId } from 'mongodb';
import { DEFAULT_COURSE } from '#lib/constants/recipe.ts';
import { getCollections } from '#lib/server/db/collections.ts';
import { toRecipeData } from '#lib/server/db/mappers.ts';
import type { RecipeDoc } from '#lib/server/db/schema.ts';
import type { Course, RecipeData, RecipePatch, VariationPatch } from '#lib/types/recipe.ts';
import { authorIdOf, findOwnedRecipe } from './ownership.ts';
import { newVariationDoc, variationFields } from './variations.ts';

export async function getRecipe(userId: string, recipeId: ObjectId): Promise<RecipeData | null> {
	const doc = await findOwnedRecipe(userId, recipeId);
	return doc ? toRecipeData(doc) : null;
}

export async function listRecipes(userId: string, includeVariations = false) {
	const authorId = authorIdOf(userId);
	if (!authorId) return [];

	const { recipes } = await getCollections();
	return recipes
		.find({ authorId })
		.sort({ updatedAt: -1, _id: -1 })
		.project<Pick<RecipeDoc, '_id' | 'name'> & Partial<Pick<RecipeDoc, 'variations'>>>({
			name: 1,
			...(includeVariations && { variations: 1 })
		})
		.map(({ _id, name, variations }) => ({
			id: _id.toHexString(),
			title: name,
			variations: (variations ?? []).flatMap((ref) =>
				ref ? [{ id: ref._id.toHexString(), title: ref.name }] : []
			)
		}))
		.toArray();
}

export interface NewRecipe {
	title: string;
	cuisine?: string;
	durationMinutes?: number;
	course?: Course;
	variation?: VariationPatch;
}

export async function createRecipe(userId: string, recipe: NewRecipe): Promise<RecipeData> {
	const authorId = authorIdOf(userId);
	if (!authorId) throw new Error('Unknown user.');

	const { recipes, variations } = await getCollections();
	const recipeId = new ObjectId();
	const variation = newVariationDoc(recipeId, 'Original');
	if (recipe.variation) Object.assign(variation, await variationFields(recipe.variation));
	const doc: RecipeDoc = {
		_id: recipeId,
		authorId,
		name: recipe.title,
		description: '',
		cuisine: recipe.cuisine ?? '',
		...(recipe.durationMinutes !== undefined && { durationMinutes: recipe.durationMinutes }),
		course: recipe.course ?? DEFAULT_COURSE,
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

export async function setBestVariation(
	userId: string,
	recipeId: ObjectId,
	variationId: ObjectId
): Promise<boolean> {
	const authorId = authorIdOf(userId);
	if (!authorId) return false;

	const { recipes } = await getCollections();
	const result = await recipes.updateOne(
		{ _id: recipeId, authorId, 'variations._id': variationId },
		{ $set: { bestVariationId: variationId } }
	);
	return result.matchedCount === 1;
}

export async function deleteRecipe(userId: string, recipeId: ObjectId): Promise<boolean> {
	const authorId = authorIdOf(userId);
	if (!authorId) return false;

	const { recipes, variations, likes } = await getCollections();
	const result = await recipes.deleteOne({ _id: recipeId, authorId });
	if (result.deletedCount !== 1) return false;

	const variationIds = await variations.distinct('_id', { recipeId });
	await variations.deleteMany({ recipeId });
	if (variationIds.length) await likes.deleteMany({ variationId: { $in: variationIds } });
	return true;
}
