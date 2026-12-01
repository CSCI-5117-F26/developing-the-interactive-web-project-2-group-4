<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import { getRecipeEditor } from '#lib/client/recipe-editor.svelte.ts';
	import { UNITS } from '#lib/constants/recipe.ts';
	import type { IngredientLine, Unit } from '#lib/types/recipe.ts';
	import IngredientNameInput from './IngredientNameInput.svelte';

	interface Props {
		line: IngredientLine;
		index: number;
	}

	let { line, index }: Props = $props();

	const editor = getRecipeEditor();
	const readonly = $derived(!editor.editing);
	const position = $derived(index + 1);
</script>

<div class="row" role="row">
	<span class="number" role="cell">{position}</span>
	<span role="cell">
		<IngredientNameInput
			value={line.name}
			label="Ingredient {position}"
			{readonly}
			onchange={(name: string) => editor.updateIngredient(line.id, { name })}
		/>
	</span>
	<span role="cell" class="ruled-cell">
		<input
			class="field quantity"
			inputmode="decimal"
			aria-label="Quantity of ingredient {position}"
			value={editor.displayQuantity(line)}
			{readonly}
			onchange={(event) => {
				const input = event.currentTarget;
				if (!editor.setDisplayedQuantity(line.id, input.value)) {
					input.value = editor.displayQuantity(line);
				}
			}}
		/>
	</span>
	<span role="cell" class="ruled-cell">
		<select
			class="field unit"
			aria-label="Unit of ingredient {position}"
			value={line.unit}
			disabled={readonly}
			onchange={(event) =>
				editor.updateIngredient(line.id, { unit: event.currentTarget.value as Unit })}
		>
			{#each UNITS as unit (unit)}
				<option>{unit}</option>
			{/each}
		</select>
	</span>
	<span role="cell">
		{#if editor.editing}
			<button
				type="button"
				class="remove"
				aria-label="Remove {line.name || `ingredient ${position}`}"
				onclick={() => editor.removeIngredient(line.id)}
			>
				<Icon name="close" size={16} />
			</button>
		{/if}
	</span>
</div>

<style>
	.row {
		display: grid;
		grid-template-columns: var(--ingredient-columns);
		align-items: stretch;
		height: var(--line);
	}

	.number {
		color: var(--muted);
		font-size: 13px;
		line-height: calc(var(--line) - 1px);
	}

	.ruled-cell {
		border-left: 1px solid var(--column-rule);
	}

	.quantity,
	.unit {
		width: 100%;
		height: calc(var(--line) - 1px);
		padding: 0 10px;
		font-size: 16px;
	}

	.quantity {
		text-align: right;
	}

	.unit {
		padding: 0 6px;
		font-size: 15px;
	}

	.remove {
		width: 100%;
		height: calc(var(--line) - 1px);
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--faint);
	}

	.remove:hover {
		color: var(--danger);
	}
</style>