<script lang="ts">
	import { resolve } from '$app/paths';
	import RecipeFeed from '#lib/components/explore/RecipeFeed.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import SectionHeading from '#lib/components/ui/SectionHeading.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const lede = $derived(
		data.query ? `Results for “${data.query}”` : 'Type a recipe name or cuisine above.'
	);
</script>

<RecipeFeed user={data.user} eyebrow="Search" heading="Find a recipe" {lede} cards={data.posts}>
	{#snippet intro()}
		{#if data.query}
			<section class="group" aria-labelledby="forklore-heading">
				<SectionHeading
					id="forklore-heading"
					icon="notes"
					title="Forklore"
					caption="Your recipes"
					count={data.recipes.length}
				/>
				{#if data.recipes.length}
					<ul>
						{#each data.recipes as recipe (recipe.id)}
							<li>
								<a href={resolve('/(app)/recipes/[recipeId]', { recipeId: recipe.id })}>
									<Icon name="notes" size={18} />
									<span class="title">{recipe.title}</span>
									{#if recipe.cuisine}<span class="tag">{recipe.cuisine}</span>{/if}
								</a>
							</li>
						{/each}
					</ul>
				{:else}
					<p class="none">None of your recipes match.</p>
				{/if}
			</section>

			<SectionHeading
				id="explore-heading"
				icon="compass"
				title="Explore"
				caption="Shared by the SpoonFeed community"
				count={data.posts.length}
			/>
		{/if}
	{/snippet}

	{#snippet empty()}
		{#if data.query}
			<p>Nothing cooking for “{data.query}” yet.</p>
			<p class="hint">Try a shorter word or a cuisine, like “Thai”.</p>
		{:else}
			<Icon name="search" size={40} strokeWidth={1.5} />
			<p>Search your recipes and SpoonFeed.</p>
		{/if}
	{/snippet}
</RecipeFeed>

<style>
	.group {
		margin-bottom: clamp(28px, 4vw, 44px);
	}

	ul {
		display: grid;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	a {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 52px;
		padding: 8px 16px;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--paper-raised);
		color: var(--accent-strong);
		text-decoration: none;
		box-shadow: 0 2px 6px rgb(60 45 20 / 8%);
	}

	a:hover {
		background: var(--accent-soft);
	}

	.title {
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
		color: var(--ink);
		font-family: var(--font-display);
		font-size: 1.1rem;
		font-weight: 600;
	}

	.tag {
		flex: none;
		padding: 3px 11px;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent-strong);
		font-size: 13px;
		font-weight: 500;
	}

	.none {
		margin: 0;
		color: var(--muted);
	}
</style>