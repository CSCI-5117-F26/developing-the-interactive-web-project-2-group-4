<script lang="ts" generics="Id extends string">
	import type { Snippet } from 'svelte';

	interface Tab {
		id: Id;
		label: string;
	}

	interface Props {
		tabs: readonly Tab[];
		value: Id;
		label: string;
		children: Snippet<[Id]>;
	}

	let { tabs, value = $bindable(), label, children }: Props = $props();

	const uid = $props.id();
	let list: HTMLDivElement;

	function onKeydown(event: KeyboardEvent) {
		const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
		if (!step) return;
		event.preventDefault();
		const index = tabs.findIndex((tab) => tab.id === value);
		value = tabs[(index + step + tabs.length) % tabs.length].id;
		list.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
	}
</script>

<div class="tabs" role="tablist" aria-label={label} bind:this={list}>
	{#each tabs as tab (tab.id)}
		<button
			type="button"
			role="tab"
			id="{uid}-{tab.id}"
			aria-selected={value === tab.id}
			aria-controls="{uid}-panel"
			tabindex={value === tab.id ? 0 : -1}
			onclick={() => (value = tab.id)}
			onkeydown={onKeydown}
		>
			{tab.label}
		</button>
	{/each}
</div>

<div class="panel" role="tabpanel" id="{uid}-panel" aria-labelledby="{uid}-{value}">
	{@render children(value)}
</div>

<style>
	.tabs {
		display: flex;
		flex: none;
		gap: 26px;
		border-bottom: 1px solid var(--edge);
		background: var(--paper);
	}

	button {
		margin-bottom: -1px;
		padding: 10px 0;
		border: 0;
		border-bottom: 2px solid transparent;
		background: transparent;
		color: var(--muted);
		font-size: 15px;
		font-weight: 500;
	}

	button[aria-selected='true'] {
		border-bottom-color: var(--accent);
		color: var(--accent);
		font-weight: 600;
	}

	/* Grows to fill a flex-column parent, so a section inside can fill it too. */
	.panel {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-height: 0;
		margin-top: 14px;
	}
</style>