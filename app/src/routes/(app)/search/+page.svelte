<script lang="ts">
	import { resolve } from '$app/paths';
	import RecipeFeed from '#lib/components/explore/RecipeFeed.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const lede = $derived(
		data.query ? `Results for “${data.query}”` : 'Type a recipe name or cuisine above.'
	);
</script>

<RecipeFeed user={data.user} eyebrow="Search" heading="Find a recipe" {lede} cards={data.posts}>
	{#snippet intro()}
		{#if data.query}
			<section class="mine" aria-labelledby="mine-heading">
				<h2 id="mine-heading">In Forklore <span>({data.recipes.length})</span></h2>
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

			<h2>On SpoonFeed <span>({data.posts.length})</span></h2>
		{/if}
	{/snippet}

	{#snippet empty()}
		{#if data.query}
			<Icon name="compass" size={40} strokeWidth={1.5} />
			<p>No SpoonFeed recipes match “{data.query}”.</p>
			<p class="hint">Try a shorter word or a cuisine, like “Thai”.</p>
		{:else}
			<Icon name="search" size={40} strokeWidth={1.5} />
			<p>Search your recipes and SpoonFeed.</p>
		{/if}
	{/snippet}
</RecipeFeed>

<style>
	h2 {
		margin: 0 0 14px;
		font-family: var(--font-display);
		font-size: 1.5rem;
		font-weight: 600;
	}

	h2 span {
		color: var(--muted);
		font-family: var(--font-body);
		font-size: 1rem;
		font-weight: 500;
	}

	.mine {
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
		min-height: 48px;
		padding: 8px 16px;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--paper-raised);
		color: var(--accent-strong);
		text-decoration: none;
	}

	a:hover {
		background: var(--accent-soft);
	}

	.title {
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
		color: var(--ink);
		font-size: 1.05rem;
		font-weight: 600;
	}

	.tag {
		flex: none;
		padding: 3px 11px;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent-strong);
		font-size: 13px;
	}

	.none {
		margin: 0;
		color: var(--muted);
	}
</style>