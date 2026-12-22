<script lang="ts">
	import type { Snippet } from 'svelte';
	import NotebookPage from '#lib/components/notebook/NotebookPage.svelte';
	import { getRecipeEditor } from '#lib/client/recipe-editor.svelte.ts';
	import Tabs from '#lib/components/ui/Tabs.svelte';
	import BatchSizeControl from '../BatchSizeControl.svelte';
	import RecipeOverview from '../RecipeOverview.svelte';
	import RecipeSection from '../RecipeSection.svelte';
	import SaveIndicator from '../SaveIndicator.svelte';
	import { COOKING_SECTIONS, DETAIL_SECTIONS, type SectionId } from '../sections.ts';

	interface Props {
		header: Snippet;
		actions?: Snippet;
		toolbar?: Snippet;
	}

	let { header, actions, toolbar }: Props = $props();

	const editor = getRecipeEditor();

	let detail = $state<SectionId>('notes');
	let cooking = $state<SectionId>('ingredients');
</script>

<div class="desk">
	<div class="book">
		<NotebookPage {header} fill lined={false}>
			<div class="spread">
				<section class="leaf left" aria-label="About this dish">
					<span class="margin-line" aria-hidden="true"></span>
					<RecipeOverview {actions} {toolbar} />
					<div class="pane details">
						<Tabs tabs={DETAIL_SECTIONS} bind:value={detail} label="Notes and nutrition">
							{#snippet children(id)}
								<RecipeSection {id} />
							{/snippet}
						</Tabs>
					</div>
				</section>

				<section class="leaf right" aria-label="Cooking">
					<div class="toolbar">
						{#if !editor.viewOnly}
							<SaveIndicator />
						{/if}
						<BatchSizeControl />
					</div>
					<div class="pane">
						<Tabs tabs={COOKING_SECTIONS} bind:value={cooking} label="Cooking">
							{#snippet children(id)}
								<RecipeSection {id} />
							{/snippet}
						</Tabs>
					</div>
				</section>
			</div>
		</NotebookPage>
	</div>
</div>

<style>
	.desk {
		display: flex;
		height: 100vh;
		height: 100dvh;
		min-height: 600px;
		padding: clamp(8px, 1.5vh, 16px) clamp(10px, 1vw, 16px);
	}

	.book {
		flex: 1;
		min-width: 0;
	}

	.spread {
		display: grid;
		flex: 1;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-template-rows: minmax(0, 1fr);
		min-height: 0;
	}

	.leaf {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 14px;
		min-width: 0;
		min-height: 0;
		padding: clamp(14px, 2.5vh, 24px) 36px clamp(16px, 3vh, 32px) 44px;
	}

	.left {
		padding-left: 76px;
		border-right: 1px solid var(--edge);
		box-shadow: inset -16px 0 18px -16px rgb(60 45 20 / 30%);
		overflow-y: auto;
	}

	.margin-line {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 50px;
		width: 3px;
		border-inline: 1px solid var(--margin-red);
	}

	.toolbar {
		display: flex;
		flex: none;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}

	.pane {
		display: flex;
		flex: 1 1 0;
		flex-direction: column;
		min-height: 0;
	}

	.details {
		min-height: calc(var(--line) * 3 + 56px);
	}
</style>
