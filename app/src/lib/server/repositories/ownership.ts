import { ObjectId } from 'mongodb';
import { getCollections } from '#lib/server/db/collections.ts';
import type { RecipeDoc } from '#lib/server/db/schema.ts';

export function authorIdOf(userId: string): ObjectId | null {
	return ObjectId.isValid(userId) ? new ObjectId(userId) : null;
}

export async function findOwnedRecipe(
	userId: string,
	recipeId: ObjectId
): Promise<RecipeDoc | null> {
	const authorId = authorIdOf(userId);
	if (!authorId) return null;
	const { recipes } = await getCollections();
	return recipes.findOne({ _id: recipeId, authorId });
}

export function getBestVariationRef(recipe: Pick<RecipeDoc, 'variations' | 'bestVariationId'>) {
	return (
		recipe.variations.find((ref) => ref && recipe.bestVariationId?.equals(ref._id)) ??
		recipe.variations.find((ref) => ref !== null)
	);
}
