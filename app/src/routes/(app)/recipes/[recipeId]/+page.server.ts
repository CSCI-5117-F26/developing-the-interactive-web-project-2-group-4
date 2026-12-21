import { error } from '@sveltejs/kit';
import { requirePageUser } from '#lib/server/auth/guards.ts';
import { toObjectId } from '#lib/server/http.ts';
import { findOwnedRecipe } from '#lib/server/repositories/ownership.ts';
import { getPostedVariationNames } from '#lib/server/repositories/variations.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = requirePageUser(locals);
	const recipe = await findOwnedRecipe(user.id, toObjectId(params.recipeId));
	if (!recipe) error(404, 'Recipe not found');

	const posted = await getPostedVariationNames(
		recipe.variations.flatMap((ref) => (ref ? [ref._id] : []))
	);

	const bestVariation =
		recipe.variations.find((ref) => ref && recipe.bestVariationId?.equals(ref._id)) ??
		recipe.variations.find((ref) => ref !== null);

	return {
		recipeId: params.recipeId,
		title: recipe.name,
		bestVariationId: bestVariation?._id.toHexString() ?? null,
		variations: recipe.variations.flatMap((ref, index) =>
			ref
				? [
						{
							id: ref._id.toHexString(),
							title: ref.name,
							publicCount: Number(posted.has(ref._id.toHexString())),
							publicName: posted.has(ref._id.toHexString())
								? (posted.get(ref._id.toHexString()) ?? (recipe.name.trim() || 'Untitled recipe'))
								: null,
							href: `/recipes/${params.recipeId}/${index + 1}`
						}
					]
				: []
		)
	};
};
