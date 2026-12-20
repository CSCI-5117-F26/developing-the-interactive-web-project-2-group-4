import { error, json } from '@sveltejs/kit';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { toObjectId } from '#lib/server/http.ts';
import { setLike } from '#lib/server/repositories/explore.ts';
import type { RequestHandler } from './$types';

async function respond(locals: App.Locals, variationId: string, liked: boolean) {
	const user = requireApiUser(locals);
	const result = await setLike(user.id, toObjectId(variationId), liked);
	if (result === 'not-found') error(404, 'Recipe not found');
	if (result === 'own') error(403, 'You cannot like your own recipe.');
	return json(result);
}

/** Like a posted recipe. Idempotent: liking twice still counts once. */
export const PUT: RequestHandler = ({ locals, params }) =>
	respond(locals, params.variationId, true);

/** Remove the viewer's like. Idempotent. */
export const DELETE: RequestHandler = ({ locals, params }) =>
	respond(locals, params.variationId, false);
