import { error } from '@sveltejs/kit';
import { requirePageUser } from '#lib/server/auth/guards.ts';
import { listPostedCards } from '#lib/server/repositories/explore.ts';
import { getProfile } from '#lib/server/repositories/profile.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = requirePageUser(locals);
	const [profile, posted] = await Promise.all([getProfile(user.id), listPostedCards(user.id)]);
	if (!profile) error(404, 'Profile not found');

	return { profile, posted };
};
