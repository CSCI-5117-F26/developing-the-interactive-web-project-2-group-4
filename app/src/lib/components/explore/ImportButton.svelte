<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { copyExploreRecipe } from '#lib/client/api.ts';
	import { toasts } from '#lib/client/toast.svelte.ts';
	import Icon from '#lib/components/ui/Icon.svelte';

	interface Props {
		variationId: string;
		title: string;
		size?: 'md' | 'sm';
		solid?: boolean;
	}

	let { variationId, title, size = 'md', solid = false }: Props = $props();

	let pending = $state(false);
	let problem = $state('');

	async function copy() {
		if (pending) return;
		pending = true;
		problem = '';
		try {
			const { id } = await copyExploreRecipe(variationId);
			toasts.show('copied');
			await goto(
				resolve('/(app)/recipes/[recipeId]/[variation=variation]', { recipeId: id, variation: 1 })
			);
		} catch (error) {
			problem = error instanceof Error ? error.message : 'Could not import this recipe.';
		} finally {
			pending = false;
		}
	}
</script>

<div class="mine {size}" class:solid>
	<button
		type="button"
		disabled={pending}
		aria-busy={pending}
		aria-label="Import to Forklore: {title}"
		title="Copy this recipe into Forklore so you can edit it"
		onclick={copy}
	>
		<Icon name="copy" size={size === 'sm' ? 16 : 18} strokeWidth={2} />
		{pending ? 'Importing…' : 'Import to Forklore'}
	</button>
	{#if problem}
		<p class="error" role="alert">{problem}</p>
	{/if}
</div>

<style>
	.mine {
		position: relative;
		flex: none;
	}

	button {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 44px;
		padding: 0 16px;
		border: 0;
		border-radius: 22px;
		background: var(--accent);
		color: #fff;
		font-size: 15px;
		font-weight: 600;
		white-space: nowrap;
		box-shadow: 0 2px 4px rgb(60 45 20 / 10%);
		transition: background-color 150ms ease;
	}

	.sm button {
		height: 38px;
		padding: 0 12px;
		font-size: 14px;
	}

	button:hover:not(:disabled) {
		background: var(--accent-strong);
	}

	button:disabled {
		opacity: 0.7;
		cursor: progress;
	}

	.error {
		position: absolute;
		bottom: calc(100% + 6px);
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
</style>