import type { ObjectId } from 'mongodb';
import { getCollections } from '#lib/server/db/collections.ts';
import type { RecipeMatch, SearchResults, SearchSuggestion } from '#lib/types/search.ts';
import { escapeRegExp } from '#lib/utils/text.ts';
import { getExploreCardsForRecipes } from './explore.ts';
import { authorIdOf } from './ownership.ts';

export const MAX_QUERY_LENGTH = 80;

const RESULT_LIMIT = 50;
const SUGGESTION_LIMIT = 4;

const matching = (query: string) => {
	const pattern = { $regex: escapeRegExp(query), $options: 'i' };
	return { $or: [{ name: pattern }, { cuisine: pattern }] };
};

const startsWith = (text: string, query: string) =>
	text.toLowerCase().startsWith(query.toLowerCase());

const byRelevance = (query: string) => (a: { title: string }, b: { title: string }) =>
	Number(!startsWith(a.title, query)) - Number(!startsWith(b.title, query)) ||
	a.title.length - b.title.length ||
	a.title.localeCompare(b.title);

async function findMyRecipes(me: ObjectId, query: string): Promise<RecipeMatch[]> {
	const { recipes } = await getCollections();
	const docs = await recipes
		.find({ authorId: me, ...matching(query) }, { projection: { name: 1, cuisine: 1 } })
		.limit(RESULT_LIMIT)
		.toArray();
	return docs
		.map((doc) => ({ id: doc._id.toHexString(), title: doc.name, cuisine: doc.cuisine ?? '' }))
		.sort(byRelevance(query));
}

async function findOtherRecipeIds(me: ObjectId, query: string): Promise<ObjectId[]> {
	const { recipes } = await getCollections();
	const docs = await recipes
		.find({ authorId: { $ne: me }, ...matching(query) }, { projection: { _id: 1 } })
		.limit(RESULT_LIMIT * 4)
		.toArray();
	return docs.map((doc) => doc._id);
}

export async function searchRecipes(userId: string, query: string): Promise<SearchResults> {
	const me = authorIdOf(userId);
	const needle = query.trim();
	if (!me || !needle) return { recipes: [], posts: [] };

	const [recipes, otherIds] = await Promise.all([
		findMyRecipes(me, needle),
		findOtherRecipeIds(me, needle)
	]);
	const posts = await getExploreCardsForRecipes(userId, otherIds, RESULT_LIMIT);
	return { recipes, posts };
}

export async function suggestRecipes(userId: string, query: string): Promise<SearchSuggestion[]> {
	const needle = query.trim();
	const { recipes, posts } = await searchRecipes(userId, needle);

	const mine = recipes.slice(0, SUGGESTION_LIMIT).map((recipe) => ({
		kind: 'recipe' as const,
		id: recipe.id,
		title: recipe.title,
		detail: recipe.cuisine ? `Forklore · ${recipe.cuisine}` : 'Forklore'
	}));
	const others = [...posts]
		.sort(byRelevance(needle))
		.slice(0, SUGGESTION_LIMIT)
		.map((post) => ({
			kind: 'post' as const,
			id: post.id,
			title: post.title,
			detail: post.cuisine ? `SpoonFeed · ${post.cuisine}` : 'SpoonFeed'
		}));
	return [...mine, ...others];
}