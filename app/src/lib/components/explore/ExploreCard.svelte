<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { getMichefelinStars } from '#lib/utils/likes.ts';
	import { SAVED_LISTS } from '#lib/constants/saved.ts';
	import type { ExploreCard } from '#lib/types/explore.ts';
	import type { SavedList } from '#lib/types/saved.ts';
	import CollectionButton from './CollectionButton.svelte';
	import LikeButton from './LikeButton.svelte';

	interface Props {
		card: ExploreCard;
		collections?: readonly SavedList[];
		showLike?: boolean;
		/** Extra buttons for the card's footer, placed at its far end. */
		actions?: Snippet;
	}

	let { card, collections = SAVED_LISTS, showLike = true, actions }: Props = $props();
	let likes = $derived(card.likes);
	const michefelinStars = $derived(getMichefelinStars(likes));

	const tags = $derived(
		[card.cuisine, card.course, card.durationMinutes ? `${card.durationMinutes} min` : ''].filter(
			(tag) => tag && tag.trim()
		)
	);
</script>

<article class="card">
	<div class="photo">
		{#if card.image}
			<img src={card.image} alt="" loading="lazy" decoding="async" />
		{:else}
			<Icon name="pot" size={44} strokeWidth={1.5} />
		{/if}
	</div>

	<div class="body">
		<!-- <h2>
			<a href={resolve('/(app)/explore/[variationId]', { variationId: card.id })}>{card.title}</a>
		</h2> -->
		<div class="title-row">
			<h2>
				<a href={resolve('/(app)/explore/[variationId]', { variationId: card.id })}>{card.title}</a>
			</h2>
			{#if michefelinStars > 0}
				<div class="michefelin-stars" role="img" aria-label="{michefelinStars} Michefellin {michefelinStars === 1 ? 'Star':'Stars'}"
					title="{michefelinStars} Michefellin {michefelinStars === 1 ? 'Star':'Stars'}">
					{#each Array(michefelinStars) as _}
						<Icon name="michefelinStar" size = {22} strokeWidth={2} />
					{/each}
				</div>
			{/if}
		</div>

		{#if tags.length || card.own}
			<ul class="tags" aria-label="Details">
				{#each tags as tag (tag)}
					<li>{tag}</li>
				{/each}
				{#if card.own}<li class="mine">Your recipe</li>{/if}
			</ul>
		{/if}

		<footer>
			{#if showLike}
				<LikeButton
					variationId={card.id}
					title={card.title}
					liked={card.liked}
					likes={card.likes}
					own={card.own}
					size="sm"
					solid
					onchange={(state) => {
						likes = state.likes;
					}}
				/>
			{/if}
			{#if !card.own}
				{#each collections as collection (collection)}
					<CollectionButton
						{collection}
						variationId={card.id}
						title={card.title}
						variant="icon"
						size="sm"
						solid
					/>
				{/each}
			{/if}
			{#if actions}
				<div class="actions">{@render actions()}</div>
			{/if}
		</footer>
	</div>
</article>

<style>
	.card {
		position: relative;
		display: flex;
		flex-direction: column;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: 14px;
		background: var(--paper-raised);
		box-shadow: 0 4px 14px rgb(60 45 20 / 10%);
		transition:
			transform 150ms ease,
			box-shadow 150ms ease;
	}

	.card:hover,
	.card:focus-within {
		transform: translateY(-3px);
		box-shadow: 0 10px 24px rgb(60 45 20 / 16%);
	}

	.photo {
		display: grid;
		place-items: center;
		aspect-ratio: 4 / 3;
		background: #f3ebe0;
		color: var(--muted);
	}

	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.body {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 12px;
		padding: 18px 20px 20px;
	}

	h2 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 21px;
		font-weight: 700;
		line-height: 1.2;
		overflow-wrap: anywhere;
	}

	h2 a {
		color: var(--ink);
		text-decoration: none;
	}

	h2 a::after {
		position: absolute;
		inset: 0;
		content: '';
	}

	h2 a:focus-visible {
		outline: none;
	}

	.card:has(h2 a:focus-visible) {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}

	.card:hover h2 a {
		color: var(--accent-strong);
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.tags li {
		padding: 3px 11px;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent-strong);
		font-size: 13px;
		font-weight: 500;
	}

	.tags .mine {
		background: var(--sticky-note);
		color: var(--fold-ink);
		font-weight: 600;
	}

	footer {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		gap: 10px;
		margin-top: auto;
		padding-top: 4px;
	}

	.actions {
		display: flex;
		gap: 10px;
		margin-left: auto;
	}

	.title-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 8px;
	}

	.title-row h2 {
		min-width: 0;
	}

	.michefelin-stars {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 3px;
		flex-shrink: 0;
		margin-top: 4px;
		color: #D3072B;
	}
</style>
