import { error, json } from '@sveltejs/kit';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { toObjectId } from '#lib/server/http.ts';
import { copyExploreRecipe } from '#lib/server/repositories/explore.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals, params }) => {
	const user = requireApiUser(locals);
	const recipeId = await copyExploreRecipe(user.id, toObjectId(params.variationId));
	if (!recipeId) error(404, 'Recipe not found');
	return json({ id: recipeId, url: `/recipes/${recipeId}/1` }, { status: 201 });
};