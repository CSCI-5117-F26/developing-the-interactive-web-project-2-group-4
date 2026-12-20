<script lang="ts">
	import { resolve } from '$app/paths';
	import RecipeFeed from '#lib/components/explore/RecipeFeed.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<RecipeFeed
	user={data.user}
	eyebrow="Explore"
	heading="SpoonFeed"
	lede="Recipes posted by the community, most loved first."
	cards={data.cards}
>
	{#snippet empty()}
		<Icon name="compass" size={40} strokeWidth={1.5} />
		<p>No recipes have been posted yet.</p>
		<p class="hint">
			Open one of your recipes and press <strong>Post</strong> to share it with everyone.
		</p>
		<a class="text-action" href={resolve('/(app)/recipes')}>
			Go to my recipes <Icon name="arrowRight" size={18} />
		</a>
	{/snippet}
</RecipeFeed>