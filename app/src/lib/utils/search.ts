import { escapeRegExp } from './text.ts';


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

const WORD_CHAR = 'a-z0-9À-ÿ';

export function foldText(text: string): string {
	return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function stem(word: string): string {
	if (word.length > 4 && word.endsWith('ies')) return word.slice(0, -3);
	if (word.length > 4 && word.endsWith('es')) return word.slice(0, -2);
	if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
	return word;
}

export function searchTerms(query: string): string[] {
	const words = foldText(query)
		.split(/[^\p{L}\p{N}]+/u)
		.filter(Boolean);
	const kept = words.filter((word) => !STOP_WORDS.has(word));
	return [...new Set((kept.length ? kept : words).map(stem))].slice(0, MAX_TERMS);
}

export function termPattern(term: string): string {
	return `(?:^|[^${WORD_CHAR}])${termBody(term)}`;
}

function termBody(term: string): string {
	return [...term]
		.map((char) => {
			const variants = ACCENTS[char];
			return variants ? `[${variants}${variants.toUpperCase()}]` : escapeRegExp(char);
		})
		.join('');
}

export function matchesTerm(text: string, term: string): boolean {
	return new RegExp(termPattern(term), 'i').test(text);
}

export function highlightTerms(text: string, terms: string[]): { text: string; match: boolean }[] {
	if (terms.length === 0) return [{ text, match: false }];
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
