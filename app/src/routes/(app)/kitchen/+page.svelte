<script lang="ts">
	import { tick } from 'svelte';
	import RecipeList from '#lib/components/recipe/RecipeList.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const items = $derived(
		data.recipes.map(({ id, title }) => ({ id, title, href: `/recipes/${id}` }))
	);
	let dialog = $state<HTMLDialogElement>();
	let recipeId = $state('');
	let selectedId = $state('');
	let feedback = $state('');
	let importError = $state('');
	const recipe = $derived(data.recipes.find(({ id }) => id === recipeId));
	const selectedVariation = $derived(recipe?.variations.find(({ id }) => id === selectedId));

	async function openPicker(id: string) {
		recipeId = id;
		selectedId = '';
		importError = '';
		feedback = '';
		await tick();
		dialog?.showModal();
	}

	function importVariation(event: SubmitEvent) {
		event.preventDefault();
		if (!recipe || !selectedVariation) return;

		try {
			sessionStorage.setItem(
				'kitchen-import',
				JSON.stringify({ recipeId: recipe.id, variationId: selectedVariation.id })
			);
		} catch {
			importError = 'Could not save your selection. Please try again.';
			return;
		}
		feedback = `“${selectedVariation.title}” from “${recipe.title}” is ready for the kitchen.`;
		dialog?.close();
	}
</script>

<RecipeList headingText="Kitchen" kind="recipe" user={data.user} {items}>
	{#snippet actions(id, title)}
		<button
			class="action"
			type="button"
			aria-label="Import to kitchen: {title}"
			onclick={() => openPicker(id)}
		>
			Import to kitchen
		</button>
	{/snippet}
	{#snippet footer()}
		<p class="feedback" role="status">{feedback}</p>
	{/snippet}
</RecipeList>

<dialog bind:this={dialog} aria-labelledby="import-heading">
	<form onsubmit={importVariation}>
		<h2 id="import-heading">Import to kitchen</h2>
		{#if recipe?.variations.length}
			<fieldset>
				<legend>Choose a variation of {recipe.title}</legend>
				{#each recipe.variations as variation (variation.id)}
					<label>
						<input type="radio" name="variation" value={variation.id} bind:group={selectedId} />
						<span>{variation.title}</span>
					</label>
				{/each}
			</fieldset>
		{:else}
			<p>This recipe has no variations.</p>
		{/if}
		{#if importError}
			<p class="error" role="alert">{importError}</p>
		{/if}
		<div class="dialog-actions">
			<button class="action" type="button" onclick={() => dialog?.close()}>Cancel</button>
			<button class="primary" type="submit" disabled={!selectedVariation}>Import</button>
		</div>
	</form>
</dialog>

<style>
	.action,
	.primary {
		flex: none;
		min-height: 38px;
		padding: 6px 12px;
		border: 1px solid var(--accent-border);
		border-radius: 20px;
		background: var(--paper-raised);
		color: var(--accent-strong);
		font-size: 0.875rem;
		font-weight: 600;
	}

	.primary {
		border-color: var(--accent-strong);
		background: var(--accent-strong);
		color: white;
	}

	button:disabled {
		opacity: 0.5;
		cursor: default;
	}

	dialog {
		width: min(420px, calc(100% - 32px));
		padding: 24px;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--paper);
		color: var(--ink);
		box-shadow: var(--shadow-card);
		overflow-wrap: anywhere;
	}

	dialog::backdrop {
		background: rgb(42 38 34 / 45%);
	}

	h2 {
		margin: 0 0 16px;
		font-family: var(--font-display);
	}

	fieldset {
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		margin-bottom: 8px;
	}

	label {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 38px;
		padding: 6px 0;
		border-bottom: 1px solid var(--rule);
		cursor: pointer;
	}

	input {
		accent-color: var(--accent-strong);
	}

	.dialog-actions {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
		margin-top: 16px;
	}

	.error {
		color: var(--danger);
	}

	.feedback {
		margin: 0;
	}
</style>
