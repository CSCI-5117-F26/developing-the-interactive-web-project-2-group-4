<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import {
		createVariation,
		deleteVariation,
		saveBestVariation,
		saveVariation
	} from '#lib/client/api.ts';
	import { toasts } from '#lib/client/toast.svelte.ts';
	import RecipeList from '#lib/components/recipe/RecipeList.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let adding = $state(false);
	let addError = $state('');

	let choosingBest = $state(false);
	let bestError = $state('');
	const items = $derived(
		data.variations.map((variation) => ({
			...variation,
			best: variation.id === data.bestVariationId
		}))
	);

	async function chooseBest(id: string) {
		if (choosingBest || id === data.bestVariationId) return;
		choosingBest = true;
		bestError = '';
		try {
			await saveBestVariation(data.recipeId, id);
			await invalidateAll();
		} catch (error) {
			bestError = error instanceof Error ? error.message : 'Could not set the best variation.';
		} finally {
			choosingBest = false;
		}
	}

	async function addVariation() {
		if (adding) return;
		adding = true;
		addError = '';
		try {
			const { url } = await createVariation(data.recipeId);
			toasts.show('variationAdded');
			await goto(url);
		} catch (error) {
			addError = error instanceof Error ? error.message : 'Could not add a variation.';
		} finally {
			adding = false;
		}
	}
</script>

{#key data.recipeId}
	<RecipeList
		headingText={data.title}
		kind="variation"
		user={data.user}
		{items}
		onrename={(id, name) => saveVariation(id, { name })}
		ondelete={async (id) => {
			await deleteVariation(id);
			await invalidateAll();
		}}
	>
		{#snippet actions(id, title)}
			<button
				type="button"
				class="best-button"
				class:selected={id === data.bestVariationId}
				title={id === data.bestVariationId ? 'Best variation' : 'Mark as best variation'}
				aria-label="Best variation: {title}"
				aria-pressed={id === data.bestVariationId}
				disabled={choosingBest}
				onclick={() => chooseBest(id)}
			>
				<Icon name="star" size={18} />
			</button>
		{/snippet}
		{#snippet footer()}
			<div>
				<button type="button" class="text-action" disabled={adding} onclick={addVariation}>
					{adding ? 'Adding variation…' : 'Add variation'}
					<Icon name="plus" size={18} />
				</button>
				{#if bestError}<p class="error" role="alert">{bestError}</p>{/if}
				{#if addError}
					<p class="error" role="alert">{addError}</p>
				{/if}
			</div>
		{/snippet}
	</RecipeList>
{/key}

<style>
	.best-button {
		display: grid;
		flex: none;
		width: 38px;
		height: 38px;
		padding: 0;
		place-items: center;
		border: 1px solid var(--border);
		border-radius: 50%;
		background: var(--paper-raised);
		color: var(--accent-strong);
	}

	.best-button:hover,
	.best-button.selected {
		border-color: var(--highlight-line);
		background: var(--sticky-note);
	}

	.best-button.selected :global(svg) {
		fill: currentColor;
	}

	.error {
		margin: 6px 0 0;
		color: var(--danger);
	}
</style>