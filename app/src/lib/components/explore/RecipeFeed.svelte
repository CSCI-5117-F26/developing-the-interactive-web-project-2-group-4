<script lang="ts">
	import type { Snippet } from 'svelte';
	import AppHeader from '#lib/components/layout/AppHeader.svelte';
	import PageHeading from '#lib/components/layout/PageHeading.svelte';
	import NotebookPage from '#lib/components/notebook/NotebookPage.svelte';
	import { SAVED_LISTS } from '#lib/constants/saved.ts';
	import type { ExploreCard as Card } from '#lib/types/explore.ts';
	import type { SavedList } from '#lib/types/saved.ts';
	import RecipeCardGrid from './RecipeCardGrid.svelte';

	interface Props {
		user: { name: string; image: string | null };
		eyebrow: string;
		heading: string;
		lede?: string;
		cards: Card[];
		collections?: readonly SavedList[];
		showLike?: boolean;
		intro?: Snippet;
		cardActions?: Snippet<[Card]>;
		empty: Snippet;
	}

	let {
		user,
		eyebrow,
		heading,
		lede,
		cards,
		collections = SAVED_LISTS,
		showLike = true,
		intro,
		cardActions,
		empty
	}: Props = $props();
</script>

<svelte:head>
	<title>{heading} · Yes, Chef!</title>
</svelte:head>

{#snippet header()}
	<AppHeader {user} />
{/snippet}

<div class="desk">
	<NotebookPage {header} fill lined={false}>
		<main>
			<PageHeading {eyebrow} {heading} {lede} />

			{@render intro?.()}

			{#if cards.length}
				<RecipeCardGrid {cards} {collections} {showLike} {cardActions} />
			{:else}
				<div class="empty">
					{@render empty()}
				</div>
			{/if}
		</main>
	</NotebookPage>
</div>

<style>
	.desk {
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
		padding: 10px 16px 16px 10px;
	}

	.desk > :global(.page) {
		flex: 1;
		height: auto;
	}

	main {
		position: relative;
		display: flex;
		flex: 1;
		flex-direction: column;
		padding: clamp(18px, 4vw, 42px) clamp(16px, 5vw, 64px) 40px clamp(38px, 7vw, 94px);
	}

	main::before {
		position: absolute;
		inset-block: 0;
		left: clamp(22px, 5vw, 68px);
		width: 3px;
		border-inline: 1px solid var(--margin-red);
		content: '';
		pointer-events: none;
	}

	.empty {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 40px 16px;
		color: var(--muted);
		text-align: center;
	}

	.empty :global(p) {
		margin: 0;
		font-size: 1.125rem;
	}

	.empty :global(.hint) {
		margin-bottom: 14px;
		font-size: 0.95rem;
	}

	.empty :global(.text-action) {
		color: var(--accent-strong);
	}
</style>