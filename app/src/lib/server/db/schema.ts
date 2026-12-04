import type { ObjectId } from 'mongodb';

export interface VariationRef {
	_id: ObjectId;
	name: string;
}

export interface RecipeDoc {
	_id: ObjectId;
	authorId: ObjectId;
	name: string;
	description: string;
	cuisine: string;
	durationMinutes: number;
	variations: VariationRef[];
	bestVariationId?: ObjectId;
	course?: string;
	updatedAt?: Date;
}

export interface VariationIngredient {
	ingredientId: ObjectId;
	quantity?: number;
	unit?: string;
}

export interface NutritionalValue {
	protein: number;
	fat: number;
	carbs: number;
	calories: number;
}

export interface RecipeVariationDoc {
	_id: ObjectId;
	recipeId: ObjectId;
	name: string;
	notes?: string;
	pictureKey?: string;
	prep: string[];
	steps: string[];
	michelinStars: number;
	likes: number;
	visibility: boolean;
	publicName?: string;
	ingredients: VariationIngredient[];
	nutritionalValue?: NutritionalValue;
	updatedAt?: Date;
}

export interface IngredientDoc {
	_id: ObjectId;
	name: string;
	measurements: string[];
}