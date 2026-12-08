import { error } from '@sveltejs/kit';
import { requirePageUser } from '#lib/server/auth/guards.ts';
import { toObjectId } from '#lib/server/http.ts';
import { findOwnedRecipe } from '#lib/server/repositories/ownership.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = requirePageUser(locals);
	const recipe = await findOwnedRecipe(user.id, toObjectId(params.recipeId));
	if (!recipe) error(404, 'Recipe not found');

	return {
		recipeId: params.recipeId,
		title: recipe.name,
		variations: recipe.variations.flatMap((ref, index) =>
			ref
				? [
						{
							id: ref._id.toHexString(),
							title: ref.name,
							href: `/recipes/${params.recipeId}/${index + 1}`
						}
					]
				: []
		)
	};
};
