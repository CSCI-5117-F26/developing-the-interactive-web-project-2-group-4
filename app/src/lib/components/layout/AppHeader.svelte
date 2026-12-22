<script lang="ts">
	import ProfileButton from './ProfileButton.svelte';
	import SearchBar from './SearchBar.svelte';
	import { invalidateAll } from '$app/navigation';
	import { authClient } from '#lib/auth-client.js';
	import { toasts } from '#lib/client/toast.svelte.ts';
	import Icon from '#lib/components/ui/Icon.svelte';


	interface Props {
		user: { name: string; image: string | null };
	}

	let { user }: Props = $props();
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

			toasts.show('signedOut');
			await invalidateAll();
		} catch {
			signOutError = 'Could not sign out. Please try again.';
		} finally {
			signingOut = false;
		}
	}
</script>

<a class="brand" href="/home">Yes, Chef!</a>

<SearchBar />
<div class="account">
	<button type="button" onclick={signOut} disabled={signingOut} aria-label={signingOut ? 'Signing out…' : 'Sign out'}>
		<span class="signout-text">
			{signingOut ? 'Signing out…' : 'Sign out'}
		</span>
		<span class="signout-icon">
			<Icon name="logout" size={22}/>
		</span>
	</button>
	<ProfileButton name={user.name} image={user.image} />
</div>
{#if signOutError}<p role="alert">{signOutError}</p>{/if}

<style>
	.brand {
		color: var(--accent-strong);
		font-size: 26px;
		font-weight: 800;
		letter-spacing: -0.02em;
		text-decoration: none;
	}

	.brand:hover {
		color: var(--accent);
	}

	.account {
		display: flex;
		align-items: center;
		gap: 24px;
	}

	button {
		padding: 0;
		border: 0;
		background: none;
		color: var(--ink-soft);
		font-size: 16px;
		font-weight: 500;
	}

	button:hover {
		color: var(--accent-strong);
	}

	button:disabled {
		cursor: default;
		opacity: 0.6;
	}

	p {
		margin: 0;
		padding: 0 clamp(20px, 4vw, 64px) 12px;
		color: var(--danger);
		text-align: right;
	}

	.signout-icon {
		display: none;
	}

	@media (max-width: 899px) {
		.brand {
			font-size: 20px;
			flex: 1;
			order: 1;
			white-space: nowrap;
		}

		.account {
			display: flex;
			align-items: center;
			gap: 5px;
			order: 2;
			margin-left: auto;
			flex-shrink: 0;
		}

		.signout-text {
			display: none;
		}

		.signout-icon {
			display: flex;
			align-items: center;
			justify-content: center;
		}

		.account button {
			display: flex;
			align-items: center;
			justify-content: center;
			width: 30px;
			height: 40px;
			border-radius: 50%;
			cursor: pointer;
		}
	}
</style>