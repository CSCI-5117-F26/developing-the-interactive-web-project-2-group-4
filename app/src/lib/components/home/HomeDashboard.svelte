<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import { COOKBOOKS, FEATURED_COOKBOOK } from '#lib/constants/home.ts';
	import AddRecipeMenu from './AddRecipeMenu.svelte';
	import CookbookCard from './CookbookCard.svelte';
	import HomeHeader from './HomeHeader.svelte';
	import HomeSearch from './HomeSearch.svelte';

	interface Props {
		user: { name: string; image: string | null };
	}

	let { user }: Props = $props();
</script>

<div class="home">
	<HomeHeader {user} />

	<main>
		<section>
			<h1>What are we cooking today?</h1>
			<HomeSearch />
		</section>

		<section class="shelf" aria-label="Your cookbooks">
			<CookbookCard cookbook={FEATURED_COOKBOOK} featured>
				{#snippet actions()}
					<a class="text-action" href={FEATURED_COOKBOOK.href}>
						Open recipes <Icon name="arrowRight" size={18} />
					</a>
					<AddRecipeMenu />
				{/snippet}
			</CookbookCard>

			{#each COOKBOOKS as cookbook (cookbook.id)}
				<CookbookCard {cookbook} />
			{/each}
		</section>
	</main>
</div>

<style>
	.home {
		display: flex;
		flex-direction: column;
		min-height: 100svh;
		background: var(--paper-deep);
	}

	main {
		display: flex;
		flex: 1;
		flex-direction: column;
		width: 100%;
		padding: clamp(28px, 5vw, 56px) clamp(20px, 4vw, 64px) clamp(32px, 4vw, 56px);
	}

	h1 {
		margin: 0 0 28px;
		font-size: clamp(2rem, 5vw, 3.4rem);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1.05;
	}

	.shelf {
		display: grid;
		flex: 1;
		grid-template-columns: 1.2fr 1fr 1fr;
		grid-auto-rows: minmax(240px, 1fr);
		gap: clamp(20px, 2.5vw, 40px);
		margin-top: clamp(24px, 4vw, 40px);
	}

	@media (max-width: 1099px) {
		.shelf {
			grid-template-columns: 1fr 1fr;
		}
	}

	@media (max-width: 699px) {
		.shelf {
			flex: none;
			grid-template-columns: 1fr;
			grid-auto-rows: auto;
		}
	}
</style>