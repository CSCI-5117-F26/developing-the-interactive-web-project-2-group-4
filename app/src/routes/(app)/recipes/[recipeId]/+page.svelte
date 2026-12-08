<script lang="ts">
	import { goto } from '$app/navigation';
	import { createVariation, deleteVariation, saveVariation } from '#lib/client/api.ts';
	import RecipeList from '#lib/components/recipe/RecipeList.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let adding = $state(false);
	let addError = $state('');

	async function addVariation() {
		if (adding) return;
		adding = true;
		addError = '';
		try {
			const { url } = await createVariation(data.recipeId);
			await goto(url);
		} catch (error) {
			addError = error instanceof Error ? error.message : 'Could not add a variation.';
		} finally {
			adding = false;
		}
	}
</script>

{#key data.recipeId}
	<RecipeList
		headingText={data.title}
		kind="variation"
		user={data.user}
		items={data.variations}
		onrename={(id, name) => saveVariation(id, { name })}
		ondelete={deleteVariation}
	>
		{#snippet footer()}
			<div>
				<button type="button" class="text-action" disabled={adding} onclick={addVariation}>
					{adding ? 'Adding variation…' : 'Add variation'}
					<Icon name="plus" size={18} />
				</button>
				{#if addError}
					<p class="error" role="alert">{addError}</p>
				{/if}
			</div>
		{/snippet}
	</RecipeList>
{/key}

<style>
	.error {
		margin: 6px 0 0;
		color: var(--danger);
	}
</style>
