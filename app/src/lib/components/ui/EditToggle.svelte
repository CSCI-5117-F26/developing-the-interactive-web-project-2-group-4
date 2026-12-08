<script lang="ts">
	import Icon from './Icon.svelte';

	interface Props {
		editing: boolean;
		ontoggle: () => void;
		subject: string;
		size?: 'md' | 'sm';
		disabled?: boolean;
	}

	let { editing, ontoggle, subject, size = 'md', disabled = false }: Props = $props();
</script>

{#if editing}
	<button type="button" class="done {size}" {disabled} onclick={ontoggle}>
		<Icon name="check" size={16} strokeWidth={2.4} />
		Done
	</button>
{:else}
	<button
		type="button"
		class="pencil {size}"
		{disabled}
		onclick={ontoggle}
		aria-label="Edit {subject}"
		title="Edit {subject}"
	>
		<Icon name="pencil" />
	</button>
{/if}

<style>
	button {
		display: flex;
		flex: none;
		align-items: center;
		justify-content: center;
		gap: 6px;
		height: 44px;
		border-radius: 22px;
		font-weight: 600;
	}

	button:disabled {
		opacity: 0.6;
		cursor: default;
	}

	.sm {
		height: 38px;
		border-radius: 19px;
		font-size: 14px;
	}

	.pencil {
		width: 44px;
		border: 1px solid var(--border);
		background: var(--paper-raised);
		color: var(--accent-strong);
		box-shadow: 0 2px 4px rgb(60 45 20 / 10%);
	}

	.pencil.sm {
		width: 38px;
	}

	.done {
		padding: 0 16px;
		border: 0;
		background: var(--accent);
		color: #fff;
		font-size: 15px;
	}
</style>
