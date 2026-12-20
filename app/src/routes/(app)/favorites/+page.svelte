<script lang="ts">
	import SavedRecipeList from '#lib/components/saved/SavedRecipeList.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<SavedRecipeList
	list="favorites"
	user={data.user}
	cards={data.recipes}
	eyebrow="My favorites"
	heading="Flavourites"
	lede="Recipes you starred, newest first."
	icon="star"
	emptyText="No favorites yet."
/>