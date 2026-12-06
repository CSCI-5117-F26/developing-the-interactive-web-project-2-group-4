<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
</script>

<form role="search" method="GET" action="/search">
	<label>
		<Icon name="search" size={18} />
		<span class="visually-hidden">Search recipes</span>
		<input
			type="search"
			name="q"
			placeholder="Search recipes, ingredients or notes"
			autocomplete="off"
		/>
	</label>
	<button type="submit">Search</button>
</form>

<style>
	form {
		display: flex;
		align-items: center;
		gap: 8px;
		max-width: 740px;
		height: 60px;
		padding: 6px 6px 6px 22px;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--paper-raised);
	}

	form:focus-within {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	label {
		display: flex;
		flex: 1;
		align-items: center;
		gap: 14px;
		min-width: 0;
		color: var(--muted);
	}

	input {
		flex: 1;
		min-width: 0;
		border: 0;
		outline: none;
		background: transparent;
		color: var(--ink);
		font-size: 17px;
	}

	button {
		height: 100%;
		padding: 0 20px;
		border: 0;
		border-radius: 8px;
		background: var(--accent-strong);
		color: white;
		font-weight: 600;
	}

	button:hover {
		background: var(--accent);
	}

	@media (max-width: 699px) {
		form {
			height: 52px;
			padding-left: 16px;
		}

		label {
			gap: 10px;
		}

		input {
			font-size: 16px; 
		}

		button {
			padding: 0 14px;
		}
	}
</style>
