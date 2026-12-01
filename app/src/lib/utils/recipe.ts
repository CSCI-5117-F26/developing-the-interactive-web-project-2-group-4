import { DEFAULT_COURSE, NUTRIENTS } from '#lib/constants/recipe.ts';
import type { IngredientLine, Nutrition, VariationContent } from '#lib/types/recipe.ts';

export function emptyNutrition(): Nutrition {
	return Object.fromEntries(NUTRIENTS.map(({ key }) => [key, null])) as Nutrition;
}

export function createIngredientLine(): IngredientLine {
	return { id: crypto.randomUUID(), name: '', quantity: 0, unit: 'cup' };
}

export function emptyVariationContent(): VariationContent {
	return {
		name: '',
		cuisine: '',
		course: DEFAULT_COURSE,
		duration: '',
		image: null,
		notes: '',
		nutrition: emptyNutrition(),
		ingredients: [],
		preparation: [],
		procedure: []
	};
}