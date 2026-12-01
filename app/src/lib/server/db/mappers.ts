import type { RecipeData, VariationData } from '#lib/types/recipe.ts';
import { emptyNutrition } from '#lib/utils/recipe.ts';
import type { RecipeDoc, VariationDoc } from './schema.ts';

export function toRecipeData(doc: RecipeDoc): RecipeData {
	return { id: doc._id.toHexString(), title: doc.title };
}

export function toVariationData(doc: VariationDoc): VariationData {
	return {
		id: doc._id.toHexString(),
		recipeId: doc.recipeId.toHexString(),
		number: doc.number,
		updatedAt: doc.updatedAt.toISOString(),
		name: doc.name,
		cuisine: doc.cuisine,
		course: doc.course,
		duration: doc.duration,
		image: doc.image ?? null,
		notes: doc.notes,
		nutrition: { ...emptyNutrition(), ...doc.nutrition },
		ingredients: doc.ingredients,
		preparation: doc.preparation,
		procedure: doc.procedure
	};
}