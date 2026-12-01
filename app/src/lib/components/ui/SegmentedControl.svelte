<script lang="ts" generics="Value extends string | number">
	interface Option {
		value: Value;
		label: string;
	}

	interface Props {
		options: readonly Option[];
		value: Value;
		label: string;
		size?: 'md' | 'sm';
	}

	let { options, value = $bindable(), label, size = 'md' }: Props = $props();
</script>

<div class="segmented {size}" role="group" aria-label={label}>
	{#each options as option (option.value)}
		<button
			type="button"
			aria-pressed={value === option.value}
			onclick={() => (value = option.value)}
		>
			{option.label}
		</button>
	{/each}
</div>

<style>
	.segmented {
		display: flex;
		flex: none;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: 8px;
	}

	button {
		min-width: 48px;
		height: 36px;
		border: 0;
		background: var(--paper-raised);
		font-size: 14px;
		font-weight: 600;
	}

	.sm button {
		min-width: 38px;
		height: 30px;
		font-size: 13px;
	}

	button[aria-pressed='true'] {
		background: var(--accent);
		color: #fff;
	}
</style>