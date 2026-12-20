<script lang="ts">
	import { setPosted } from '#lib/client/api.ts';
	import Icon from '#lib/components/ui/Icon.svelte';

	interface Props {
		variationId: string;
		posted: boolean;
		size?: 'md' | 'sm';
	}

	let { variationId, posted: initialPosted, size = 'md' }: Props = $props();

	let posted = $derived(initialPosted);
	let pending = $state(false);
	let problem = $state('');
	let announcement = $state('');

	async function toggle() {
		if (pending) return;
		const next = !posted;
		pending = true;
		problem = '';
		try {
			({ posted } = await setPosted(variationId, next));
			announcement = posted
				? 'Posted. Other cooks can now find this recipe on Explore.'
				: 'Taken off Explore.';
		} catch (error) {
			problem = error instanceof Error ? error.message : 'Could not update the post.';
		} finally {
			pending = false;
		}
	}
</script>

<div class="post {size}">
	<button
		type="button"
		class:posted
		disabled={pending}
		title={posted
			? 'Take this recipe off the Explore page'
			: 'Share this recipe on the Explore page'}
		onclick={toggle}
	>
		<Icon name={posted ? 'check' : 'compass'} size={size === 'sm' ? 16 : 18} strokeWidth={2.2} />
		{#if pending}
			{posted ? 'Unposting…' : 'Posting…'}
		{:else}
			{posted ? 'Unpost' : 'Post'}
		{/if}
	</button>
	<span class="visually-hidden" role="status">{announcement}</span>
	{#if problem}
		<p class="error" role="alert">{problem}</p>
	{/if}
</div>

<style>
	.post {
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
		box-shadow: 0 2px 4px rgb(60 45 20 / 10%);
	}

	.sm button {
		height: 38px;
		padding: 0 12px;
		font-size: 14px;
	}

	button:hover:not(:disabled) {
		background: var(--accent-strong);
	}

	.posted {
		border: 1px solid var(--border);
		background: var(--paper-raised);
		color: var(--success);
	}

	.posted:hover:not(:disabled) {
		background: var(--accent-soft);
		color: var(--accent-strong);
	}

	button:disabled {
		opacity: 0.6;
		cursor: default;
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
		.md button {
			height: 38px;
			padding: 0 12px;
			font-size: 14px;
		}
	}
</style>
