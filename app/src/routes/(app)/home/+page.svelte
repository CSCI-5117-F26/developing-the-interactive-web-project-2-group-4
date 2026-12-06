<script lang="ts">
	import HomeDashboard from '#lib/components/home/HomeDashboard.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Yes, Chef!</title>
</svelte:head>

<HomeDashboard user={data.user} />