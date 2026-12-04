<script lang="ts">
	import { getRecipeEditor } from '#lib/client/recipe-editor.svelte.ts';
	import { NUTRIENTS } from '#lib/constants/recipe.ts';
	import { formatQuantity, parseQuantity } from '#lib/utils/quantity.ts';

	interface Props {
		columns?: 1 | 2;
	}

	let { columns = 2 }: Props = $props();

	const editor = getRecipeEditor();
	const nutrition = $derived(editor.variation.nutrition);
	const filled = $derived(NUTRIENTS.filter(({ key }) => nutrition[key] !== null).length);
</script>

<p class="note">
	{#if editor.editing && filled > 0 && filled < NUTRIENTS.length}
		Fill in all {NUTRIENTS.length} values to save them
	{:else}
		Per serving · stays the same when you change the batch size
	{/if}
</p>
<div class="grid" style:--columns={columns}>
	{#each NUTRIENTS as nutrient (nutrient.key)}
		{@const value = nutrition[nutrient.key]}
		<label>
			<span>{nutrient.label}</span>
			<span class="amount">
				<input
					class="field"
					inputmode="decimal"
					placeholder="—"
					value={value === null ? '' : formatQuantity(value) || '0'}
					readonly={!editor.editing}
					onchange={(event) => {
						const input = event.currentTarget;
						const parsed = input.value.trim() ? parseQuantity(input.value) : null;
						if (input.value.trim() && parsed === null) {
							input.value = value === null ? '' : String(value);
							return;
						}
						editor.setNutrient(nutrient.key, parsed);
					}}
				/>
				<span class="unit">{nutrient.unit}</span>
			</span>
		</label>
	{/each}
</div>

<style>
	.note {
		margin: 0;
		color: var(--muted);
		font-size: 13px;
		line-height: var(--line);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
		column-gap: 28px;
	}

	label {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		height: var(--line);
		font-size: 15px;
	}

	.amount {
		display: flex;
		align-items: center;
		gap: 4px;
	}

	input {
		width: 64px;
		height: 30px;
		padding: 0 4px;
		border-bottom: 1px dashed #b9a988;
		border-radius: 0;
		text-align: right;
		font-size: 16px;
	}

	.unit {
		width: 32px;
		color: var(--muted);
	}
</style>