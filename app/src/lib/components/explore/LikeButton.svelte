<script lang="ts">
	import { setLike } from '#lib/client/api.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { LikeState } from '#lib/types/explore.ts';

	interface Props {
		variationId: string;
		title: string;
		liked: boolean;
		likes: number;
		/** The viewer posted this recipe: show the count but do not allow liking. */
		own?: boolean;
		size?: 'md' | 'sm';
		/** Filled when liked, outlined when not; the look used on Explore cards. */
		solid?: boolean;
		onchange?: (state: LikeState) => void;
	}

	let {
		variationId,
		title,
		liked: initialLiked,
		likes: initialLikes,
		own = false,
		size = 'md',
		solid = false,
		onchange
	}: Props = $props();

	let liked = $derived(initialLiked);
	let likes = $derived(initialLikes);
	let pending = $state(false);
	let problem = $state('');

	const countLabel = $derived(`${likes} ${likes === 1 ? 'like' : 'likes'}`);

	async function toggle() {
		if (pending || own) return;
		const before = { liked, likes };
		const next = !liked;

		// Optimistic: show the change at once, then settle on the server's count.
		liked = next;
		likes = Math.max(0, likes + (next ? 1 : -1));
		pending = true;
		problem = '';
		try {
			const state = await setLike(variationId, next);
			liked = state.liked;
			likes = state.likes;
			onchange?.(state);
		} catch (error) {
			({ liked, likes } = before);
			problem = error instanceof Error ? error.message : 'Could not save your like.';
		} finally {
			pending = false;
		}
	}
</script>

<div class="like {size}" class:solid>
	{#if own}
		<span class="button own" title="Your recipe · {countLabel}">
			<Icon name="heart" size={size === 'sm' ? 18 : 20} />
			<span aria-hidden="true">{likes}</span>
			<span class="visually-hidden">Your recipe has {countLabel}</span>
		</span>
	{:else}
		<button
			type="button"
			class="button"
			class:liked
			aria-pressed={liked}
			aria-busy={pending}
			aria-label="Like {title}, {countLabel}"
			title={liked ? 'Remove your like' : 'Like this recipe'}
			onclick={toggle}
		>
			<Icon name="heart" size={size === 'sm' ? 18 : 20} />
			<span aria-hidden="true">{likes}</span>
		</button>
	{/if}
	{#if problem}
		<p class="error" role="alert">{problem}</p>
	{/if}
</div>

<style>
	.like {
		position: relative;
		display: flex;
		flex: none;
		flex-direction: column;
		align-items: flex-end;
	}

	.button {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 44px;
		min-width: 44px;
		padding: 0 14px;
		border: 1px solid var(--border);
		border-radius: 22px;
		background: var(--paper-raised);
		color: var(--accent-strong);
		font-weight: 600;
		box-shadow: 0 2px 4px rgb(60 45 20 / 10%);
		transition:
			background-color 150ms ease,
			transform 150ms ease;
	}

	.sm .button {
		height: 38px;
		min-width: 38px;
		padding: 0 12px;
		font-size: 14px;
	}

	button.button:hover {
		background: var(--accent-soft);
	}

	button.button:active {
		transform: scale(0.95);
	}

	.liked {
		border-color: var(--accent-border);
		background: var(--accent-soft);
		color: var(--accent);
	}

	.liked :global(svg) {
		fill: currentColor;
	}

	/* Solid look used on the Explore cards: filled when on, outlined when off. */
	.solid button.button {
		border-color: var(--border);
		background: #fff;
		color: var(--accent-strong);
		box-shadow: 0 2px 6px rgb(60 45 20 / 12%);
	}

	.solid button.button:hover {
		background: var(--accent-soft);
	}

	.solid button.liked,
	.solid button.liked:hover {
		border-color: var(--accent-strong);
		background: var(--accent-strong);
		color: #fff;
	}

	.solid .own {
		background: #fff;
	}

	.own {
		color: var(--muted);
		box-shadow: none;
	}

	.error {
		position: absolute;
		top: calc(100% + 4px);
		right: 0;
		z-index: 2;
		width: max-content;
		max-width: 220px;
		margin: 0;
		padding: 4px 8px;
		border-radius: 6px;
		background: var(--paper-raised);
		color: var(--danger);
		font-size: 13px;
		box-shadow: var(--shadow-card);
	}
	@media (max-width: 899px) {
		.md .button {
			height: 38px;
			min-width: 38px;
			padding: 0 12px;
			font-size: 14px;
		}
	}
</style>
