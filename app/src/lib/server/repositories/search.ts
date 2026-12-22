import type { Document, ObjectId } from 'mongodb';
import { getCollections } from '#lib/server/db/collections.ts';
import type { RecipeMatch, SearchResults, SearchSuggestion } from '#lib/types/search.ts';
import { foldText, matchesTerm, searchTerms, termPattern } from '#lib/utils/search.ts';
import { getExploreCards } from './explore.ts';
import { authorIdOf } from './ownership.ts';

export const MAX_QUERY_LENGTH = 80;

const RESULT_LIMIT = 50;
const SUGGESTION_LIMIT = 4;
// Rows fetched before ranking. Ranking happens here, so fetch more than are shown.
const CANDIDATE_LIMIT = 200;

/** The searchable text of one result, from most to least telling. */
interface Searchable {
	title: string;
	/** Other names it goes by: recipe and variation names, posted names. */
	names: string[];
	cuisine: string;
	course: string;
	ingredients: string[];
	likes: number;
}

type Mode = 'all' | 'any';

// Where each term may match, as MongoDB paths on the rows built below.
const FIELDS = ['title', 'names', 'cuisine', 'course', 'ingredients'] as const;

/** A `$match` stage: every term (or, with 'any', at least one) matches one of the fields. */
function matchStage(terms: string[], mode: Mode): Document {
	const clauses = terms.map((term) => {
		const pattern = { $regex: termPattern(term), $options: 'i' };
		return { $or: FIELDS.map((field) => ({ [field]: pattern })) };
	});
	return { $match: mode === 'all' ? { $and: clauses } : { $or: clauses } };
}

/**
 * Orders results by how well they match: the whole query in the title first, then by how many
 * terms match and where (title, other names, cuisine, course, ingredients), then by likes.
 */
function rank<T extends Searchable>(rows: T[], query: string, terms: string[]): T[] {
	const phrase = foldText(query).trim();
	const score = (row: T) => {
		const title = foldText(row.title);
		let total = title === phrase ? 1000 : title.startsWith(phrase) ? 500 : 0;
		for (const term of terms) {
			if (matchesTerm(row.title, term)) total += title.startsWith(term) ? 120 : 100;
			else if (row.names.some((name) => matchesTerm(name, term))) total += 60;
			else if (matchesTerm(row.cuisine, term)) total += 40;
			else if (matchesTerm(row.course, term)) total += 30;
			else if (row.ingredients.some((name) => matchesTerm(name, term))) total += 20;
		}
		return total;
	};
	return rows
		.map((row) => ({ row, score: score(row) }))
		.sort(
			(a, b) =>
				b.score - a.score ||
				b.row.likes - a.row.likes ||
				a.row.title.length - b.row.title.length ||
				a.row.title.localeCompare(b.row.title)
		)
		.map(({ row }) => row);
}

const matchesRow = (row: Searchable, term: string) =>
	[row.title, row.cuisine, row.course, ...row.names, ...row.ingredients].some((text) =>
		matchesTerm(text, term)
	);

/**
 * Runs a search needing every term. When nothing matches them all, settles for results matching
 * at least half of the terms, so one stray word does not empty the results but one common word
 * does not flood them either.
 */
async function findRanked<T extends Searchable>(
	query: string,
	terms: string[],
	find: (match: Document) => Promise<T[]>
): Promise<T[]> {
	let rows = await find(matchStage(terms, 'all'));
	if (rows.length === 0 && terms.length > 1) {
		const needed = Math.ceil(terms.length / 2);
		rows = (await find(matchStage(terms, 'any'))).filter(
			(row) => terms.filter((term) => matchesRow(row, term)).length >= needed
		);
	}
	return rank(rows, query, terms);
}

// Ingredient names of a variation, looked up from its ingredient ids.
const ingredientNamesLookup = (from: string) => ({
	$lookup: {
		from,
		localField: 'ingredients.ingredientId',
		foreignField: '_id',
		as: 'ingredientDocs',
		pipeline: [{ $project: { name: 1 } }]
	}
});

interface MyRecipeRow extends Searchable {
	_id: ObjectId;
}

/** The viewer's own recipes (Forklore), matched on any of their variations. */
async function findMyRecipes(me: ObjectId, query: string, terms: string[]): Promise<RecipeMatch[]> {
	const { recipes, variations, ingredients } = await getCollections();
	const find = (match: Document) =>
		recipes
			.aggregate<MyRecipeRow>([
				{ $match: { authorId: me } },
				{
					$lookup: {
						from: variations.collectionName,
						localField: '_id',
						foreignField: 'recipeId',
						as: 'variationDocs',
						pipeline: [
							ingredientNamesLookup(ingredients.collectionName),
							{ $project: { name: 1, publicName: 1, ingredientNames: '$ingredientDocs.name' } }
						]
					}
				},
				{
					$project: {
						title: { $ifNull: ['$name', ''] },
						names: {
							$concatArrays: [
								{ $ifNull: ['$variationDocs.name', []] },
								{ $ifNull: ['$variationDocs.publicName', []] }
							]
						},
						cuisine: { $ifNull: ['$cuisine', ''] },
						course: { $ifNull: ['$course', ''] },
						ingredients: {
							$reduce: {
								input: { $ifNull: ['$variationDocs.ingredientNames', []] },
								initialValue: [],
								in: { $setUnion: ['$$value', '$$this'] }
							}
						},
						likes: { $literal: 0 }
					}
				},
				match,
				{ $limit: CANDIDATE_LIMIT }
			])
			.toArray();

	const rows = await findRanked(query, terms, find);
	return rows.slice(0, RESULT_LIMIT).map((row) => ({
		id: row._id.toHexString(),
		title: row.title.trim() || 'Untitled recipe',
		cuisine: row.cuisine
	}));
}

interface PostRow extends Searchable {
	_id: ObjectId;
}

/** Posted variations by other people (SpoonFeed), best match first. */
async function findOtherPostIds(me: ObjectId, query: string, terms: string[]): Promise<ObjectId[]> {
	const { recipes, variations, ingredients } = await getCollections();
	const find = (match: Document) =>
		variations
			.aggregate<PostRow>([
				{ $match: { visibility: true } },
				{
					$lookup: {
						from: recipes.collectionName,
						localField: 'recipeId',
						foreignField: '_id',
						as: 'recipe',
						pipeline: [{ $project: { authorId: 1, name: 1, cuisine: 1, course: 1 } }]
					}
				},
				{ $unwind: '$recipe' },
				{ $match: { 'recipe.authorId': { $ne: me } } },
				ingredientNamesLookup(ingredients.collectionName),
				{
					$project: {
						// The card title: the posted name, else the recipe name (see explore.ts).
						title: {
							$let: {
								vars: { posted: { $trim: { input: { $ifNull: ['$publicName', ''] } } } },
								in: {
									$cond: [{ $ne: ['$$posted', ''] }, '$$posted', { $ifNull: ['$recipe.name', ''] }]
								}
							}
						},
						names: [{ $ifNull: ['$recipe.name', ''] }, { $ifNull: ['$name', ''] }],
						cuisine: { $ifNull: ['$recipe.cuisine', ''] },
						course: { $ifNull: ['$recipe.course', ''] },
						ingredients: '$ingredientDocs.name',
						likes: { $ifNull: ['$likes', 0] }
					}
				},
				match,
				{ $limit: CANDIDATE_LIMIT }
			])
			.toArray();

	const rows = await findRanked(query, terms, find);
	return rows.slice(0, RESULT_LIMIT).map((row) => row._id);
}

export async function searchRecipes(userId: string, query: string): Promise<SearchResults> {
	const me = authorIdOf(userId);
	const terms = searchTerms(query);
	if (!me || terms.length === 0) return { recipes: [], posts: [] };

	const [recipes, postIds] = await Promise.all([
		findMyRecipes(me, query, terms),
		findOtherPostIds(me, query, terms)
	]);
	// getExploreCards keeps the order of the ids it is given, so the ranking survives.
	const posts = await getExploreCards(userId, postIds);
	return { recipes, posts };
}

export async function suggestRecipes(userId: string, query: string): Promise<SearchSuggestion[]> {
	const { recipes, posts } = await searchRecipes(userId, query);

	const mine = recipes.slice(0, SUGGESTION_LIMIT).map((recipe) => ({
		kind: 'recipe' as const,
		id: recipe.id,
		title: recipe.title,
		detail: recipe.cuisine
	}));
	const others = posts.slice(0, SUGGESTION_LIMIT).map((post) => ({
		kind: 'post' as const,
		id: post.id,
		title: post.title,
		detail: post.cuisine
	}));
	return [...mine, ...others];
}
