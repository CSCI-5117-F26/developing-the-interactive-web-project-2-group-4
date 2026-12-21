import { ObjectId, type AnyBulkWriteOperation } from 'mongodb';
import { getCollections } from '#lib/server/db/collections.ts';
import type { IngredientDoc } from '#lib/server/db/schema.ts';
import { escapeRegExp } from '#lib/utils/text.ts';

const exactName = (name: string) => new RegExp(`^${escapeRegExp(name)}$`, 'i');

export async function searchIngredientNames(query: string, limit = 6): Promise<string[]> {
	const needle = query.trim().toLowerCase();
	if (!needle) return [];

	const { ingredients } = await getCollections();
	const docs = await ingredients
		.find({ name: { $regex: escapeRegExp(needle), $options: 'i' } }, { projection: { name: 1 } })
		.limit(50)
		.toArray();

	const unique = new Map(docs.map((doc) => [doc.name.toLowerCase(), doc.name]));
	return [...unique.entries()]
		.sort(([a], [b]) => {
			const rank = Number(!a.startsWith(needle)) - Number(!b.startsWith(needle));
			return rank || a.length - b.length || a.localeCompare(b);
		})
		.slice(0, limit)
		.map(([, name]) => name);
}

export async function getIngredientNames(ids: ObjectId[]): Promise<Map<string, string>> {
	if (ids.length === 0) return new Map();
	const { ingredients } = await getCollections();
	const docs = await ingredients.find({ _id: { $in: ids } }, { projection: { name: 1 } }).toArray();
	return new Map(docs.map((doc) => [doc._id.toHexString(), doc.name]));
}

export async function findExactIngredients(names: string[]) {
	if (names.length === 0) return new Map<string, Pick<IngredientDoc, '_id' | 'name'>>();
	const { ingredients } = await getCollections();
	const matches = await ingredients
		.find({ name: { $in: names.map(exactName) } }, { projection: { name: 1 } })
		.sort({ _id: 1 })
		.toArray();
	return new Map(matches.reverse().map(({ _id, name }) => [name.toLowerCase(), { _id, name }]));
}

export async function findExactIngredientNames(names: string[]): Promise<Map<string, string>> {
	const matches = await findExactIngredients(names);
	return new Map([...matches].map(([key, { name }]) => [key, name]));
}

export async function resolveIngredientIds(
	lines: { name: string; unit: string }[]
): Promise<Map<string, ObjectId>> {
	const wanted = new Map<string, { name: string; units: Set<string> }>();
	for (const line of lines) {
		const name = line.name.trim();
		if (!name) continue;
		const key = name.toLowerCase();
		const entry = wanted.get(key) ?? { name, units: new Set<string>() };
		entry.units.add(line.unit);
		wanted.set(key, entry);
	}
	const ids = new Map<string, ObjectId>();
	if (wanted.size === 0) return ids;

	const { ingredients } = await getCollections();
	const existing = await ingredients
		.find({ name: { $in: [...wanted.values()].map((entry) => exactName(entry.name)) } })
		.toArray();

	const updates: AnyBulkWriteOperation<IngredientDoc>[] = [];
	for (const doc of existing) {
		const key = doc.name.toLowerCase();
		const entry = wanted.get(key);
		if (!entry || ids.has(key)) continue;
		ids.set(key, doc._id);
		updates.push({
			updateOne: {
				filter: { _id: doc._id },
				update: { $addToSet: { measurements: { $each: [...entry.units] } } }
			}
		});
	}

	const created: IngredientDoc[] = [];
	for (const [key, entry] of wanted) {
		if (ids.has(key)) continue;
		const doc = { _id: new ObjectId(), name: entry.name, measurements: [...entry.units] };
		ids.set(key, doc._id);
		created.push(doc);
	}

	await Promise.all([
		updates.length ? ingredients.bulkWrite(updates, { ordered: false }) : null,
		created.length ? ingredients.insertMany(created, { ordered: false }) : null
	]);
	return ids;
}
