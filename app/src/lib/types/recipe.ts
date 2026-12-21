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
	cuisine: string;
	course: Course;
	durationMinutes: number | null;
}

export type RecipeFields = Omit<RecipeData, 'id'>;

export interface VariationContent {
	name: string;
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
	/** Posted to the Explore page, where other users can view and like it. */
	posted: boolean;
	publicName: string | null;
}

export type RecipePatch = Partial<RecipeFields>;
export type VariationPatch = Partial<VariationContent>;

export interface KitchenAdjustments {
	draft: KitchenRecipeChanges;
	keepIngredients: string[];
	servings: number;
	targets: string[];
	instructions: string;
}

export type KitchenRecipeChanges = Pick<VariationContent, 'preparation' | 'procedure' | 'notes'> & {
	ingredients: Omit<IngredientLine, 'id'>[];
};
