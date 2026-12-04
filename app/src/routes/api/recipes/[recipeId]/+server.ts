import { error } from '@sveltejs/kit';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { readBody, toObjectId } from '#lib/server/http.ts';
import { deleteRecipe, updateRecipe } from '#lib/server/repositories/recipes.ts';
import { RecipePatchSchema } from '#lib/server/validation/recipe.ts';
import type { RequestHandler } from './$types';

export const PATCH: RequestHandler = async ({ locals, params, request }) => {
	const user = requireApiUser(locals);
	const recipeId = toObjectId(params.recipeId);
	const patch = await readBody(request, RecipePatchSchema);
	if (!(await updateRecipe(user.id, recipeId, patch))) error(404, 'Recipe not found');
	return new Response(null, { status: 204 });
};

export const DELETE: RequestHandler = async ({ locals, params }) => {
	const user = requireApiUser(locals);
	if (!(await deleteRecipe(user.id, toObjectId(params.recipeId)))) error(404, 'Recipe not found');
	return new Response(null, { status: 204 });
};