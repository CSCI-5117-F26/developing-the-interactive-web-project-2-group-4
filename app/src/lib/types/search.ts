import type { ExploreCard } from './explore.ts';

export interface RecipeMatch {
	id: string;
	title: string;
	cuisine: string;
}

export interface SearchSuggestion {
	kind: 'recipe' | 'post';
	id: string;
	title: string;
	detail: string;
}

export interface SearchResults {
	recipes: RecipeMatch[];
	posts: ExploreCard[];
}