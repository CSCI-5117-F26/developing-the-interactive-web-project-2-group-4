import { json } from '@sveltejs/kit';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { readBody } from '#lib/server/http.ts';
import { createRecipe } from '#lib/server/repositories/recipes.ts';
import { NewRecipeSchema } from '#lib/server/validation/recipe.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals, request }) => {
	const user = requireApiUser(locals);
	const recipe = await createRecipe(user.id, await readBody(request, NewRecipeSchema));
	return json({ ...recipe, url: `/recipes/${recipe.id}/1` }, { status: 201 });
};