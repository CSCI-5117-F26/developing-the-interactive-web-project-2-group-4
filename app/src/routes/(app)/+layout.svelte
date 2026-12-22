<script lang="ts">
	import { untrack } from 'svelte';
	import { SavedRecipes, setSavedRecipes } from '#lib/client/saved-recipes.svelte.ts';
	import AddButton from '#lib/components/layout/AddButton.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	setSavedRecipes(new SavedRecipes(untrack(() => data.saved)));
</script>

{@render children()}

<AddButton />
