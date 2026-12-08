<script lang="ts">
	import { deleteRecipe, saveRecipe } from '#lib/client/api.ts';
	import AddRecipeMenu from '#lib/components/home/AddRecipeMenu.svelte';
	import RecipeList from '#lib/components/recipe/RecipeList.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const items = $derived(
		data.recipes.map((recipe) => ({ ...recipe, href: `/recipes/${recipe.id}` }))
	);
</script>

<RecipeList
	headingText="My recipes"
	kind="recipe"
	user={data.user}
	{items}
	onrename={(id, title) => saveRecipe(id, { title })}
	ondelete={deleteRecipe}
>
	{#snippet footer()}
		<AddRecipeMenu placement="above" />
	{/snippet}
</RecipeList>
