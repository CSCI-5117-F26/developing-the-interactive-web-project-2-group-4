<script lang="ts">
	import type { Snippet } from 'svelte';
	import FoldedCorner from './FoldedCorner.svelte';

	interface Props {
		header?: Snippet;
		fill?: boolean;
		lined?: boolean;
		children: Snippet;
	}

	let { header, fill = false, lined = true, children }: Props = $props();
</script>

<div class="page" class:fill class:lined>
	<FoldedCorner />
	{#if header}
		<header>{@render header()}</header>
	{/if}
	{@render children()}
</div>

<style>
	.page {
		--corner: 120px;
		position: relative;
		border-radius: 0 8px 8px 8px;
		background-color: var(--paper);
		box-shadow:
			0 1px 0 var(--border),
			0 18px 40px rgb(60 45 20 / 14%);
	}

	.lined {
		background-image: var(--ruled-lines);
	}

	.fill {
		display: flex;
		flex-direction: column;
		height: 100%;
	}

	header {
		display: flex;
		flex: none;
		align-items: center;
		gap: 24px;
		min-height: 108px;
		padding: 0 32px 0 calc(var(--corner) + 30px);
		border-bottom: 3px double var(--margin-red);
		border-radius: 0 8px 0 0;
		background: var(--paper);
	}

	@media (max-width: 899px) {
		.page {
			--corner: 80px;
			border-radius: 0 12px 12px 12px;
			box-shadow:
				3px 3px 0 #e1d6c0,
				6px 6px 0 #d6c8ad,
				0 10px 24px rgb(60 45 20 / 12%);
		}

		header {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			grid-template-areas: "brand account" "search search";
			align-items: center;
			gap: 10px;
			min-height: 80px;
			padding: 12px 14px 12px calc(var(--corner) + 14px);
			border-radius: 0 12px 0 0;
		}
	}
</style>