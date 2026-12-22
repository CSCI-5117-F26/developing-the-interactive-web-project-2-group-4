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

export interface UserDoc {
	_id: ObjectId;
	name: string;
	email?: string;
	favorites?: ObjectId[];
	tryLater?: ObjectId[];
	firstName?: string;
	lastName?: string;
	phone?: string;
	contactEmail?: string;
	profilePictureKey?: string | null;
	profileCompletedAt?: Date;
}

export interface IngredientDoc {
	_id: ObjectId;
	name: string;
	measurements: string[];
}

export interface LikeDoc {
	_id: ObjectId;
	userId: ObjectId;
	variationId: ObjectId;
	createdAt: Date;
}