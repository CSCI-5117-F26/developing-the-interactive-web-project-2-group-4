<script lang="ts">
	import type { Snippet } from 'svelte';
	import { SAVED_LISTS } from '#lib/constants/saved.ts';
	import type { ExploreCard as Card } from '#lib/types/explore.ts';
	import type { SavedList } from '#lib/types/saved.ts';
	import ExploreCard from './ExploreCard.svelte';

	interface Props {
		cards: Card[];
		collections?: readonly SavedList[];
		showLike?: boolean;
		label?: string;
		/** Extra footer buttons for each card. */
		cardActions?: Snippet<[Card]>;
	}

	let { cards, collections = SAVED_LISTS, showLike = true, label, cardActions }: Props = $props();
</script>

<ul class="grid" aria-label={label}>
	{#each cards as card (card.id)}
		{#snippet actions()}
			{@render cardActions?.(card)}
		{/snippet}
		<li>
			<ExploreCard {card} {collections} {showLike} actions={cardActions ? actions : undefined} />
		</li>
	{/each}
</ul>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 290px), 1fr));
		gap: clamp(20px, 2.5vw, 32px);
		margin: 0;
		padding: 4px 0 0;
		list-style: none;
	}

	li {
		display: flex;
	}

	li > :global(.card) {
		flex: 1;
	}
</style>
