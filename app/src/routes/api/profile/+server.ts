import { error, json } from '@sveltejs/kit';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { readBody } from '#lib/server/http.ts';
import { getProfile, saveProfile } from '#lib/server/repositories/profile.ts';
import { ProfileSchema } from '#lib/server/validation/profile.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
	const user = requireApiUser(locals);
	const profile = await getProfile(user.id);
	if (!profile) error(404, 'Profile not found');
	return json(profile);
};

export const PUT: RequestHandler = async ({ locals, request }) => {
	const user = requireApiUser(locals);
	const fields = await readBody(request, ProfileSchema);
	if (!(await saveProfile(user.id, fields))) error(404, 'Profile not found');
	return new Response(null, { status: 204 });
};
