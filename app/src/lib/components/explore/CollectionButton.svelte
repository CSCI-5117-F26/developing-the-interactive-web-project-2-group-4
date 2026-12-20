<script lang="ts" module>
	import type { IconName } from '#lib/components/ui/icons.ts';

	export type Collection = 'favorites' | 'tryLater';

	const COLLECTIONS: Record<Collection, { label: string; list: string; icon: IconName }> = {
		favorites: { label: 'Favorite', list: 'Favorites', icon: 'star' },
		tryLater: { label: 'Try later', list: 'Try Later', icon: 'clock' }
	};
</script>

<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';

	/*
	 * Add / remove a recipe from the viewer's Favorites or Try Later list.
	 *
	 * UI only for now. To connect it to the database, pass:
	 *   active   — whether the recipe is already in the list (from the page's load data)
	 *   onchange — a function that saves the change, e.g.
	 *              (added) => setFavorite(variationId, added)
	 * While onchange is missing, the button toggles on screen but nothing is saved.
	 */
	interface Props {
		collection: Collection;
		/** Recipe title, used in the accessible name of the icon-only variant. */
		title: string;
		active?: boolean;
		/** 'icon' on the Explore cards, 'label' on the recipe detail page. */
		variant?: 'icon' | 'label';
		size?: 'md' | 'sm';
		/** Filled when on, outlined when off; the look used on Explore cards. */
		solid?: boolean;
		onchange?: (added: boolean) => Promise<void>;
	}

	let {
		collection,
		title,
		active: initialActive = false,
		variant = 'label',
		size = 'md',
		solid = false,
		onchange
	}: Props = $props();

	const config = $derived(COLLECTIONS[collection]);
	let active = $derived(initialActive);
	let pending = $state(false);
	let problem = $state('');

	async function toggle() {
		if (pending) return;
		const next = !active;
		active = next;
		if (!onchange) return;

		pending = true;
		problem = '';
		try {
			await onchange(next);
		} catch (error) {
			active = !next;
			problem = error instanceof Error ? error.message : `Could not update ${config.list}.`;
		} finally {
			pending = false;
		}
	}
</script>

<div class="collection {size} {variant}" class:solid>
	<button
		type="button"
		class:active
		aria-pressed={active}
		aria-busy={pending}
		aria-label={variant === 'icon' ? `${config.label}: ${title}` : undefined}
		title={active ? `Remove from ${config.list}` : `Add to ${config.list}`}
		onclick={toggle}
	>
		<Icon name={config.icon} size={size === 'sm' ? 18 : 20} />
		{#if variant === 'label'}{config.label}{/if}
	</button>
	{#if problem}
		<p class="error" role="alert">{problem}</p>
	{/if}
</div>

<style>
	.collection {
		position: relative;
		flex: none;
	}

	button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		height: 44px;
		min-width: 44px;
		padding: 0 14px;
		border: 1px solid var(--border);
		border-radius: 22px;
		background: var(--paper-raised);
		color: var(--ink-soft);
		font-weight: 600;
		box-shadow: 0 2px 4px rgb(60 45 20 / 10%);
		transition:
			background-color 150ms ease,
			transform 150ms ease;
	}

	.icon button {
		padding: 0;
	}

	.sm button {
		height: 38px;
		min-width: 38px;
		font-size: 14px;
	}

	.sm.label button {
		padding: 0 12px;
	}

	button:hover {
		background: var(--accent-soft);
		color: var(--accent-strong);
	}

	button:active {
		transform: scale(0.95);
	}

	.active {
		border-color: var(--accent-border);
		background: var(--sticky-note);
		color: var(--accent-strong);
	}

	/* A light tint, not a solid fill, so the clock's hands stay visible. */
	.active :global(svg) {
		fill: color-mix(in srgb, currentColor 22%, transparent);
	}

	/* Solid look used on the Explore cards: filled when on, outlined when off. */
	.solid button {
		border-color: var(--border);
		background: #fff;
		color: var(--accent-strong);
		box-shadow: 0 2px 6px rgb(60 45 20 / 12%);
	}

	.solid button:hover {
		background: var(--accent-soft);
	}

	.solid .active,
	.solid .active:hover {
		border-color: var(--accent-strong);
		background: var(--accent-strong);
		color: #fff;
	}

	.solid .active :global(svg) {
		fill: none;
	}

	.error {
		position: absolute;
		top: calc(100% + 4px);
		left: 0;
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
		.md button {
			height: 38px;
			min-width: 38px;
			font-size: 14px;
		}

		.md.label button {
			padding: 0 12px;
		}
	}
</style>
