import { ObjectId } from 'mongodb';
import { getCollections } from '#lib/server/db/collections.ts';
import { toVariationData } from '#lib/server/db/mappers.ts';
import type { RecipeVariationDoc, VariationIngredient } from '#lib/server/db/schema.ts';
import { storeImage } from '#lib/server/storage/images.ts';
import type { KitchenRecipeChanges, VariationData, VariationPatch } from '#lib/types/recipe.ts';
import { findExactIngredients, getIngredientNames, resolveIngredientIds } from './ingredients.ts';
import { authorIdOf, findOwnedRecipe, getBestVariationRef } from './ownership.ts';

export function newVariationDoc(recipeId: ObjectId, name: string): RecipeVariationDoc {
	return {
		_id: new ObjectId(),
		recipeId,
		name,
		prep: [],
		steps: [],
		michelinStars: 0,
		likes: 0,
		visibility: false,
		ingredients: [],
		updatedAt: new Date()
	};
}

export async function getPostedVariationNames(
	ids: ObjectId[]
): Promise<Map<string, string | null>> {
	if (!ids.length) return new Map();

	const { variations } = await getCollections();
	const posted = await variations
		.find({ _id: { $in: ids }, visibility: true }, { projection: { publicName: 1 } })
		.toArray();
	return new Map(
		posted.map(({ _id, publicName }) => [_id.toHexString(), publicName?.trim() || null])
	);
}

export async function getVariationByNumber(
	userId: string,
	recipeId: ObjectId,
	number: number
): Promise<VariationData | null> {
	const recipe = await findOwnedRecipe(userId, recipeId);
	const ref = recipe?.variations[number - 1];
	if (!ref) return null;

	const { variations } = await getCollections();
	const doc = await variations.findOne({ _id: ref._id, recipeId });
	if (!doc) return null;

	const names = await getIngredientNames((doc.ingredients ?? []).map((item) => item.ingredientId));
	return toVariationData(doc, number, names);
}

export async function getOwnedVariationImage(
	userId: string,
	variationId: ObjectId
): Promise<string | null> {
	const { variations } = await getCollections();
	const variation = await variations.findOne(
		{ _id: variationId },
		{ projection: { pictureKey: 1, recipeId: 1 } }
	);
	if (!variation?.pictureKey || !(await findOwnedRecipe(userId, variation.recipeId))) return null;
	return variation.pictureKey;
}

export async function updateVariation(
	userId: string,
	variationId: ObjectId,
	patch: VariationPatch
): Promise<boolean> {
	const { variations, recipes } = await getCollections();
	const current = await variations.findOne({ _id: variationId }, { projection: { recipeId: 1 } });
	if (!current || !(await findOwnedRecipe(userId, current.recipeId))) return false;

	const updatedAt = new Date();
	const set = { ...(await variationFields(patch)), updatedAt };
	const unset: Partial<Record<keyof RecipeVariationDoc, ''>> = {};
	if (patch.image === null) unset.pictureKey = '';
	if (patch.nutrition && !set.nutritionalValue) unset.nutritionalValue = '';

	await variations.updateOne(
		{ _id: variationId },
		Object.keys(unset).length ? { $set: set, $unset: unset } : { $set: set }
	);

	const recipeSet: Record<string, unknown> = { updatedAt };
	if (patch.name !== undefined) recipeSet['variations.$[ref].name'] = patch.name;
	await recipes.updateOne(
		{ _id: current.recipeId },
		{ $set: recipeSet },
		patch.name !== undefined ? { arrayFilters: [{ 'ref._id': variationId }] } : {}
	);
	return true;
}

/** Posts the variation to the Explore page, or takes it back down. Owner only. */
export async function setVariationPosted(
	userId: string,
	variationId: ObjectId,
	publicName: string | null
): Promise<boolean> {
	const { variations } = await getCollections();
	const current = await variations.findOne({ _id: variationId }, { projection: { recipeId: 1 } });
	const recipe = current && (await findOwnedRecipe(userId, current.recipeId));
	if (!recipe) return false;

	const set: Partial<RecipeVariationDoc> = { visibility: publicName !== null };
	if (publicName !== null) set.publicName = publicName;
	const result = await variations.updateOne(
		{ _id: variationId, recipeId: recipe._id },
		{ $set: set }
	);
	return result.matchedCount === 1;
}

export async function deleteVariation(userId: string, variationId: ObjectId): Promise<boolean> {
	const authorId = authorIdOf(userId);
	if (!authorId) return false;

	const { recipes, variations, likes } = await getCollections();
	const variation = await variations.findOne({ _id: variationId }, { projection: { recipeId: 1 } });
	if (!variation || !(await findOwnedRecipe(userId, variation.recipeId))) return false;

	await recipes.updateOne(
		{ _id: variation.recipeId, authorId, 'variations._id': variationId },
		{ $unset: { 'variations.$': '' }, $set: { updatedAt: new Date() } }
	);
	await variations.deleteOne({ _id: variationId, recipeId: variation.recipeId });
	await likes.deleteMany({ variationId });
	return true;
}

/**
 * Adds a variation to the recipe. With `fields` it is filled from them (e.g. a photo import);
 * otherwise it copies variation `copyFrom`, or the best variation when that is not given.
 */
export async function createVariation(
	userId: string,
	recipeId: ObjectId,
	{ copyFrom, fields }: { copyFrom?: number; fields?: VariationPatch } = {}
): Promise<number | null> {
	const recipe = await findOwnedRecipe(userId, recipeId);
	if (!recipe) return null;

	const { variations, recipes } = await getCollections();
	const number = recipe.variations.length + 1;
	const doc = newVariationDoc(recipeId, `Variation ${number}`);

	if (fields) {
		Object.assign(doc, await variationFields(fields));
	} else {
		const sourceRef =
			copyFrom === undefined ? getBestVariationRef(recipe) : recipe.variations[copyFrom - 1];
		const source = sourceRef ? await variations.findOne({ _id: sourceRef._id, recipeId }) : null;
		if (source) {
			const { notes, prep, steps, ingredients, nutritionalValue } = source;
			Object.assign(doc, { prep, steps, ingredients });
			if (notes !== undefined) doc.notes = notes;
			if (nutritionalValue !== undefined) doc.nutritionalValue = nutritionalValue;
			if (copyFrom !== undefined) doc.name = `${source.name} (copy)`;
		}
	}

	await variations.insertOne(doc);
	const updated = await recipes.findOneAndUpdate(
		{ _id: recipeId, authorId: recipe.authorId },
		{ $push: { variations: { _id: doc._id, name: doc.name } }, $set: { updatedAt: new Date() } },
		{ returnDocument: 'after', projection: { variations: 1 } }
	);
	if (!updated) {
		await variations.deleteOne({ _id: doc._id });
		return null;
	}
	return updated.variations.length;
}

export async function saveKitchenVariation(
	userId: string,
	recipeId: ObjectId,
	sourceId: ObjectId,
	draftId: ObjectId,
	name: string,
	draft: KitchenRecipeChanges
): Promise<{ number: number } | 'missing' | 'unavailable'> {
	const recipe = await findOwnedRecipe(userId, recipeId);
	if (!recipe) return 'missing';

	const existingIndex = recipe.variations.findIndex((ref) => ref?._id.equals(draftId));
	if (existingIndex >= 0) return { number: existingIndex + 1 };
	if (!recipe.variations.some((ref) => ref?._id.equals(sourceId))) return 'missing';

	const { variations, recipes } = await getCollections();
	const source = await variations.findOne({ _id: sourceId, recipeId });
	if (!source) return 'missing';

	const catalog = await findExactIngredients([
		...new Set(draft.ingredients.map(({ name }) => name))
	]);
	const ingredients: VariationIngredient[] = [];
	for (const line of draft.ingredients) {
		const ingredient = catalog.get(line.name.toLowerCase());
		if (!ingredient) return 'unavailable';
		ingredients.push({
			ingredientId: ingredient._id,
			unit: line.unit,
			...(line.quantity > 0 && { quantity: line.quantity })
		});
	}

	const doc: RecipeVariationDoc = {
		...newVariationDoc(recipeId, name),
		_id: draftId,
		ingredients,
		prep: nonBlank(draft.preparation),
		steps: nonBlank(draft.procedure),
		notes: draft.notes,
		...(source.pictureKey && { pictureKey: source.pictureKey })
	};
	const { _id, ...fields } = doc;
	await variations.updateOne({ _id, recipeId }, { $setOnInsert: fields }, { upsert: true });
	const saved = await variations.findOne({ _id, recipeId }, { projection: { name: 1 } });
	if (!saved) return 'missing';

	const owner = { _id: recipeId, authorId: recipe.authorId };
	const updated = await recipes.findOneAndUpdate(
		{ ...owner, 'variations._id': { $ne: draftId } },
		{ $push: { variations: { _id: draftId, name: saved.name } }, $set: { updatedAt: new Date() } },
		{ returnDocument: 'after', projection: { variations: 1 } }
	);
	const parent = updated ?? (await recipes.findOne(owner, { projection: { variations: 1 } }));
	if (!parent) {
		await variations.deleteOne({ _id, recipeId });
		return 'missing';
	}
	const index = parent.variations.findIndex((ref) => ref?._id.equals(draftId));
	return index === -1 ? 'missing' : { number: index + 1 };
}

function nonBlank(items: string[]): string[] {
	return items.filter((item) => item.trim());
}

export async function variationFields(patch: VariationPatch): Promise<Partial<RecipeVariationDoc>> {
	const set: Partial<RecipeVariationDoc> = {};

	if (patch.name !== undefined) set.name = patch.name;
	if (patch.notes !== undefined) set.notes = patch.notes;
	if (patch.image) set.pictureKey = await storeImage(patch.image, 'recipes');
	if (patch.preparation !== undefined) set.prep = nonBlank(patch.preparation);
	if (patch.procedure !== undefined) set.steps = nonBlank(patch.procedure);
	if (patch.nutrition && Object.values(patch.nutrition).some((value) => value !== null)) {
		set.nutritionalValue = patch.nutrition;
	}
	if (patch.ingredients !== undefined) {
		const lines = patch.ingredients.filter((line) => line.name.trim());
		const ids = await resolveIngredientIds(lines);
		set.ingredients = lines.map((line): VariationIngredient => {
			const ingredientId = ids.get(line.name.trim().toLowerCase());
			if (!ingredientId) throw new Error(`Ingredient "${line.name}" could not be saved.`);
			return line.quantity > 0
				? { ingredientId, quantity: line.quantity, unit: line.unit }
				: { ingredientId, unit: line.unit };
		});
	}

	return set;
}
