<script lang="ts">
	import RecipeScreen from '#lib/components/recipe/RecipeScreen.svelte';
	import type { IngredientLine, VariationData } from '#lib/types/recipe.ts';

	const ingredients: IngredientLine[] = [
		{ id: '1', name: 'Basmati rice', quantity: 2, unit: 'cup' },
		{ id: '2', name: 'Chicken', quantity: 500, unit: 'g' },
		{ id: '3', name: 'Yogurt', quantity: 1, unit: 'cup' },
		{ id: '4', name: 'Onion', quantity: 2, unit: 'pcs' },
		{ id: '5', name: 'Water', quantity: 1, unit: 'cup' },
		{ id: '6', name: 'Ghee', quantity: 3, unit: 'tbsp' },
		{ id: '7', name: 'Biryani masala', quantity: 2, unit: 'tbsp' },
		{ id: '8', name: 'Saffron', quantity: 1, unit: 'pinch' },
		{ id: '9', name: 'Salt', quantity: 1.5, unit: 'tsp' }
	];

	const variation: VariationData = {
		id: 'preview-variation',
		recipeId: 'preview-recipe',
		number: 1,
		updatedAt: new Date().toISOString(),
		name: 'Hyderabadi dum',
		cuisine: 'Indian',
		course: 'Main dish',
		duration: '1 hr 30 min',
		image: null,
		notes: 'Soak the rice at least 30 minutes.\nUse aged basmati for longer grains.',
		nutrition: { calories: null, protein: null, carbs: null, fat: null, fiber: null, sodium: null },
		ingredients,
		preparation: [
			'Wash the rice until the water runs clear, then soak for 30 minutes.',
			'Marinate the chicken with yogurt, biryani masala and salt for 1 hour.'
		],
		procedure: [
			'Par-boil the rice until 70% cooked; drain.',
			'Cook the chicken until the oil separates.',
			'Layer rice, onions, mint and saffron milk; cook on dum for 25 minutes.'
		]
	};
</script>

<RecipeScreen
	recipe={{ id: 'preview-recipe', title: 'Chicken Biryani' }}
	{variation}
	user={{ name: 'Preview User', image: null }}
/>