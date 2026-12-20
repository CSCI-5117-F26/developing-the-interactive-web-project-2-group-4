<script lang="ts">
	import { resolve } from '$app/paths';
	import ExploreCard from '#lib/components/explore/ExploreCard.svelte';
	import AppHeader from '#lib/components/layout/AppHeader.svelte';
	import NotebookPage from '#lib/components/notebook/NotebookPage.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Explore · Recipe Tracker</title>
</svelte:head>

{#snippet header()}
	<AppHeader user={data.user} />
{/snippet}

<div class="desk">
	<NotebookPage {header} fill lined={false}>
		<main>
			<hgroup>
				<p class="eyebrow">Explore</p>
				<h1>SpoonFeed</h1>
				<p class="lede">Recipes posted by the community, most loved first.</p>
			</hgroup>

			{#if data.cards.length}
				<ul class="grid">
					{#each data.cards as card (card.id)}
						<li><ExploreCard {card} /></li>
					{/each}
				</ul>
			{:else}
				<div class="empty">
					<Icon name="compass" size={40} strokeWidth={1.5} />
					<p>No recipes have been posted yet.</p>
					<p class="hint">
						Open one of your recipes and press <strong>Post</strong> to share it with everyone.
					</p>
					<a class="text-action" href={resolve('/(app)/recipes')}>
						Go to my recipes <Icon name="arrowRight" size={18} />
					</a>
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

	hgroup {
		margin-bottom: clamp(24px, 4vw, 40px);
	}

	.eyebrow {
		margin: 0;
		color: var(--ink-soft);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	h1 {
		margin: 2px 0 6px;
		font-family: var(--font-display);
		font-size: clamp(2rem, 4vw, 3rem);
		font-weight: 600;
	}

	.lede {
		margin: 0;
		color: var(--muted);
		font-size: clamp(1rem, 2vw, 1.125rem);
	}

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

	.empty p {
		margin: 0;
		font-size: 1.125rem;
	}

	.empty .hint {
		margin-bottom: 14px;
		font-size: 0.95rem;
	}

	.empty .text-action {
		color: var(--accent-strong);
	}
</style>
