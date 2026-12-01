<script lang="ts">
	import RecipeScreen from '#lib/components/recipe/RecipeScreen.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

{#key data.variation.id}
	<RecipeScreen recipe={data.recipe} variation={data.variation} user={data.user} />
{/key}