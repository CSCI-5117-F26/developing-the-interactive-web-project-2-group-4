<script lang="ts">
	import KitchenWorkspace from '#lib/components/recipe/KitchenWorkspace.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

{#key data.variation.id}
	<KitchenWorkspace recipe={data.recipe} variation={data.variation} user={data.user} />
{/key}
