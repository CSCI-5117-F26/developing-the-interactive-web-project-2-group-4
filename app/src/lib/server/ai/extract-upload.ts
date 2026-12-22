import { error } from '@sveltejs/kit';
import { MAX_IMAGE_BYTES, validateImage } from '#lib/server/storage/images.ts';
import type { ExtractedRecipe } from '#lib/server/validation/recipe.ts';
import type { VariationPatch } from '#lib/types/recipe.ts';
import { extractRecipe } from './extract-recipe.ts';

/** Reads the `image` field of an uploaded form and extracts the recipe in the photo. */
export async function extractRecipeFromUpload(request: Request): Promise<ExtractedRecipe> {
	const image = (await request.formData()).get('image');
	if (!(image instanceof File) || !image.size) error(400, 'No image was uploaded.');
	if (image.size > MAX_IMAGE_BYTES) error(413, 'Image is too large (max 4 MB).');

	const bytes = Buffer.from(await image.arrayBuffer());
	const { mime } = validateImage(bytes, image.type);
	return extractRecipe({ mimeType: mime, base64: bytes.toString('base64') });
}

/** The parts of an extracted recipe that belong to a variation. */
export function toVariationPatch(extracted: ExtractedRecipe): VariationPatch {
	return {
		notes: extracted.notes,
		preparation: extracted.preparation,
		procedure: extracted.procedure,
		ingredients: extracted.ingredients.map((line) => ({ id: crypto.randomUUID(), ...line }))
	};
}
