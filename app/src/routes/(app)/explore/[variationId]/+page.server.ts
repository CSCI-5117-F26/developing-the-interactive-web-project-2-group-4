import { error } from '@sveltejs/kit';
import { requirePageUser } from '#lib/server/auth/guards.ts';
import { toObjectId } from '#lib/server/http.ts';
import { getExploreRecipe } from '#lib/server/repositories/explore.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = requirePageUser(locals);
	const post = await getExploreRecipe(user.id, toObjectId(params.variationId));
	if (!post) error(404, 'Recipe not found');
	return post;
};
