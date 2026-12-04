<script lang="ts">
	import { tick } from 'svelte';
	import { getRecipeEditor } from '#lib/client/recipe-editor.svelte.ts';
	import { LIMITS } from '#lib/constants/recipe.ts';
	import IngredientRow from './IngredientRow.svelte';

	interface Props {
		compact?: boolean;
	}

	let { compact = false }: Props = $props();

	const editor = getRecipeEditor();
	let table: HTMLDivElement;

	async function addIngredient() {
		editor.addIngredient();
		await tick();
		table.querySelector<HTMLInputElement>('[role="row"]:last-of-type input')?.focus();
	}
</script>

<div class="table" class:compact role="table" aria-label="Ingredients" bind:this={table}>
	{#if !compact}
		<div class="head" role="row">
			<span role="columnheader">#</span>
			<span role="columnheader">Ingredient</span>
			<span role="columnheader" class="ruled-cell">Qty</span>
			<span role="columnheader" class="ruled-cell">Unit</span>
			<span role="columnheader"><span class="visually-hidden">Remove</span></span>
		</div>
	{/if}
	{#each editor.variation.ingredients as line, index (line.id)}
		<IngredientRow {line} {index} />
	{/each}
</div>

{#if editor.editing}
	{#if editor.variation.ingredients.length < LIMITS.ingredients}
		<button type="button" class="add" onclick={addIngredient}>+ Add ingredient</button>
	{/if}
{:else if editor.variation.ingredients.length === 0}
	<p class="empty">No ingredients yet. Tap the pencil to add some.</p>
{/if}

<style>
	.table {
		--ingredient-columns: 30px minmax(0, 1fr) 84px 100px 36px;
	}

	.compact {
		--ingredient-columns: 0 minmax(0, 1fr) 56px 72px 32px;
	}

	.compact :global(.number) {
		visibility: hidden;
	}

	.head {
		position: sticky;
		top: 0;
		z-index: 4;
		display: grid;
		grid-template-columns: var(--ingredient-columns);
		align-items: center;
		height: var(--line);
		border-bottom: 1px solid var(--rule);
		background: var(--paper);
		color: var(--muted);
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.05em;
		text-transform: uppercase;
	}

	.head span:not(:first-child) {
		padding-left: 10px;
	}

	.head .ruled-cell {
		border-left: 1px solid var(--column-rule);
		line-height: calc(var(--line) - 1px);
	}

	.add {
		height: var(--line);
		margin-left: 30px;
		padding: 0 10px;
		border: 0;
		background: transparent;
		color: var(--accent);
		font-size: 15px;
		font-weight: 600;
	}

	.compact ~ .add {
		margin-left: 0;
		padding: 0 6px;
	}

	.empty {
		margin: 0;
		color: var(--muted);
		font-size: 15px;
		line-height: var(--line);
	}
</style>