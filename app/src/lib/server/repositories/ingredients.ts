import { ObjectId } from 'mongodb';
import { getCollections } from '#lib/server/db/collections.ts';
import { escapeRegExp } from '#lib/utils/text.ts';

const visibleTo = (userId: string) => ({ userId: { $in: [null, userId] } });

export async function searchIngredientNames(
	userId: string,
	query: string,
	limit = 6
): Promise<string[]> {
	const needle = query.trim().toLowerCase();
	if (!needle) return [];

	const { ingredients } = await getCollections();
	const docs = await ingredients
		.find(
			{ ...visibleTo(userId), nameLower: { $regex: escapeRegExp(needle) } },
			{ projection: { name: 1, nameLower: 1 } }
		)
		.limit(50)
		.toArray();

	const unique = new Map(docs.map((doc) => [doc.nameLower, doc.name]));
	return [...unique.entries()]
		.sort(([a], [b]) => {
			const rank = Number(!a.startsWith(needle)) - Number(!b.startsWith(needle));
			return rank || a.length - b.length || a.localeCompare(b);
		})
		.slice(0, limit)
		.map(([, name]) => name);
}

export async function rememberIngredientNames(userId: string, names: string[]): Promise<void> {
	const byLower = new Map<string, string>();
	for (const raw of names) {
		const name = raw.trim();
		if (name) byLower.set(name.toLowerCase(), name);
	}
	if (byLower.size === 0) return;

	const { ingredients } = await getCollections();
	const known = await ingredients
		.find({ ...visibleTo(userId), nameLower: { $in: [...byLower.keys()] } })
		.project<{ nameLower: string }>({ nameLower: 1 })
		.toArray();
	for (const { nameLower } of known) byLower.delete(nameLower);
	if (byLower.size === 0) return;

	const docs = [...byLower].map(([nameLower, name]) => ({
		_id: new ObjectId(),
		name,
		nameLower,
		userId
	}));
	await ingredients.insertMany(docs, { ordered: false }).catch(() => undefined);
}