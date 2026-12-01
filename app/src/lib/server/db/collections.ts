import { ObjectId, type Collection } from 'mongodb';
import { db } from './client.ts';
import type { IngredientDoc, RecipeDoc, VariationDoc } from './schema.ts';
import { STARTER_INGREDIENTS } from './starter-ingredients.ts';

export interface Collections {
	recipes: Collection<RecipeDoc>;
	variations: Collection<VariationDoc>;
	ingredients: Collection<IngredientDoc>;
}

const collections: Collections = {
	recipes: db.collection<RecipeDoc>('recipes'),
	variations: db.collection<VariationDoc>('variations'),
	ingredients: db.collection<IngredientDoc>('ingredients')
};

let ready: Promise<void> | undefined;

async function prepare({ recipes, variations, ingredients }: Collections) {
	await Promise.all([
		recipes.createIndex({ userId: 1, updatedAt: -1 }),
		variations.createIndex({ recipeId: 1, number: 1 }, { unique: true }),
		variations.createIndex({ userId: 1 }),
		ingredients.createIndex({ nameLower: 1, userId: 1 }, { unique: true })
	]);

	if ((await ingredients.estimatedDocumentCount()) === 0) {
		const docs = STARTER_INGREDIENTS.map((name) => ({
			_id: new ObjectId(),
			name,
			nameLower: name.toLowerCase(),
			userId: null
		}));
		await ingredients.insertMany(docs, { ordered: false }).catch(() => undefined);
	}
}

export async function getCollections(): Promise<Collections> {
	ready ??= prepare(collections).catch((error: unknown) => {
		ready = undefined;
		throw error;
	});
	await ready;
	return collections;
}