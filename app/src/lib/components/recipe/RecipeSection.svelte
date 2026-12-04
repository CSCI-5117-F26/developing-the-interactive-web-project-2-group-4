<script lang="ts">
	import LinedTextarea from '#lib/components/notebook/LinedTextarea.svelte';
	import { getRecipeEditor } from '#lib/client/recipe-editor.svelte.ts';
	import { LIMITS } from '#lib/constants/recipe.ts';
	import IngredientTable from './IngredientTable.svelte';
	import NutritionList from './NutritionList.svelte';
	import type { SectionId } from './sections.ts';
	import StepList from './StepList.svelte';

	interface Props {
		id: SectionId;
		height?: number | 'fill';
		compact?: boolean;
	}

	let { id, height = 'fill', compact = false }: Props = $props();

	const editor = getRecipeEditor();
</script>

<div
	class="section ruled"
	class:fill={height === 'fill'}
	class:notes={id === 'notes'}
	style:--lines={height === 'fill' ? null : height}
>
	{#if id === 'ingredients'}
		<IngredientTable {compact} />
	{:else if id === 'preparation' || id === 'procedure'}
		<StepList kind={id} />
	{:else if id === 'nutrition'}
		<NutritionList columns={compact ? 1 : 2} />
	{:else}
		<LinedTextarea
			label="Notes"
			placeholder={editor.editing ? 'Tips, substitutions, what to try next time…' : 'No notes yet.'}
			value={editor.variation.notes}
			readonly={!editor.editing}
			maxlength={LIMITS.notes}
			oninput={(notes: string) => editor.set('notes', notes)}
		/>
	{/if}
</div>

<style>
	.section {
		height: calc(var(--line) * var(--lines));
		overflow-y: auto;
	}

	.fill {
		flex: 1;
		height: auto;
		min-height: 0;
	}

	.notes {
		overflow: hidden;
	}
</style>