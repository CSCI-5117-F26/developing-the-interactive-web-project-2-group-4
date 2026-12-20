import { error, json } from '@sveltejs/kit';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { toObjectId } from '#lib/server/http.ts';
import { setVariationPosted } from '#lib/server/repositories/variations.ts';
import type { RequestHandler } from './$types';

async function setPosted(locals: App.Locals, variationId: string, posted: boolean) {
	const user = requireApiUser(locals);
	if (!(await setVariationPosted(user.id, toObjectId(variationId), posted))) {
		error(404, 'Variation not found');
	}
	return json({ posted });
}

/** Post the variation to the Explore page. */
export const PUT: RequestHandler = ({ locals, params }) =>
	setPosted(locals, params.variationId, true);

/** Take the variation off the Explore page. */
export const DELETE: RequestHandler = ({ locals, params }) =>
	setPosted(locals, params.variationId, false);
