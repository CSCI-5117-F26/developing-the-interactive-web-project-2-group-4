import type { Collection } from 'mongodb';
import { db } from './client.ts';
import type { IngredientDoc, LikeDoc, RecipeDoc, RecipeVariationDoc, UserDoc } from './schema.ts';

export interface Collections {
	recipes: Collection<RecipeDoc>;
	variations: Collection<RecipeVariationDoc>;
	ingredients: Collection<IngredientDoc>;
	likes: Collection<LikeDoc>;
	users: Collection<UserDoc>;
}

const collections: Collections = {
	recipes: db.collection<RecipeDoc>('recipe'),
	variations: db.collection<RecipeVariationDoc>('recipevariations'),
	ingredients: db.collection<IngredientDoc>('ingredients'),
	likes: db.collection<LikeDoc>('likes'),
	users: db.collection<UserDoc>('auth_users')
};

let ready: Promise<void> | undefined;

async function prepare({ recipes, variations, likes }: Collections) {
	await Promise.all([
		recipes.createIndex({ authorId: 1, updatedAt: -1 }),
		variations.createIndex({ recipeId: 1 }),
		variations.createIndex({ visibility: 1, likes: -1, _id: -1 }),
		likes.createIndex({ userId: 1, variationId: 1 }, { unique: true }),
		likes.createIndex({ variationId: 1 })
	]).catch((error: unknown) => console.error('Could not create MongoDB indexes:', error));
}

export async function getCollections(): Promise<Collections> {
	ready ??= prepare(collections);
	await ready;
	return collections;
}