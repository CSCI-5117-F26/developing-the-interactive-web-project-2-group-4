import { error } from '@sveltejs/kit';
import { requirePageUser } from '#lib/server/auth/guards.ts';
import { toObjectId } from '#lib/server/http.ts';
import { getRecipe } from '#lib/server/repositories/recipes.ts';
import { getVariationByNumber } from '#lib/server/repositories/variations.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = requirePageUser(locals);
	const recipeId = toObjectId(params.recipeId);

	const [recipe, variation] = await Promise.all([
		getRecipe(user.id, recipeId),
		getVariationByNumber(user.id, recipeId, params.variation)
	]);
	if (!recipe || !variation) error(404, 'Recipe not found');

	return { recipe, variation };
};