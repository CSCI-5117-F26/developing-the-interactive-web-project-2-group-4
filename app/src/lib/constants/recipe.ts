export const UNITS = ['cup', 'tbsp', 'tsp', 'g', 'kg', 'ml', 'l', 'pcs', 'pinch'] as const;

export const COURSES = ['Starter', 'Main dish', 'Side dish', 'Dessert', 'Drink'] as const;

export const DEFAULT_COURSE = 'Main dish' satisfies (typeof COURSES)[number];

export const NUTRIENTS = [
	{ key: 'calories', label: 'Calories', unit: 'kcal' },
	{ key: 'protein', label: 'Protein', unit: 'g' },
	{ key: 'carbs', label: 'Carbs', unit: 'g' },
	{ key: 'fat', label: 'Fat', unit: 'g' },
	{ key: 'fiber', label: 'Fiber', unit: 'g' },
	{ key: 'sodium', label: 'Sodium', unit: 'mg' }
] as const;

export const SCALES = [1, 2, 3] as const;

export const LIMITS = {
	title: 120,
	shortText: 60,
	ingredientName: 80,
	notes: 5000,
	step: 2000,
	ingredients: 100,
	steps: 60,
	quantity: 100_000,
	image: 1_500_000
} as const;