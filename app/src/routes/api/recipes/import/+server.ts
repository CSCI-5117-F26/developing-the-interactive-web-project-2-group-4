import { error, json } from '@sveltejs/kit';
import { extractRecipe } from '#lib/server/ai/extract-recipe.ts';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { toObjectId } from '#lib/server/http.ts';
import { createRecipe } from '#lib/server/repositories/recipes.ts';
import { getVariationByNumber, updateVariation } from '#lib/server/repositories/variations.ts';
import type { RequestHandler } from './$types';

const MAX_BYTES = 4 * 1024 * 1024;

export const POST: RequestHandler = async ({ locals, request }) => {
	const user = requireApiUser(locals); 

	const image = (await request.formData()).get('image');
	if (!(image instanceof File) || image.size === 0) error(400, 'No image was uploaded.');
	if (!image.type.startsWith('image/')) error(400, 'The file must be an image.');
	if (image.size > MAX_BYTES) error(413, 'Image is too large (max 4 MB).');

	const base64 = Buffer.from(await image.arrayBuffer()).toString('base64');
	const extracted = await extractRecipe({ mimeType: image.type, base64 });

	const recipe = await createRecipe(user.id, {
		title: extracted.title || 'Untitled recipe',
		cuisine: extracted.cuisine || 'Unknown',
		course: extracted.course,
		durationMinutes: extracted.durationMinutes
	});

	const variation = await getVariationByNumber(user.id, toObjectId(recipe.id), 1);
	if (!variation) error(500, 'The recipe was created but could not be filled in.');

	await updateVariation(user.id, toObjectId(variation.id), {
		notes: extracted.notes,
		preparation: extracted.preparation,
		procedure: extracted.procedure,
		ingredients: extracted.ingredients.map((line) => ({ id: crypto.randomUUID(), ...line }))
	});

	return json({ url: `/recipes/${recipe.id}/1` }, { status: 201 });
};