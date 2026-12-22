import { error } from '@sveltejs/kit';
import * as v from 'valibot';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { readBody, toObjectId } from '#lib/server/http.ts';
import { setBestVariation } from '#lib/server/repositories/recipes.ts';
import type { RequestHandler } from './$types';

const selectionSchema = v.strictObject({ variationId: v.string() });

export const PUT: RequestHandler = async ({ locals, params, request }) => {
	const user = requireApiUser(locals);
	const recipeId = toObjectId(params.recipeId);
	const { variationId } = await readBody(request, selectionSchema);

	if (!(await setBestVariation(user.id, recipeId, toObjectId(variationId)))) {
		error(404, 'Variation not found');
	}
	return new Response(null, { status: 204 });
};
