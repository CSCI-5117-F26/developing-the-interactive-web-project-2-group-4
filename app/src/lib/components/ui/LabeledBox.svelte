<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from './Icon.svelte';
	import type { IconName } from './icons.ts';

	interface Props {
		label: string;
		icon?: IconName;
		size?: 'md' | 'sm';
		children: Snippet;
	}

	let { label, icon, size = 'md', children }: Props = $props();
</script>

<label class="box {size}">
	<span class="caption">{label}</span>
	<span class="value">
		{#if icon}<Icon name={icon} size={15} />{/if}
		{@render children()}
	</span>
</label>

<style>
	.box {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
		padding: 7px 12px;
		border: 1px solid var(--accent-border);
		border-radius: 8px;
		background: var(--accent-soft);
	}

	.sm {
		gap: 1px;
		padding: 5px 8px;
	}

	.caption {
		color: var(--accent-strong);
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.sm .caption {
		font-size: 10px;
	}

	.value {
		display: flex;
		align-items: center;
		gap: 6px;
		min-width: 0;
		color: var(--accent-strong);
		font-size: 15px;
		font-weight: 600;
	}

	.sm .value {
		font-size: 14px;
	}

	.value :global(.field) {
		flex: 1;
		width: 100%;
		color: var(--ink);
		font-weight: 600;
	}
</style>