import { COURSES, NUTRIENTS, UNITS } from '#lib/constants/recipe.ts';
import type { Course, IngredientLine, Nutrition, Unit } from '#lib/types/recipe.ts';

export function emptyNutrition(): Nutrition {
	return Object.fromEntries(NUTRIENTS.map(({ key }) => [key, null])) as Nutrition;
}

export function createIngredientLine(): IngredientLine {
	return { id: crypto.randomUUID(), name: '', quantity: 0, unit: 'cup' };
}

export function isCourse(value: unknown): value is Course {
	return COURSES.includes(value as Course);
}

export function isUnit(value: unknown): value is Unit {
	return UNITS.includes(value as Unit);
}