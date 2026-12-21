<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { authClient } from '#lib/auth-client.js';
	import { ApiError, saveProfile } from '#lib/client/api.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let pending = $state(false);
	let errorMessage = $state('');
	let signingOut = $state(false);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (pending || !(event.currentTarget instanceof HTMLFormElement)) return;

		const form = new FormData(event.currentTarget);
		const field = (name: string) => {
			const value = form.get(name);
			return typeof value === 'string' ? value.trim() : '';
		};

		pending = true;
		errorMessage = '';

		try {
			await saveProfile({
				firstName: field('firstName'),
				lastName: field('lastName'),
				email: field('email'),
				phone: field('phone')
			});
			await goto(resolve('/(app)/home'), { invalidateAll: true });
		} catch (err) {
			errorMessage =
				err instanceof ApiError ? err.message : 'Could not save your details. Please try again.';
		} finally {
			pending = false;
		}
	}

	async function signOut() {
		signingOut = true;
		try {
			await authClient.signOut();
			await invalidateAll();
		} finally {
			signingOut = false;
		}
	}
</script>

<svelte:head>
	<title>Complete your profile · Yes, Chef!</title>
</svelte:head>

<main>
	<section class="card" aria-labelledby="onboarding-title">
		<p class="brand">Yes, Chef!</p>
		<h1 id="onboarding-title">Tell us about yourself</h1>
		<p class="lede">Fill in your details to finish setting up your account.</p>

		<form onsubmit={submit}>
			<div class="avatar-row">
				<div class="avatar" aria-hidden="true">
					{#if data.profile.profilePicture}
						<img src={data.profile.profilePicture} alt="" />
					{:else}
						<Icon name="user" size={36} />
					{/if}
				</div>
				<div class="avatar-text">
					<span class="label">Profile picture</span>
					<button type="button" class="secondary" disabled>Upload photo</button>
					<small>Photo uploads are coming soon.</small>
				</div>
			</div>

			<div class="row">
				<label>
					First name
					<input
						name="firstName"
						autocomplete="given-name"
						maxlength="60"
						value={data.profile.firstName}
						required
					/>
				</label>
				<label>
					Last name
					<input
						name="lastName"
						autocomplete="family-name"
						maxlength="60"
						value={data.profile.lastName}
						required
					/>
				</label>
			</div>

			<label>
				Email address
				<input
					name="email"
					type="email"
					autocomplete="email"
					maxlength="254"
					value={data.profile.email}
					required
				/>
			</label>

			<label>
				Phone number
				<input
					name="phone"
					type="tel"
					autocomplete="tel"
					inputmode="tel"
					maxlength="25"
					placeholder="+1 612 555 0123"
					pattern="\+?[\d\s\(\)\.\-]+"
					title="Digits, spaces, and + ( ) . - only"
					value={data.profile.phone}
					required
				/>
			</label>

			{#if errorMessage}
				<p class="error" role="alert">{errorMessage}</p>
			{/if}

			<button class="primary" type="submit" disabled={pending}>
				{pending ? 'Saving…' : 'Continue'}
			</button>
		</form>

		<button class="link" type="button" onclick={signOut} disabled={signingOut || pending}>
			{signingOut ? 'Signing out…' : 'Not you? Sign out'}
		</button>
	</section>
</main>

<style>
	main {
		min-height: 100svh;
		display: grid;
		place-items: center;
		padding: clamp(1.5rem, 6vw, 4rem);
		background: var(--desk);
		font-family: var(--font-body);
	}

	.card {
		width: min(100%, 32rem);
		padding: clamp(1.5rem, 5vw, 2.5rem);
		border: 1px solid var(--border);
		border-radius: 1rem;
		background: var(--paper-raised);
		box-shadow: var(--shadow-card);
	}

	.brand {
		margin: 0 0 0.5rem;
		color: var(--accent-strong);
		font-weight: 800;
	}

	h1 {
		margin: 0;
		font-size: clamp(1.75rem, 5vw, 2.25rem);
		letter-spacing: -0.02em;
	}

	.lede {
		margin: 0.5rem 0 1.75rem;
		color: var(--muted);
	}

	form,
	label {
		display: grid;
		gap: 0.5rem;
	}

	form {
		gap: 1.1rem;
	}

	label,
	.label {
		color: var(--ink-soft);
		font-weight: 600;
	}

	.row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
		gap: 1.1rem;
	}

	input,
	button {
		font: inherit;
	}

	input {
		min-width: 0;
		padding: 0.7rem 0.8rem;
		border: 1px solid var(--border);
		border-radius: 0.5rem;
		background: white;
		color: var(--ink);
		font-weight: 400;
	}

	input:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.avatar-row {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.avatar {
		display: grid;
		flex: none;
		place-items: center;
		width: 80px;
		height: 80px;
		overflow: hidden;
		border: 1px solid var(--accent-border);
		border-radius: 50%;
		background: var(--accent-soft);
		color: var(--accent-strong);
	}

	.avatar img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.avatar-text {
		display: grid;
		justify-items: start;
		gap: 0.35rem;
	}

	small {
		color: var(--faint);
	}

	button:disabled {
		cursor: default;
		opacity: 0.6;
	}

	.primary {
		margin-top: 0.25rem;
		padding: 0.8rem;
		border: 0;
		border-radius: 0.5rem;
		background: var(--accent);
		color: white;
		font-weight: 700;
	}

	.secondary {
		padding: 0.4rem 0.8rem;
		border: 1px solid var(--accent-border);
		border-radius: 0.5rem;
		background: transparent;
		color: var(--accent-strong);
	}

	.link {
		margin-top: 1.25rem;
		padding: 0;
		border: 0;
		background: none;
		color: var(--muted);
		text-decoration: underline;
	}

	.error {
		margin: 0;
		color: var(--danger);
	}
</style>
