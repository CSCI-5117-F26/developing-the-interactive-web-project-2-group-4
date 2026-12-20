import { error, redirect } from '@sveltejs/kit';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { toObjectId } from '#lib/server/http.ts';
import { getExploreImage } from '#lib/server/repositories/explore.ts';
import type { RequestHandler } from './$types';

const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/s;

/**
 * Photos are stored as data URLs on the variation. Serving them here keeps the
 * Explore feed small and lets the browser cache each photo; the `v` query
 * parameter on the URL changes whenever the variation is edited.
 */
export const GET: RequestHandler = async ({ locals, params }) => {
	requireApiUser(locals);
	const picture = await getExploreImage(toObjectId(params.variationId));
	if (!picture) error(404, 'Photo not found');

	const match = DATA_URL.exec(picture);
	if (!match) {
		if (/^https?:\/\//.test(picture)) redirect(302, picture);
		error(404, 'Photo not found');
	}

	return new Response(Buffer.from(match[2], 'base64'), {
		headers: {
			'content-type': match[1],
			'cache-control': 'private, max-age=86400'
		}
	});
};
