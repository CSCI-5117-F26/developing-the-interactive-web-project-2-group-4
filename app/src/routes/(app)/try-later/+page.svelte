<script lang="ts">
	import SavedRecipeList from '#lib/components/saved/SavedRecipeList.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<SavedRecipeList
	list="tryLater"
	user={data.user}
	cards={data.recipes}
	eyebrow="Try later"
	heading="Fry Later"
	icon="clock"
/>