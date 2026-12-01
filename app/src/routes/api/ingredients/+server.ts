import { json } from '@sveltejs/kit';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { searchIngredientNames } from '#lib/server/repositories/ingredients.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, url }) => {
	const user = requireApiUser(locals);
	const query = (url.searchParams.get('q') ?? '').slice(0, 80);
	return json(await searchIngredientNames(user.id, query));
};