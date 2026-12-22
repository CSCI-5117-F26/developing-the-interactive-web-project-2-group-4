import { error, json } from '@sveltejs/kit';
import * as v from 'valibot';
import { LIMITS } from '#lib/constants/recipe.ts';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { readBody, toObjectId } from '#lib/server/http.ts';
import { setVariationPosted } from '#lib/server/repositories/variations.ts';
import type { RequestHandler } from './$types';

const postSchema = v.strictObject({
	publicName: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, 'Enter a public recipe name.'),
		v.maxLength(LIMITS.title)
	)
});

export const PUT: RequestHandler = async ({ locals, params, request }) => {
	const user = requireApiUser(locals);
	const { publicName } = await readBody(request, postSchema);
	if (!(await setVariationPosted(user.id, toObjectId(params.variationId), publicName))) {
		error(404, 'Variation not found');
	}
	return json({ posted: true });
};

export const DELETE: RequestHandler = async ({ locals, params }) => {
	const user = requireApiUser(locals);
	if (!(await setVariationPosted(user.id, toObjectId(params.variationId), null))) {
		error(404, 'Variation not found');
	}
	return json({ posted: false });
};
