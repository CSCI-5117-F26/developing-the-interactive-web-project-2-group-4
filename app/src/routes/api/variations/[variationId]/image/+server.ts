import { requireApiUser } from '#lib/server/auth/guards.ts';
import { toObjectId } from '#lib/server/http.ts';
import { getOwnedVariationImage } from '#lib/server/repositories/variations.ts';
import { imageResponse } from '#lib/server/storage/images.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, params }) => {
	const user = requireApiUser(locals);
	return imageResponse(await getOwnedVariationImage(user.id, toObjectId(params.variationId)));
};
