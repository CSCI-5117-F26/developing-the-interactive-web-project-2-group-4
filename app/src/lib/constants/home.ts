import type { IconName } from '#lib/components/ui/icons.ts';

export interface Cookbook {
	id: string;
	eyebrow: string;
	title: string;
	icon: IconName;
	href: string;
}

/**
 * An entry in the add (+) menu. `upload` options open a photo picker (`capture` opens the camera);
 * the rest link to `href`, or, with no `href`, add a written variation in place.
 */
export interface AddRecipeOption {
	label: string;
	icon: IconName;
	href?: string;
	upload?: boolean;
	capture?: 'environment';
}

export const FEATURED_COOKBOOK: Cookbook = {
	id: 'recipes',
	eyebrow: 'My recipes',
	title: 'Forklore',
	icon: 'notes',
	href: '/recipes'
};

export const COOKBOOKS: Cookbook[] = [
	{ id: 'favorites', eyebrow: 'My favorites', title: 'Flavourites', icon: 'star', href: '/favorites' },
	{ id: 'try-later', eyebrow: 'Try later', title: 'Fry Later', icon: 'clock', href: '/try-later' },
	{ id: 'kitchen', eyebrow: 'Fork around', title: 'Kitchen', icon: 'pot', href: '/kitchen' },
	{ id: 'explore', eyebrow: 'Explore', title: 'SpoonFeed', icon: 'compass', href: '/explore' }
];

export const ADD_RECIPE_OPTIONS: AddRecipeOption[] = [
	{ label: 'Write it out', icon: 'pencil', href: '/recipes/new' },
	{ label: 'Upload a picture', icon: 'camera', upload: true },
	{ label: 'Take photo', icon: 'camera', upload: true, capture: 'environment' }
];

/** The add menu inside a recipe, where it adds variations instead of recipes. */
export const ADD_VARIATION_OPTIONS: AddRecipeOption[] = [
	{ label: 'Write it out', icon: 'pencil' },
	{ label: 'Upload a variation', icon: 'camera', upload: true },
	{ label: 'Take photo', icon: 'camera', upload: true, capture: 'environment' }
];