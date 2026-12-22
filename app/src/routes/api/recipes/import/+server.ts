import { json } from '@sveltejs/kit';
import { extractRecipeFromUpload, toVariationPatch } from '#lib/server/ai/extract-upload.ts';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { createRecipe } from '#lib/server/repositories/recipes.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals, request }) => {
	const user = requireApiUser(locals);
	const extracted = await extractRecipeFromUpload(request);

	const recipe = await createRecipe(user.id, {
		title: extracted.title || 'Untitled recipe',
		cuisine: extracted.cuisine || 'Unknown',
		course: extracted.course,
		durationMinutes: extracted.durationMinutes,
		variation: toVariationPatch(extracted)
	});

	return json({ url: `/recipes/${recipe.id}/1` }, { status: 201 });
};
