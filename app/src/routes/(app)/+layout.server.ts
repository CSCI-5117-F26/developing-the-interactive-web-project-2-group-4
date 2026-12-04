import { requirePageUser } from '#lib/server/auth/guards.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals }) => {
	const user = requirePageUser(locals);
	return { user: { name: user.name, email: user.email, image: user.image ?? null } };
};