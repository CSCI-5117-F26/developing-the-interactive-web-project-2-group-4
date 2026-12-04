import type { Collection } from 'mongodb';
import { db } from './client.ts';
import type { IngredientDoc, RecipeDoc, RecipeVariationDoc } from './schema.ts';

export interface Collections {
	recipes: Collection<RecipeDoc>;
	variations: Collection<RecipeVariationDoc>;
	ingredients: Collection<IngredientDoc>;
}

const collections: Collections = {
	recipes: db.collection<RecipeDoc>('recipe'),
	variations: db.collection<RecipeVariationDoc>('recipevariations'),
	ingredients: db.collection<IngredientDoc>('ingredients')
};

let ready: Promise<void> | undefined;

async function prepare({ recipes, variations }: Collections) {
	await Promise.all([
		recipes.createIndex({ authorId: 1, updatedAt: -1 }),
		variations.createIndex({ recipeId: 1 })
	]).catch(() => undefined);
}

export async function getCollections(): Promise<Collections> {
	ready ??= prepare(collections);
	await ready;
	return collections;
}