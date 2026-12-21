<script lang="ts">
	import RecipeScreen from '#lib/components/recipe/RecipeScreen.svelte';
	import { DEFAULT_COURSE } from '#lib/constants/recipe.ts';
	import type { RecipeData, VariationData } from '#lib/types/recipe.ts';
	import { emptyNutrition } from '#lib/utils/recipe.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const recipe: RecipeData = {
		id: '',
		title: '',
		cuisine: '',
		course: DEFAULT_COURSE,
		durationMinutes: null
	};
	const variation: VariationData = {
		id: '',
		recipeId: '',
		number: 1,
		posted: false,
		publicName: null,
		name: '',
		image: null,
		notes: '',
		nutrition: emptyNutrition(),
		ingredients: [],
		preparation: [],
		procedure: []
	};
</script>

<RecipeScreen {recipe} {variation} user={data.user} draft />
