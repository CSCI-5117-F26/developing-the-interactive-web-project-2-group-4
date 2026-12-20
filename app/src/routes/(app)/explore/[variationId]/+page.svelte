<script lang="ts">
	import { resolve } from '$app/paths';
	import CollectionButton from '#lib/components/explore/CollectionButton.svelte';
	import LikeButton from '#lib/components/explore/LikeButton.svelte';
	import RecipeScreen from '#lib/components/recipe/RecipeScreen.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { SAVED_LISTS } from '#lib/constants/saved.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

{#key data.variation.id}
	<RecipeScreen recipe={data.recipe} variation={data.variation} user={data.user} viewOnly>
		{#snippet actions()}
			<a
				class="back"
				href={resolve('/(app)/explore')}
				aria-label="Back to Explore"
				title="Back to Explore"
			>
				<Icon name="back" />
			</a>
		{/snippet}
		{#snippet toolbar()}
			<LikeButton
				variationId={data.variation.id}
				title={data.recipe.title}
				liked={data.liked}
				likes={data.likes}
				own={data.own}
			/>
			{#if !data.own}
				{#each SAVED_LISTS as collection (collection)}
					<CollectionButton {collection} variationId={data.variation.id} title={data.recipe.title} />
				{/each}
			{/if}
		{/snippet}
	</RecipeScreen>
{/key}

<style>
	.back {
		display: grid;
		flex: none;
		place-items: center;
		width: 44px;
		height: 44px;
		border: 1px solid var(--border);
		border-radius: 50%;
		background: var(--paper-raised);
		color: var(--accent-strong);
		box-shadow: 0 2px 4px rgb(60 45 20 / 10%);
	}

	.back:hover {
		background: var(--accent-soft);
	}

	@media (max-width: 899px) {
		.back {
			width: 38px;
			height: 38px;
		}
	}
</style>