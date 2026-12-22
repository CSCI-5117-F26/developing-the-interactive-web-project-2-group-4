<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { Cookbook } from '#lib/constants/home.ts';

	interface Props {
		cookbook: Cookbook;
		featured?: boolean;
		actions?: Snippet;
	}

	let { cookbook, featured = false, actions }: Props = $props();
</script>

<article class={['card', featured && 'featured']}>
	<span class="ribbon" aria-hidden="true"></span>
	<span class="icon"><Icon name={cookbook.icon} size={featured ? 26 : 20} /></span>

	<div class="label">
		<h2><a class="cover" href={cookbook.href}>{cookbook.title}</a></h2>
		<p class="eyebrow">{cookbook.eyebrow}</p>
	</div>

	{#if actions}
		<footer class="actions">{@render actions()}</footer>
	{/if}
</article>

<style>
	.card {
		--spine: 26px;
		position: relative;
		display: flex;
		flex-direction: column;
		gap: clamp(12px, 2vh, 24px);
		padding: clamp(16px, 2.5vh, 28px) 32px clamp(16px, 2.5vh, 28px) calc(var(--spine) + 28px);
		border-radius: 2px 14px 14px 2px;
		background: var(--paper-raised);
		color: var(--ink);
		text-decoration: none;
		box-shadow:
			3px 3px 0 var(--paper-raised),
			4px 4px 0 var(--edge),
			7px 7px 0 var(--paper-raised),
			8px 8px 0 var(--edge),
			var(--shadow-card);
		transition: transform 150ms ease;
	}

	.card:hover {
		transform: translateY(-3px);
	}

	.card:has(.cover:focus-visible) {
		outline: 3px solid var(--accent);
		outline-offset: 6px;
	}

	.cover {
		color: inherit;
		text-decoration: none;
	}

	.cover::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
		border-radius: inherit;
	}

	.cover:focus-visible {
		outline: none;
	}

	.card::before {
		content: '';
		position: absolute;
		inset: 0 auto 0 0;
		width: var(--spine);
		border-radius: 2px 0 0 2px;
		background-image: linear-gradient(
			to bottom,
			transparent 24px,
			rgb(255 255 255 / 30%) 24px 26px,
			transparent 26px calc(100% - 26px),
			rgb(255 255 255 / 30%) calc(100% - 26px) calc(100% - 24px),
			transparent calc(100% - 24px)
		);
		background-color: var(--accent-strong);
	}

	.ribbon {
		position: absolute;
		top: -4px;
		right: 32px;
		width: 18px;
		height: 46px;
		background: var(--accent-strong);
		clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%);
	}

	.icon {
		display: grid;
		place-items: center;
		width: 50px;
		height: 50px;
		border-radius: 10px;
		background: var(--accent-soft);
		color: var(--accent-strong);
	}

	.label {
		margin-top: auto;
		padding: clamp(10px, 1.6vh, 18px) 20px;
		border: 1px solid var(--border);
		border-radius: 6px;
	}

	.eyebrow {
		margin: 6px 0 0;
		color: var(--ink-soft);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	h2 {
		margin: 0;
		font-size: 30px;
		font-weight: 800;
		letter-spacing: -0.02em;
		line-height: 1.1;
	}

	.featured {
		grid-row: span 2;
		background: var(--accent-strong);
		color: white;
	}

	.featured::before {
		background-color: color-mix(in srgb, var(--accent-strong), black 25%);
	}

	.featured .ribbon {
		background: var(--accent-soft);
	}

	.featured .icon {
		width: 60px;
		height: 60px;
		background: rgb(255 255 255 / 15%);
		color: white;
	}

	.featured .label {
		margin-block: auto;
		padding: clamp(18px, 3vh, 28px) 28px;
		border-color: rgb(255 255 255 / 55%);
	}

	.featured h2 {
		font-size: 46px;
	}

	.featured .eyebrow {
		color: rgb(255 255 255 / 88%);
	}

	.actions {
		position: relative;
		z-index: 2;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 14px;
	}

	@media (max-width: 699px) {
		.card {
			min-height: 190px;
			padding: 22px 22px 22px calc(var(--spine) + 20px);
		}

		.featured {
			grid-row: auto;
			min-height: 340px;
		}

		.featured .label {
			padding: 20px;
		}

		h2 {
			font-size: 26px;
		}

		.featured h2 {
			font-size: 36px;
		}
	}
</style>
