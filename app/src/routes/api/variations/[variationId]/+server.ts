import { error, json } from '@sveltejs/kit';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { readBody, toObjectId } from '#lib/server/http.ts';
import { updateVariation } from '#lib/server/repositories/variations.ts';
import { VariationPatchSchema } from '#lib/server/validation/recipe.ts';
import type { RequestHandler } from './$types';

export const PATCH: RequestHandler = async ({ locals, params, request }) => {
	const user = requireApiUser(locals);
	const variationId = toObjectId(params.variationId);
	const patch = await readBody(request, VariationPatchSchema);

	const updatedAt = await updateVariation(user.id, variationId, patch);
	if (!updatedAt) error(404, 'Variation not found');
	return json({ updatedAt });
};