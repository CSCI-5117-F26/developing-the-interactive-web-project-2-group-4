import { error } from '@sveltejs/kit';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { toObjectId } from '#lib/server/http.ts';
import { addSaved, removeSaved } from '#lib/server/repositories/saved.ts';
import type { RequestHandler } from './$types';

export const PUT: RequestHandler = async ({ locals, params }) => {
	const user = requireApiUser(locals);
	const result = await addSaved(user.id, params.list, toObjectId(params.variationId));
	if (result === 'not-found') error(404, 'Recipe not found');
	if (result === 'own') error(400, 'You can’t save your own recipe.');
	return new Response(null, { status: 204 });
};

export const DELETE: RequestHandler = async ({ locals, params }) => {
	const user = requireApiUser(locals);
	await removeSaved(user.id, params.list, toObjectId(params.variationId));
	return new Response(null, { status: 204 });
};