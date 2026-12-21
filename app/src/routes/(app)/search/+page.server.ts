import { requirePageUser } from '#lib/server/auth/guards.ts';
import { MAX_QUERY_LENGTH, searchRecipes } from '#lib/server/repositories/search.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const user = requirePageUser(locals);
	const query = (url.searchParams.get('q') ?? '').trim().slice(0, MAX_QUERY_LENGTH);
	return { query, ...(await searchRecipes(user.id, query)) };
};