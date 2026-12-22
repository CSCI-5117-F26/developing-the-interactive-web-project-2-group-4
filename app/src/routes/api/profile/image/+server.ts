import { error, json } from '@sveltejs/kit';
import * as v from 'valibot';
import { LIMITS } from '#lib/constants/recipe.ts';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { readBody } from '#lib/server/http.ts';
import { getProfilePicture, saveProfilePicture } from '#lib/server/repositories/profile.ts';
import { imageResponse, imageSource, storeImage } from '#lib/server/storage/images.ts';
import type { RequestHandler } from './$types';

const uploadSchema = v.strictObject({
	image: v.pipe(v.string(), v.maxLength(LIMITS.image, 'The photo is too large.'))
});

export const GET: RequestHandler = async ({ locals }) => {
	const user = requireApiUser(locals);
	return imageResponse(await getProfilePicture(user.id));
};

export const PUT: RequestHandler = async ({ locals, request }) => {
	const user = requireApiUser(locals);
	const { image } = await readBody(request, uploadSchema);
	const key = await storeImage(image, 'profiles');
	if (!(await saveProfilePicture(user.id, key))) error(404, 'Profile not found.');
	return json({ url: imageSource(key, '/api/profile/image') });
};
