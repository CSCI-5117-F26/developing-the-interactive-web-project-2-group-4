import type { ObjectId } from 'mongodb';
import type { Nutrition } from '#lib/types/recipe.ts';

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
	durationMinutes?: number;
	// Empty slots preserve the URL numbers of surviving variations.
	variations: (VariationRef | null)[];
	bestVariationId?: ObjectId;
	course?: string;
	updatedAt?: Date;
}

export interface VariationIngredient {
	ingredientId: ObjectId;
	quantity?: number;
	unit?: string;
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
	nutritionalValue?: Nutrition;
	updatedAt?: Date;
}

export interface IngredientDoc {
	_id: ObjectId;
	name: string;
	measurements: string[];
}

// One document per (user, posted variation) pair; the unique index on the pair
// makes "one user, one like" a database guarantee.
export interface LikeDoc {
	_id: ObjectId;
	userId: ObjectId;
	variationId: ObjectId;
	createdAt: Date;
}
