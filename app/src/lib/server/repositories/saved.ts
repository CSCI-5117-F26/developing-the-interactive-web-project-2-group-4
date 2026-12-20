import type { ObjectId } from 'mongodb';
import { getCollections } from '#lib/server/db/collections.ts';
import type { ExploreCard } from '#lib/types/explore.ts';
import type { SavedIds, SavedList } from '#lib/types/saved.ts';
import { getExploreCards } from './explore.ts';
import { authorIdOf } from './ownership.ts';

export type SaveResult = 'saved' | 'not-found' | 'own';

const toHex = (ids: ObjectId[] = []) => ids.map((id) => id.toHexString());

const listField = (list: SavedList, variationId: ObjectId) =>
	list === 'favorites' ? { favorites: variationId } : { tryLater: variationId };

async function checkSavable(userId: ObjectId, variationId: ObjectId): Promise<SaveResult> {
	const { recipes, variations } = await getCollections();
	const variation = await variations.findOne(
		{ _id: variationId, visibility: true },
		{ projection: { recipeId: 1 } }
	);
	if (!variation) return 'not-found';
	const recipe = await recipes.findOne({ _id: variation.recipeId }, { projection: { authorId: 1 } });
	if (!recipe) return 'not-found';
	return recipe.authorId.equals(userId) ? 'own' : 'saved';
}

export async function getSavedIds(userId: string): Promise<SavedIds> {
	const id = authorIdOf(userId);
	if (!id) return { favorites: [], tryLater: [] };

	const { users } = await getCollections();
	const user = await users.findOne({ _id: id }, { projection: { favorites: 1, tryLater: 1 } });
	return { favorites: toHex(user?.favorites), tryLater: toHex(user?.tryLater) };
}

export async function addSaved(
	userId: string,
	list: SavedList,
	variationId: ObjectId
): Promise<SaveResult> {
	const id = authorIdOf(userId);
	if (!id) return 'not-found';

	const result = await checkSavable(id, variationId);
	if (result !== 'saved') return result;

	const { users } = await getCollections();
	await users.updateOne({ _id: id }, { $addToSet: listField(list, variationId) });
	return 'saved';
}

export async function removeSaved(
	userId: string,
	list: SavedList,
	variationId: ObjectId
): Promise<void> {
	const id = authorIdOf(userId);
	if (!id) return;

	const { users } = await getCollections();
	await users.updateOne({ _id: id }, { $pull: listField(list, variationId) });
}

export async function listSaved(userId: string, list: SavedList): Promise<ExploreCard[]> {
	const id = authorIdOf(userId);
	if (!id) return [];

	const { users } = await getCollections();
	const user = await users.findOne({ _id: id }, { projection: { [list]: 1 } });
	const ids = [...(user?.[list] ?? [])].reverse();
	const cards = await getExploreCards(userId, ids);
	return cards.filter((card) => !card.own);
}