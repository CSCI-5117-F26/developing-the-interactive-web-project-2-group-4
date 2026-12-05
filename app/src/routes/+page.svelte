<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { authClient } from '#lib/auth-client.js';
	import AuthForm from '#lib/components/AuthForm.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let signingOut = $state(false);
	let signOutError = $state('');

	async function signOut() {
		signingOut = true;
		signOutError = '';

		try {
			const { error } = await authClient.signOut();

			if (error) {
				signOutError = error.message || 'Could not sign out. Please try again.';
				return;
			}

			await invalidateAll();
		} catch {
			signOutError = 'Could not sign out. Please try again.';
		} finally {
			signingOut = false;
		}
	}
</script>

<svelte:head>
	<title>Yes, Chef!</title>
	<meta
		name="description"
		content="Keep track of your recipes, cooking experiments, and dishes to try."
	/>
</svelte:head>

<main>
	<section class="intro">
		<h1 class="brand">Yes, Chef!</h1>
		{#if data.user}
			<h1>Welcome, {data.user.name}!</h1>
			<button type="button" onclick={signOut} disabled={signingOut}>
				{signingOut ? 'Signing out…' : 'Sign out'}
			</button>
			{#if signOutError}
				<p role="alert">{signOutError}</p>
			{/if}
		{:else}
			<h2>Keep track of what you cook.</h2>
			<p>Save your recipes, record what you changed, and keep a list of dishes to try.</p>
		{/if}
	</section>

	{#if !data.user}
		<section class="auth-panel" aria-label="Account access">
			<AuthForm />
		</section>
	{/if}
</main>

<style>
	main {
		box-sizing: border-box;
		min-height: 100svh;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(2rem, 7vw, 7rem);
		padding: clamp(1.5rem, 6vw, 5rem);
		background: #fcf3e7;
		color: #32221b;
		font-family: system-ui, sans-serif;
	}

	.intro {
		flex: 0 1 28rem;
	}

	.brand {
		color: #8c2c1b;
		font-weight: 800;
	}

	h1 {
		margin: 0;
		font-size: clamp(2.5rem, 7vw, 5rem);
		line-height: 1.05;
		letter-spacing: -0.045em;
	}

	.intro p {
		line-height: 1.6;
	}

	.auth-panel {
		box-sizing: border-box;
		flex: 0 1 25rem;
		min-width: 0;
		padding: clamp(1.25rem, 4vw, 2rem);
		border: 1px solid #e0cdb9;
		border-radius: 1rem;
		background: #fffdfa;
	}

	button {
		margin-top: 1.5rem;
		padding: 0.65rem 1rem;
		border: 1px solid #8c2c1b;
		border-radius: 0.5rem;
		background: transparent;
		color: #8c2c1b;
		font: inherit;
	}
</style>