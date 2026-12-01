import type { COURSES, NUTRIENTS, UNITS } from '#lib/constants/recipe.ts';

export type Unit = (typeof UNITS)[number];
export type Course = (typeof COURSES)[number];
export type NutrientKey = (typeof NUTRIENTS)[number]['key'];

export type Nutrition = Record<NutrientKey, number | null>;

export interface IngredientLine {
	id: string;
	name: string;
	quantity: number;
	unit: Unit;
}

export type StepKind = 'preparation' | 'procedure';

export interface RecipeData {
	id: string;
	title: string;
}

export interface VariationContent {
	name: string;
	cuisine: string;
	course: Course;
	duration: string;
	image: string | null;
	notes: string;
	nutrition: Nutrition;
	ingredients: IngredientLine[];
	preparation: string[];
	procedure: string[];
}

export interface VariationData extends VariationContent {
	id: string;
	recipeId: string;
	number: number;
	updatedAt: string;
}

export type VariationPatch = Partial<VariationContent>;
export type RecipePatch = Pick<RecipeData, 'title'>;