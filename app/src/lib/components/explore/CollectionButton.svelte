<script lang="ts" module>
	import type { IconName } from '#lib/components/ui/icons.ts';
	import type { SavedList } from '#lib/types/saved.ts';

	const COLLECTIONS: Record<SavedList, { label: string; list: string; icon: IconName }> = {
		favorites: { label: 'Favorite', list: 'Favorites', icon: 'star' },
		tryLater: { label: 'Try later', list: 'Try Later', icon: 'clock' }
	};
</script>

<script lang="ts">
	import { getSavedRecipes } from '#lib/client/saved-recipes.svelte.ts';
	import Icon from '#lib/components/ui/Icon.svelte';

	interface Props {
		collection: SavedList;
		variationId: string;
		title: string;
		variant?: 'icon' | 'label';
		size?: 'md' | 'sm';
		solid?: boolean;
	}

	let { collection, variationId, title, variant = 'label', size = 'md', solid = false }: Props =
		$props();

	const saved = getSavedRecipes();
	const config = $derived(COLLECTIONS[collection]);
	const active = $derived(saved.has(collection, variationId));
	const pending = $derived(saved.isPending(collection, variationId));
	const problem = $derived(saved.errorFor(collection, variationId));
</script>

<div class="collection {size} {variant}" class:solid>
	<button
		type="button"
		class:active
		aria-pressed={active}
		aria-busy={pending}
		aria-label={variant === 'icon' ? `${config.label}: ${title}` : undefined}
		title={active ? `Remove from ${config.list}` : `Add to ${config.list}`}
		onclick={() => saved.toggle(collection, variationId)}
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

	.active :global(svg) {
		fill: color-mix(in srgb, currentColor 22%, transparent);
	}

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
		bottom: calc(100% + 6px);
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

	@media (prefers-reduced-motion: reduce) {
		button {
			transition: none;
		}
	}
</style>