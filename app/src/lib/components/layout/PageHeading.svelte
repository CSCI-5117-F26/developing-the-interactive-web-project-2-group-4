<script lang="ts">
	interface Props {
		heading: string;
		lede?: string;
	}

	let { heading, lede }: Props = $props();
</script>

<hgroup>
	<h1>{heading}</h1>
	{#if lede}<p class="lede">{lede}</p>{/if}
</hgroup>

<style>
	hgroup {
		margin: 0 0 clamp(24px, 4vw, 40px);
	}

	h1 {
		margin: 0 0 6px;
		font-family: var(--font-display);
		font-size: clamp(2rem, 4vw, 3rem);
		font-weight: 600;
		line-height: 1.1;
		overflow-wrap: anywhere;
	}

	.lede {
		margin: 0;
		color: var(--muted);
		font-size: clamp(1rem, 2vw, 1.125rem);
	}
</style>