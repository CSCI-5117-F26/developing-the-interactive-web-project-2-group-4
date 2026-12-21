import { redirect } from '@sveltejs/kit';
import { requirePageUser } from '#lib/server/auth/guards.ts';
import { isProfileComplete } from '#lib/server/repositories/profile.ts';
import { getSavedIds } from '#lib/server/repositories/saved.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const user = requirePageUser(locals);
	const [profileComplete, saved] = await Promise.all([
		isProfileComplete(user.id),
		getSavedIds(user.id)
	]);

	// New users must fill in their profile before they can use the rest of the site.
	if (!profileComplete) redirect(303, '/onboarding');

	return {
		user: { name: user.name, email: user.email, image: user.image ?? null },
		saved
	};
};
