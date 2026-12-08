<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import AppHeader from '#lib/components/layout/AppHeader.svelte';
	import { RecipeEditor, setRecipeEditor } from '#lib/client/recipe-editor.svelte.ts';
	import { DESKTOP_QUERY } from '#lib/constants/layout.ts';
	import type { RecipeData, VariationData } from '#lib/types/recipe.ts';
	import RecipeDesktopLayout from './layouts/RecipeDesktopLayout.svelte';
	import RecipeMobileLayout from './layouts/RecipeMobileLayout.svelte';

	interface Props {
		draft?: boolean;
		recipe: RecipeData;
		variation: VariationData;
		user: { name: string; image: string | null };
	}

	let { recipe, variation, user, draft = false }: Props = $props();

	const editor = untrack(() => new RecipeEditor(recipe, variation, draft));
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
		<RecipeDesktopLayout {header} />
	{:else}
		<RecipeMobileLayout {header} />
	{/if}
</div>
