<script lang="ts">
	import { onDestroy, untrack, type Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import AppHeader from '#lib/components/layout/AppHeader.svelte';
	import { RecipeEditor, setRecipeEditor } from '#lib/client/recipe-editor.svelte.ts';
	import { DESKTOP_QUERY } from '#lib/constants/layout.ts';
	import type { RecipeData, VariationData } from '#lib/types/recipe.ts';
	import RecipeDesktopLayout from './layouts/RecipeDesktopLayout.svelte';
	import RecipeMobileLayout from './layouts/RecipeMobileLayout.svelte';

	interface Props {
		draft?: boolean;
		viewOnly?: boolean;
		/** Extra buttons shown beside the recipe title, e.g. Post or Back. */
		actions?: Snippet;
		/** A row of buttons shown under the title, e.g. Like, Favorite, Try later. */
		toolbar?: Snippet;
		recipe: RecipeData;
		variation: VariationData;
		user: { name: string; image: string | null };
	}

	let {
		recipe,
		variation,
		user,
		draft = false,
		viewOnly = false,
		actions,
		toolbar
	}: Props = $props();

	const editor = untrack(() => new RecipeEditor(recipe, variation, draft, viewOnly));
	setRecipeEditor(editor);

	const desktop = new MediaQuery(DESKTOP_QUERY, false);

	onDestroy(() => void editor.flush());

	function onVisibilityChange() {
		if (document.visibilityState === 'hidden') void editor.flush();
	}
</script>

<svelte:head>
	<title>{editor.recipe.title || (editor.draft ? 'New recipe' : 'Recipe')} · Recipe Tracker</title>
</svelte:head>

<svelte:document onvisibilitychange={onVisibilityChange} />

{#snippet header()}
	<AppHeader {user} />
{/snippet}

<div data-editing={editor.editing}>
	{#if desktop.current}
		<RecipeDesktopLayout {header} {actions} {toolbar} />
	{:else}
		<RecipeMobileLayout {header} {actions} {toolbar} />
	{/if}
</div>
