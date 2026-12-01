import { error } from '@sveltejs/kit';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { readBody, toObjectId } from '#lib/server/http.ts';
import { deleteRecipe, renameRecipe } from '#lib/server/repositories/recipes.ts';
import { RecipeTitleSchema } from '#lib/server/validation/recipe.ts';
import type { RequestHandler } from './$types';

export const PATCH: RequestHandler = async ({ locals, params, request }) => {
	const user = requireApiUser(locals);
	const recipeId = toObjectId(params.recipeId);
	const { title } = await readBody(request, RecipeTitleSchema);
	if (!(await renameRecipe(user.id, recipeId, title))) error(404, 'Recipe not found');
	return new Response(null, { status: 204 });
};

export const DELETE: RequestHandler = async ({ locals, params }) => {
	const user = requireApiUser(locals);
	if (!(await deleteRecipe(user.id, toObjectId(params.recipeId)))) error(404, 'Recipe not found');
	return new Response(null, { status: 204 });
};