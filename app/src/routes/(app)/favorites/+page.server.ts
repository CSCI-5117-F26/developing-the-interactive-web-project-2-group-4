import { requirePageUser } from '#lib/server/auth/guards.ts';
import { listSaved } from '#lib/server/repositories/saved.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = requirePageUser(locals);
	return { recipes: await listSaved(user.id, 'favorites') };
};