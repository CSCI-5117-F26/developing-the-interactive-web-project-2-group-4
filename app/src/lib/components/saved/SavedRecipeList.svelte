<script lang="ts">
	import { resolve } from '$app/paths';
	import { getSavedRecipes } from '#lib/client/saved-recipes.svelte.ts';
	import ImportButton from '#lib/components/explore/ImportButton.svelte';
	import RecipeFeed from '#lib/components/explore/RecipeFeed.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { IconName } from '#lib/components/ui/icons.ts';
	import type { ExploreCard } from '#lib/types/explore.ts';
	import type { SavedList } from '#lib/types/saved.ts';

	interface Props {
		list: SavedList;
		user: { name: string; image: string | null };
		cards: ExploreCard[];
		eyebrow: string;
		heading: string;
		lede?: string;
		icon: IconName;
		emptyText?: string;
	}

	let { list, user, cards, eyebrow, heading, lede, icon, emptyText }: Props = $props();

	const saved = getSavedRecipes();
	const entries = $derived(cards.filter((card) => saved.has(list, card.id)));
</script>

{#snippet importToForklore(card: ExploreCard)}
	{#if !card.own}
		<ImportButton variationId={card.id} title={card.title} size="sm" />
	{/if}
{/snippet}

<RecipeFeed
	{user}
	{eyebrow}
	{heading}
	{lede}
	cards={entries}
	collections={[list]}
	showLike={false}
	cardActions={importToForklore}
>
	{#snippet empty()}
		<Icon name={icon} size={40} strokeWidth={1.5} />
		{#if emptyText}<p>{emptyText}</p>{/if}
		<p class="hint">Find something you like on SpoonFeed.</p>
		<a class="text-action" href={resolve('/(app)/explore')}>
			Go to Explore <Icon name="arrowRight" size={18} />
		</a>
	{/snippet}
</RecipeFeed>