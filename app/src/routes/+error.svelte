<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Icon from '#lib/components/ui/Icon.svelte';

	const notFound = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{notFound ? 'Page not found' : 'Something went wrong'} · Recipe Tracker</title>
</svelte:head>

<main>
	<span class="icon"><Icon name="pot" size={40} strokeWidth={1.5} /></span>
	<h1>{notFound ? 'This page got eaten.' : 'Something boiled over.'}</h1>
	<p>
		{notFound
			? 'We couldn’t find what you were looking for.'
			: 'Give it a moment and try again.'}
	</p>
	<a class="home" href={resolve('/')}>
		Back to the kitchen <Icon name="arrowRight" size={18} />
	</a>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 10px;
		min-height: 100dvh;
		padding: 24px;
		background: var(--paper-deep);
		text-align: center;
	}

	.icon {
		display: grid;
		place-items: center;
		width: 84px;
		height: 84px;
		margin-bottom: 8px;
		border-radius: 50%;
		background: var(--accent-soft);
		color: var(--accent-strong);
	}

	h1 {
		margin: 0;
		font-family: var(--font-display);
		font-size: clamp(2rem, 6vw, 3rem);
		font-weight: 600;
	}

	p {
		margin: 0 0 12px;
		color: var(--muted);
		font-size: 1.05rem;
	}

	.home {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		height: 46px;
		padding: 0 22px;
		border-radius: 23px;
		background: var(--accent-strong);
		color: #fff;
		font-weight: 700;
		text-decoration: none;
	}

	.home:hover {
		background: var(--accent);
	}
</style>