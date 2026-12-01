import type { ObjectId } from 'mongodb';
import type { VariationContent } from '#lib/types/recipe.ts';

export interface RecipeDoc {
	_id: ObjectId;
	userId: string;
	title: string;
	createdAt: Date;
	updatedAt: Date;
}

export interface VariationDoc extends VariationContent {
	_id: ObjectId;
	recipeId: ObjectId;
	userId: string;
	number: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface IngredientDoc {
	_id: ObjectId;
	name: string;
	nameLower: string;
	userId: string | null;
}