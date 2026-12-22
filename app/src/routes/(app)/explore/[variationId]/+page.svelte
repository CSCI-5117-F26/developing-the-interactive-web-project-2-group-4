<script lang="ts">
	import { resolve } from '$app/paths';
	import CollectionButton from '#lib/components/explore/CollectionButton.svelte';
	import LikeButton from '#lib/components/explore/LikeButton.svelte';
	import ImportButton from '#lib/components/explore/ImportButton.svelte';
	import RecipeScreen from '#lib/components/recipe/RecipeScreen.svelte';
	import { SAVED_LISTS } from '#lib/constants/saved.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

{#key data.variation.id}
	<RecipeScreen recipe={data.recipe} variation={data.variation} user={data.user} viewOnly>
		{#snippet toolbar()}
			<LikeButton
				variationId={data.variation.id}
				title={data.recipe.title}
				liked={data.liked}
				likes={data.likes}
			/>
			{#if !data.own}
				{#each SAVED_LISTS as collection (collection)}
					<CollectionButton
						{collection}
						variationId={data.variation.id}
						title={data.recipe.title}
					/>
				{/each}
				<ImportButton variationId={data.variation.id} title={data.recipe.title} />
			{/if}
		{/snippet}
	</RecipeScreen>
{/key}