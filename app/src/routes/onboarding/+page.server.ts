import { redirect } from '@sveltejs/kit';
import { requirePageUser } from '#lib/server/auth/guards.ts';
import { getProfile } from '#lib/server/repositories/profile.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = requirePageUser(locals);
	const profile = await getProfile(user.id);

	// Returning users who already filled in their details go straight to the app.
	if (profile?.completed) redirect(303, '/home');

	// Suggest a first/last name from the name entered when the account was created.
	const [suggestedFirst = '', ...rest] = user.name.trim().split(/\s+/);

	return {
		profile: {
			firstName: profile?.firstName || suggestedFirst,
			lastName: profile?.lastName || rest.join(' '),
			email: profile?.email || user.email,
			phone: profile?.phone ?? '',
			profilePicture: profile?.profilePicture ?? null
		}
	};
};
