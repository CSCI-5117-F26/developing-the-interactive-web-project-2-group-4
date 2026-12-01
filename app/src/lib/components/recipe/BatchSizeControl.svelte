<script lang="ts">
	import SegmentedControl from '#lib/components/ui/SegmentedControl.svelte';
	import { getRecipeEditor } from '#lib/client/recipe-editor.svelte.ts';
	import { SCALES } from '#lib/constants/recipe.ts';

	interface Props {
		size?: 'md' | 'sm';
	}

	let { size = 'md' }: Props = $props();

	const editor = getRecipeEditor();
	const options = SCALES.map((scale) => ({ value: scale, label: `${scale}x` }));
</script>

<SegmentedControl {options} bind:value={editor.scale} label="Batch size" {size} />