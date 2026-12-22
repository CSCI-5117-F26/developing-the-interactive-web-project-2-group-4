<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { authClient } from '#lib/auth-client.js';
	import { toasts } from '#lib/client/toast.svelte.ts';

	let creatingAccount = $state(false);
	let pending = $state(false);
	let errorMessage = $state('');

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (pending || !(event.currentTarget instanceof HTMLFormElement)) return;

		const form = new FormData(event.currentTarget);
		const email = String(form.get('email') ?? '').trim();
		const password = String(form.get('password') ?? '');

		pending = true;
		errorMessage = '';

		try {
			const result = creatingAccount
				? await authClient.signUp.email({
						name: String(form.get('name') ?? '').trim(),
						email,
						password
					})
				: await authClient.signIn.email({ email, password });

			if (result.error) {
				errorMessage = result.error.message || 'Authentication failed. Please try again.';
				return;
			}

			toasts.show(creatingAccount ? 'signedUp' : 'signedIn');
			await invalidateAll();
		} catch {
			errorMessage = 'Something went wrong. Please try again.';
		} finally {
			pending = false;
		}
	}
</script>

<h2>{creatingAccount ? 'Create an account' : 'Sign in'}</h2>

<form onsubmit={submit}>
	{#if creatingAccount}
		<label>
			Name
			<input name="name" autocomplete="name" required />
		</label>
	{/if}

	<label>
		Email
		<input name="email" type="email" autocomplete="email" required />
	</label>

	<label>
		Password
		<input
			name="password"
			type="password"
			autocomplete={creatingAccount ? 'new-password' : 'current-password'}
			minlength={creatingAccount ? 8 : undefined}
			required
		/>
	</label>

	{#if errorMessage}
		<p class="error" role="alert">{errorMessage}</p>
	{/if}

	<button class="primary" type="submit" disabled={pending}>
		{pending ? 'Please wait…' : creatingAccount ? 'Create account' : 'Sign in'}
	</button>
</form>

<button
	class="switch"
	type="button"
	disabled={pending}
	onclick={() => {
		creatingAccount = !creatingAccount;
		errorMessage = '';
	}}
>
	{creatingAccount ? 'Already have an account? Sign in' : 'New here? Create an account'}
</button>

<style>
	h2 {
		margin: 0 0 1.25rem;
	}

	form,
	label {
		display: grid;
		gap: 0.5rem;
	}

	form {
		gap: 1rem;
	}

	input,
	button {
		font: inherit;
	}

	input {
		min-width: 0;
		padding: 0.7rem 0.8rem;
		border: 1px solid #a99b8e;
		border-radius: 0.5rem;
	}

	button:disabled {
		opacity: 0.65;
	}

	.primary {
		padding: 0.75rem;
		border: 0;
		border-radius: 0.5rem;
		background: #9b331f;
		color: white;
		font-weight: 700;
	}

	.switch {
		margin-top: 1rem;
		padding: 0;
		border: 0;
		background: transparent;
		color: #8c2c1b;
		text-decoration: underline;
	}

	.error {
		margin: 0;
		color: #a22720;
	}
</style>