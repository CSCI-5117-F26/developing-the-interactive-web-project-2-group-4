import type { IconName } from '#lib/components/ui/icons.ts';

export interface Cookbook {
	id: string;
	eyebrow: string;
	title: string;
	icon: IconName;
	href: string;
}

export interface AddRecipeOption {
	label: string;
	hint: string;
	icon: IconName;
	href: string;
}

export const FEATURED_COOKBOOK: Cookbook = {
	id: 'recipes',
	eyebrow: 'My recipes',
	title: 'Forklore',
	icon: 'notes',
	href: '/recipes'
};

export const COOKBOOKS: Cookbook[] = [
	{ id: 'favorites', eyebrow: 'My favorites', title: 'Flavourites', icon: 'heart', href: '/favorites' },
	{ id: 'try-later', eyebrow: 'Try later', title: 'Fry Later', icon: 'clock', href: '/try-later' },
	{ id: 'kitchen', eyebrow: 'Fork around', title: 'Kitchen', icon: 'pot', href: '/kitchen' },
	{ id: 'explore', eyebrow: 'Explore', title: 'SpoonFeed', icon: 'compass', href: '/explore' }
];

export const ADD_RECIPE_OPTIONS: AddRecipeOption[] = [
	{ label: 'Write it out', hint: 'Type the recipe in yourself', icon: 'pencil', href: '/recipes/new' },
	{ label: 'Upload a picture', hint: 'Snap a recipe card or cookbook page', icon: 'camera', href: '/import' }
];