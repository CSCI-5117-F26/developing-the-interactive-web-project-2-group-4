import { requirePageUser } from '#lib/server/auth/guards.ts';
import { listExploreCards } from '#lib/server/repositories/explore.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = requirePageUser(locals);
	return { cards: await listExploreCards(user.id) };
};
