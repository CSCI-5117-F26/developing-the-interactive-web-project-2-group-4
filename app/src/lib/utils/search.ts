import { escapeRegExp } from './text.ts';

/**
 * Search query parsing, shared by the server (to match) and the search bar (to highlight), so
 * both agree on what a query means.
 *
 * A query is split into words. Each word matches the start of a word in the searched text,
 * ignoring case and accents ("creme" finds "Crème brûlée"), and a plural matches its singular
 * ("cakes" finds "Apple Cake"). Filler words such as "with" or "the" are dropped.
 */

export const MAX_TERMS = 8;

const STOP_WORDS = new Set(['a', 'an', 'and', 'the', 'of', 'with', 'in', 'on', 'for', 'to', 'or']);

const ACCENTS: Record<string, string> = {
	a: 'aàáâãäåā',
	c: 'cçć',
	e: 'eèéêëē',
	i: 'iìíîïī',
	n: 'nñ',
	o: 'oòóôõöøō',
	u: 'uùúûüū',
	y: 'yýÿ'
};

// Letters and digits, including accented Latin letters, so a match only starts at a word boundary.
const WORD_CHAR = 'a-z0-9À-ÿ';

/** Lower-cases text and strips accents: "Crème Brûlée" → "creme brulee". */
export function foldText(text: string): string {
	return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/** Reduces a plural to a prefix of its singular. Safe because terms match word prefixes. */
function stem(word: string): string {
	if (word.length > 4 && word.endsWith('ies')) return word.slice(0, -3);
	if (word.length > 4 && word.endsWith('es')) return word.slice(0, -2);
	if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
	return word;
}

/** The distinct search terms in a query, at most `MAX_TERMS`. */
export function searchTerms(query: string): string[] {
	const words = foldText(query)
		.split(/[^\p{L}\p{N}]+/u)
		.filter(Boolean);
	const kept = words.filter((word) => !STOP_WORDS.has(word));
	return [...new Set((kept.length ? kept : words).map(stem))].slice(0, MAX_TERMS);
}

/**
 * The regular expression source matching `term` at the start of a word, accent-insensitive.
 * Use with the case-insensitive flag. Works in MongoDB `$regex` and in JavaScript.
 */
export function termPattern(term: string): string {
	return `(?:^|[^${WORD_CHAR}])${termBody(term)}`;
}

/** `term` as an accent-insensitive regular expression source, without the word boundary. */
function termBody(term: string): string {
	return [...term]
		.map((char) => {
			const variants = ACCENTS[char];
			return variants ? `[${variants}${variants.toUpperCase()}]` : escapeRegExp(char);
		})
		.join('');
}

/** Whether `text` contains `term` at the start of a word. */
export function matchesTerm(text: string, term: string): boolean {
	return new RegExp(termPattern(term), 'i').test(text);
}

/** Splits `text` into pieces, marking the ones where a search term matches (for highlighting). */
export function highlightTerms(text: string, terms: string[]): { text: string; match: boolean }[] {
	if (terms.length === 0) return [{ text, match: false }];
	// Longest terms first, so "chocolate" wins over "choc" where both match.
	const bodies = [...terms].sort((a, b) => b.length - a.length).map(termBody);
	const pattern = new RegExp(`(^|[^${WORD_CHAR}])(${bodies.join('|')})`, 'gi');

	const pieces: { text: string; match: boolean }[] = [];
	let last = 0;
	for (const found of text.matchAll(pattern)) {
		const start = (found.index ?? 0) + found[1].length;
		if (start > last) pieces.push({ text: text.slice(last, start), match: false });
		pieces.push({ text: found[2], match: true });
		last = start + found[2].length;
	}
	if (last < text.length) pieces.push({ text: text.slice(last), match: false });
	return pieces;
}
