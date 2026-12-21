import { error, json } from '@sveltejs/kit';
import { extractRecipe } from '#lib/server/ai/extract-recipe.ts';
import { requireApiUser } from '#lib/server/auth/guards.ts';
import { createRecipe } from '#lib/server/repositories/recipes.ts';
import { MAX_IMAGE_BYTES, validateImage } from '#lib/server/storage/images.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals, request }) => {
	const user = requireApiUser(locals);
	const image = (await request.formData()).get('image');
	if (!(image instanceof File) || !image.size) error(400, 'No image was uploaded.');
	if (image.size > MAX_IMAGE_BYTES) error(413, 'Image is too large (max 4 MB).');

	const bytes = Buffer.from(await image.arrayBuffer());
	const { mime } = validateImage(bytes, image.type);
	const base64 = bytes.toString('base64');
	const extracted = await extractRecipe({ mimeType: mime, base64 });

	const recipe = await createRecipe(user.id, {
		title: extracted.title || 'Untitled recipe',
		cuisine: extracted.cuisine || 'Unknown',
		course: extracted.course,
		durationMinutes: extracted.durationMinutes,
		variation: {
			image: `data:${mime};base64,${base64}`,
			notes: extracted.notes,
			preparation: extracted.preparation,
			procedure: extracted.procedure,
			ingredients: extracted.ingredients.map((line) => ({ id: crypto.randomUUID(), ...line }))
		}
	});

	return json({ url: `/recipes/${recipe.id}/1` }, { status: 201 });
};
