<script lang="ts">
	import type { Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { fly } from 'svelte/transition';
	import NotebookPage from '#lib/components/notebook/NotebookPage.svelte';
	import { getRecipeEditor } from '#lib/client/recipe-editor.svelte.ts';
	import { REDUCED_MOTION_QUERY } from '#lib/constants/layout.ts';
	import BatchSizeControl from '../BatchSizeControl.svelte';
	import RecipeOverview from '../RecipeOverview.svelte';
	import RecipeSection from '../RecipeSection.svelte';
	import SaveIndicator from '../SaveIndicator.svelte';
	import SectionNav from '../SectionNav.svelte';
	import { SECTIONS, type SectionId } from '../sections.ts';

	interface Props {
		header: Snippet;
		actions?: Snippet;
		toolbar?: Snippet;
	}

	let { header, actions, toolbar }: Props = $props();

	const editor = getRecipeEditor();
	const reducedMotion = new MediaQuery(REDUCED_MOTION_QUERY);

	let section = $state<SectionId>('ingredients');
	const index = $derived(SECTIONS.findIndex((item) => item.id === section));
</script>

<div class="phone">
	<NotebookPage {header}>
		<span class="margin-line" aria-hidden="true"></span>

		<div class="overview">
			<RecipeOverview size="sm" {actions} {toolbar} />
		</div>

		<div class="sheet">
			<div class="sheet-head">
				<h2>{SECTIONS[index].label}</h2>
				<span class="page-number">p. {index + 1} / {SECTIONS.length}</span>
				{#if section === 'ingredients'}
					<BatchSizeControl size="sm" />
				{/if}
			</div>
			{#key section}
				<div class="turn" in:fly={{ x: 28, duration: reducedMotion.current ? 0 : 200 }}>
					<RecipeSection id={section} compact />
				</div>
			{/key}
		</div>

		{#if !editor.viewOnly && (editor.draft || editor.editing || editor.saveStatus !== 'saved')}
			<div class="status"><SaveIndicator /></div>
		{/if}
		<SectionNav bind:value={section} />
	</NotebookPage>
</div>

<style>
	.phone {
		min-height: 100dvh;
		height: auto;
		padding: 10px 16px 16px 10px;
	}

	.margin-line {
		position: absolute;
		top: 80px;
		bottom: 0;
		left: 22px;
		z-index: 1;
		width: 3px;
		border-inline: 1px solid var(--margin-red);
		pointer-events: none;
	}

	.overview {
		flex: none;
		padding: 10px 16px 12px 36px;
	}

	.sheet {
		display: flex;
		flex-direction: column;
		min-height: 180px;
		padding: 4px 14px 0 36px;
		border-top: 1px solid var(--edge);
	}

	.sheet-head {
		display: flex;
		flex: none;
		align-items: baseline;
		gap: 8px;
		min-height: 44px;
		padding-top: 6px;
	}

	h2 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 21px;
		font-weight: 600;
	}

	.page-number {
		flex: 1;
		color: var(--muted);
		font-size: 12px;
	}

	.sheet-head :global(.segmented) {
		align-self: center;
	}

	.turn {
		display: flex;
		/* flex: 1; */
		flex-direction: column;
		min-height: 150px;
	}

	.status {
		display: flex;
		flex: none;
		justify-content: center;
		padding: 4px 0;
		background: var(--paper);
	}
</style>
