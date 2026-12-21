import { error, json } from '@sveltejs/kit';
import * as v from 'valibot';
import { LIMITS } from '#lib/constants/recipe.ts';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { readBody, toObjectId } from '#lib/server/http.ts';
import { saveKitchenVariation } from '#lib/server/repositories/variations.ts';
import { kitchenDraftSchema } from '#lib/server/validation/kitchen.ts';
import type { RequestHandler } from './$types';

const saveSchema = v.strictObject({
	draftId: v.pipe(v.string(), v.regex(/^[a-f\d]{24}$/)),
	name: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(LIMITS.shortText)),
	draft: kitchenDraftSchema
});

export const POST: RequestHandler = async ({ locals, params, request }) => {
	const user = requireApiUser(locals);
	const recipeId = toObjectId(params.recipeId);
	const sourceId = toObjectId(params.variationId);
	const { draftId, name, draft } = await readBody(request, saveSchema);
	const id = toObjectId(draftId);
	if (id.equals(sourceId)) error(400, 'A new variation needs a new ID.');

	const saved = await saveKitchenVariation(user.id, recipeId, sourceId, id, name, draft);
	if (saved === 'missing') error(404, 'Recipe or variation not found.');
	if (saved === 'unavailable') error(422, 'An ingredient is no longer in the catalog.');
	return json({ url: `/recipes/${recipeId.toHexString()}/${saved.number}` }, { status: 201 });
};
