import { json } from '@sveltejs/kit';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { MAX_QUERY_LENGTH, suggestRecipes } from '#lib/server/repositories/search.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, url }) => {
	const user = requireApiUser(locals);
	const query = (url.searchParams.get('q') ?? '').slice(0, MAX_QUERY_LENGTH);
	return json(await suggestRecipes(user.id, query));
};