import { error } from '@sveltejs/kit';
import { requirePageUser } from '#lib/server/auth/guards.ts';
import { toObjectId } from '#lib/server/http.ts';
import { toRecipeData } from '#lib/server/db/mappers.ts';
import { findOwnedRecipe } from '#lib/server/repositories/ownership.ts';
import { getVariationByNumber } from '#lib/server/repositories/variations.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = requirePageUser(locals);
	const recipeId = toObjectId(params.recipeId);
	const variationId = toObjectId(params.variationId);
	const recipe = await findOwnedRecipe(user.id, recipeId);
	if (!recipe) error(404, 'Recipe not found');

	const index = recipe.variations.findIndex((ref) => ref?._id.equals(variationId));
	if (index === -1) error(404, 'Variation not found');

	const variation = await getVariationByNumber(user.id, recipeId, index + 1);
	if (!variation) error(404, 'Variation not found');

	return { recipe: toRecipeData(recipe), variation };
};
