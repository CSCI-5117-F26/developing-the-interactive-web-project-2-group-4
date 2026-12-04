<script lang="ts">
	import type { Snippet } from 'svelte';
	import NotebookPage from '#lib/components/notebook/NotebookPage.svelte';
	import Tabs from '#lib/components/ui/Tabs.svelte';
	import BatchSizeControl from '../BatchSizeControl.svelte';
	import RecipeOverview from '../RecipeOverview.svelte';
	import RecipeSection from '../RecipeSection.svelte';
	import SaveIndicator from '../SaveIndicator.svelte';
	import { COOKING_SECTIONS, DETAIL_SECTIONS, type SectionId } from '../sections.ts';

	interface Props {
		header: Snippet;
	}

	let { header }: Props = $props();

	let detail = $state<SectionId>('notes');
	let cooking = $state<SectionId>('ingredients');
</script>

<div class="desk">
	<div class="book">
		<NotebookPage {header}>
			<div class="spread">
				<section class="leaf left" aria-label="About this dish">
					<span class="margin-line" aria-hidden="true"></span>
					<RecipeOverview />
					<Tabs tabs={DETAIL_SECTIONS} bind:value={detail} label="Notes and nutrition">
						{#snippet children(id)}
							<RecipeSection {id} height={6} />
						{/snippet}
					</Tabs>
				</section>

				<section class="leaf right" aria-label="Cooking">
					<div class="toolbar">
						<SaveIndicator />
						<BatchSizeControl />
					</div>
					<Tabs tabs={COOKING_SECTIONS} bind:value={cooking} label="Cooking">
						{#snippet children(id)}
							<RecipeSection {id} height={17} />
						{/snippet}
					</Tabs>
				</section>
			</div>
		</NotebookPage>
	</div>
</div>

<style>
	.desk {
		min-height: 100vh;
		padding: 32px 24px;
	}

	.book {
		max-width: 1280px;
		margin: 0 auto;
	}

	.spread {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.leaf {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 14px;
		min-width: 0;
		padding: 24px 36px 36px 44px;
	}

	.left {
		padding-left: 76px;
		border-right: 1px solid var(--edge);
		box-shadow: inset -16px 0 18px -16px rgb(60 45 20 / 30%);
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
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
</style>