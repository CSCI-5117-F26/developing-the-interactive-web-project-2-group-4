import { error, json } from '@sveltejs/kit';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { readBody, toObjectId } from '#lib/server/http.ts';
import { getRecipe } from '#lib/server/repositories/recipes.ts';
import { createVariation } from '#lib/server/repositories/variations.ts';
import { NewVariationSchema } from '#lib/server/validation/recipe.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals, params, request }) => {
	const user = requireApiUser(locals);
	const recipeId = toObjectId(params.recipeId);
	const { copyFrom } = await readBody(request, NewVariationSchema);
	if (!(await getRecipe(user.id, recipeId))) error(404, 'Recipe not found');

	const number = await createVariation(user.id, recipeId, {}, copyFrom);
	return json({ number, url: `/recipes/${params.recipeId}/${number}` }, { status: 201 });
};