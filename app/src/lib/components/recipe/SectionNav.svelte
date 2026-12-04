<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import { SECTIONS, type SectionId } from './sections.ts';

	interface Props {
		value: SectionId;
	}

	let { value = $bindable() }: Props = $props();
</script>

<nav aria-label="Recipe sections">
	{#each SECTIONS as section (section.id)}
		<button
			type="button"
			aria-current={value === section.id ? 'page' : undefined}
			onclick={() => (value = section.id)}
		>
			<Icon name={section.icon} size={22} strokeWidth={1.8} />
			<span>{section.navLabel}</span>
		</button>
	{/each}
</nav>

<style>
	nav {
		position: relative;
		z-index: 2;
		display: grid;
		flex: none;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		padding: 6px 4px calc(10px + env(safe-area-inset-bottom));
		border-top: 1px solid var(--edge);
		border-radius: 0 0 12px 12px;
		background: #f5eedf;
	}

	button {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 3px;
		min-height: 48px;
		border: 0;
		border-radius: 10px;
		background: transparent;
		color: var(--muted);
	}

	button[aria-current='page'] {
		background: var(--accent-soft);
		color: var(--accent-strong);
	}

	span {
		font-size: 11px;
		font-weight: 600;
	}
</style>