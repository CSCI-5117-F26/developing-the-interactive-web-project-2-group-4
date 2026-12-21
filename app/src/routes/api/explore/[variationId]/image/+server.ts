import { requireApiUser } from '#lib/server/auth/guards.ts';
import { toObjectId } from '#lib/server/http.ts';
import { getExploreImage } from '#lib/server/repositories/explore.ts';
import { imageResponse } from '#lib/server/storage/images.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, params }) => {
	requireApiUser(locals);
	return imageResponse(await getExploreImage(toObjectId(params.variationId)));
};
