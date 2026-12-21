<script lang="ts">
	import PostButton from '#lib/components/explore/PostButton.svelte';
	import RecipeScreen from '#lib/components/recipe/RecipeScreen.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

{#key data.variation.id}
	<RecipeScreen recipe={data.recipe} variation={data.variation} user={data.user}>
		{#snippet actions()}
			<PostButton
				variationId={data.variation.id}
				posted={data.variation.posted}
				publicName={data.variation.publicName}
				recipeTitle={data.recipe.title}
			/>
		{/snippet}
	</RecipeScreen>
{/key}
