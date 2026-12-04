<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';

	interface Props {
		action?: string;
		placeholder?: string;
	}

	let { action = '/search', placeholder = 'Search recipes…' }: Props = $props();
</script>

<form role="search" method="GET" {action}>
	<label>
		<Icon name="search" size={18} />
		<span class="visually-hidden">Search</span>
		<input type="search" name="q" {placeholder} autocomplete="off" />
	</label>
</form>

<style>
	form {
		display: flex;
		flex: 1;
		justify-content: center;
		min-width: 0;
	}

	label {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		max-width: 520px;
		height: 44px;
		padding: 0 16px;
		border: 1px solid var(--border);
		border-radius: 22px;
		background: var(--paper-raised);
		color: var(--muted);
	}

	label:focus-within {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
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

	@media (max-width: 899px) {
		label {
			height: 40px;
			padding: 0 12px;
		}
	}
</style>