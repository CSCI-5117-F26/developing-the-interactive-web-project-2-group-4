<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';

	interface Props {
		size?: 'md' | 'lg';
		action?: string;
		placeholder?: string;
	}

	let { size = 'md', action = '/search', placeholder }: Props = $props();
</script>

<form role="search" method="GET" {action} class={['search', size]}>
	<label>
		<Icon name="search" size={size === 'lg' ? 20 : 18} />
		<span class="visually-hidden">Search recipes</span>
		<input
			type="search"
			name="q"
			placeholder={placeholder ?? (size === 'lg' ? 'Search recipes' : 'Search')}
			autocomplete="off"
		/>
	</label>
	<button type="submit" aria-label={size === 'lg' ? undefined : 'Search'}>
		{#if size === 'lg'}
			Search
		{:else}
			<Icon name="arrowRight" size={16} strokeWidth={2.2} />
		{/if}
	</button>
</form>

<style>
	.search {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--paper-raised);
		color: var(--muted);
	}

	.search:focus-within {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.md {
		flex: 1;
		max-width: 520px;
		height: 44px;
		margin-inline: auto;
		padding: 0 4px 0 16px;
	}

	.lg {
		max-width: 740px;
		height: 60px;
		padding: 0 6px 0 22px;
	}

	label {
		display: flex;
		flex: 1;
		align-items: center;
		gap: 10px;
		min-width: 0;
	}

	.lg label {
		gap: 14px;
	}

	input {
		flex: 1;
		min-width: 0;
		border: 0;
		outline: none;
		background: transparent;
		color: var(--ink);
		font-size: 15px;
	}

	.lg input {
		font-size: 17px;
	}

	button {
		display: grid;
		flex: none;
		place-items: center;
		border: 0;
		border-radius: 999px;
		background: var(--accent-strong);
		color: white;
		font-weight: 600;
	}

	button:hover {
		background: var(--accent);
	}

	.md button {
		width: 36px;
		height: 36px;
		padding: 0;
	}

	.lg button {
		height: 48px;
		padding: 0 24px;
		font-size: 16px;
	}

	@media (max-width: 899px) {
		.md {
			height: 40px;
			padding-left: 12px;
		}

		.md button {
			width: 32px;
			height: 32px;
		}
	}

	@media (max-width: 699px) {
		.lg {
			height: 52px;
			padding-left: 16px;
		}

		.lg label {
			gap: 10px;
		}

		input,
		.lg input {
			font-size: 16px;
		}

		.lg button {
			height: 40px;
			padding: 0 16px;
		}
	}
</style>