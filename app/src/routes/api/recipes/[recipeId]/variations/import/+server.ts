import { error, json } from '@sveltejs/kit';
import { extractRecipeFromUpload, toVariationPatch } from '#lib/server/ai/extract-upload.ts';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { toObjectId } from '#lib/server/http.ts';
import { findOwnedRecipe } from '#lib/server/repositories/ownership.ts';
import { createVariation } from '#lib/server/repositories/variations.ts';
import type { RequestHandler } from './$types';

/** Reads a recipe photo and adds it to an existing recipe as a new variation. */
export const POST: RequestHandler = async ({ locals, params, request }) => {
	const user = requireApiUser(locals);
	const recipeId = toObjectId(params.recipeId);
	// Check ownership before the (slow, paid) photo extraction.
	if (!(await findOwnedRecipe(user.id, recipeId))) error(404, 'Recipe not found');

	const extracted = await extractRecipeFromUpload(request);
	const number = await createVariation(user.id, recipeId, { fields: toVariationPatch(extracted) });
	if (number === null) error(404, 'Recipe not found');
	return json({ number, url: `/recipes/${params.recipeId}/${number}` }, { status: 201 });
};
