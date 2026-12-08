import { error } from '@sveltejs/kit';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { readBody, toObjectId } from '#lib/server/http.ts';
import { deleteVariation, updateVariation } from '#lib/server/repositories/variations.ts';
import { VariationPatchSchema } from '#lib/server/validation/recipe.ts';
import type { RequestHandler } from './$types';

export const PATCH: RequestHandler = async ({ locals, params, request }) => {
	const user = requireApiUser(locals);
	const variationId = toObjectId(params.variationId);
	const patch = await readBody(request, VariationPatchSchema);

	if (!(await updateVariation(user.id, variationId, patch))) error(404, 'Variation not found');
	return new Response(null, { status: 204 });
};

export const DELETE: RequestHandler = async ({ locals, params }) => {
	const user = requireApiUser(locals);
	if (!(await deleteVariation(user.id, toObjectId(params.variationId)))) {
		error(404, 'Variation not found');
	}
	return new Response(null, { status: 204 });
};
