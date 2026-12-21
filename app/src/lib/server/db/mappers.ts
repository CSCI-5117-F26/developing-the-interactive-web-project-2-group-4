import { DEFAULT_COURSE } from '#lib/constants/recipe.ts';
import type { RecipeData, VariationData } from '#lib/types/recipe.ts';
import { emptyNutrition, isCourse, isUnit } from '#lib/utils/recipe.ts';
import { imageSource } from '#lib/server/storage/images.ts';
import type { RecipeDoc, RecipeVariationDoc } from './schema.ts';

export function toRecipeData(doc: RecipeDoc): RecipeData {
	return {
		id: doc._id.toHexString(),
		title: doc.name,
		cuisine: doc.cuisine,
		course: isCourse(doc.course) ? doc.course : DEFAULT_COURSE,
		durationMinutes: doc.durationMinutes ?? null
	};
}

export function toVariationData(
	doc: RecipeVariationDoc,
	number: number,
	ingredientNames: Map<string, string>
): VariationData {
	return {
		id: doc._id.toHexString(),
		recipeId: doc.recipeId.toHexString(),
		number,
		posted: doc.visibility === true,
		publicName: doc.publicName?.trim() || null,
		name: doc.name,
		image: imageSource(doc.pictureKey, `/api/variations/${doc._id.toHexString()}/image`),
		notes: doc.notes ?? '',
		nutrition: doc.nutritionalValue ? { ...doc.nutritionalValue } : emptyNutrition(),
		ingredients: (doc.ingredients ?? []).map((item, index) => {
			const id = item.ingredientId.toHexString();
			return {
				id: `${id}-${index}`,
				name: ingredientNames.get(id) ?? '',
				quantity: item.quantity ?? 0,
				unit: isUnit(item.unit) ? item.unit : 'pcs'
			};
		}),
		preparation: doc.prep ?? [],
		procedure: doc.steps ?? []
	};
}
