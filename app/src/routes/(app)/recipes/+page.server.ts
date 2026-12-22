import { ObjectId } from 'mongodb';
import { getPostedVariationNames } from '#lib/server/repositories/variations.ts';
import { requirePageUser } from '#lib/server/auth/guards.ts';
import { listRecipes } from '#lib/server/repositories/recipes.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = requirePageUser(locals);
	const recipes = await listRecipes(user.id, true);
	const posted = await getPostedVariationNames(
		recipes.flatMap(({ variations }) => variations.map(({ id }) => new ObjectId(id)))
	);

	return {
		recipes: recipes.map(({ id, title, variations }) => ({
			id,
			title,
			publicCount: variations.filter((variation) => posted.has(variation.id)).length
		}))
	};
};
