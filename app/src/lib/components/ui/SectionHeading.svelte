<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from './Icon.svelte';
	import type { IconName } from './icons.ts';

	interface Props {
		id: string;
		icon: IconName;
		title: string;
		caption?: string;
		count?: number;
		countNoun?: string;
		actions?: Snippet;
	}

	let { id, icon, title, caption, count, countNoun = 'result', actions }: Props = $props();
</script>

<div class="section-heading">
	<span class="icon" aria-hidden="true"><Icon name={icon} size={18} /></span>
	<div class="text">
		<h2 {id}>
			{title}
			{#if count !== undefined}
				<span class="count">
					{count}<span class="visually-hidden"> {count === 1 ? countNoun : `${countNoun}s`}</span>
				</span>
			{/if}
		</h2>
		{#if caption}<p>{caption}</p>{/if}
	</div>
	{#if actions}
		<div class="actions">{@render actions()}</div>
	{/if}
</div>

<style>
	.section-heading {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
		margin-bottom: 16px;
		padding-bottom: 12px;
		border-bottom: 1px solid var(--border);
	}

	.icon {
		display: grid;
		flex: none;
		place-items: center;
		width: 38px;
		height: 38px;
		border-radius: 50%;
		background: var(--accent-soft);
		color: var(--accent-strong);
	}

	.text {
		flex: 1;
		min-width: 0;
	}

	h2 {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 0;
		font-family: var(--font-display);
		font-size: 1.5rem;
		font-weight: 600;
		line-height: 1.2;
	}

	.count {
		padding: 2px 10px;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent-strong);
		font-family: var(--font-body);
		font-size: 13px;
		font-weight: 700;
	}

	p {
		margin: 2px 0 0;
		color: var(--muted);
		font-size: 0.95rem;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-left: auto;
	}
</style>