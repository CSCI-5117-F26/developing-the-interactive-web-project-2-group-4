import { requirePageUser } from '#lib/server/auth/guards.ts';
import { listRecipes } from '#lib/server/repositories/recipes.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = requirePageUser(locals);
	return { recipes: await listRecipes(user.id, true) };
};
