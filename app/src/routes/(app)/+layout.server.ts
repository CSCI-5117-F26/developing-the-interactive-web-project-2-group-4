import { requirePageUser } from '#lib/server/auth/guards.ts';
import { getSavedIds } from '#lib/server/repositories/saved.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const user = requirePageUser(locals);
	return {
		user: { name: user.name, email: user.email, image: user.image ?? null },
		saved: await getSavedIds(user.id)
	};
};