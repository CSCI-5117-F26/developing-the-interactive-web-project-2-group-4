<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { ApiError, saveProfile, setPosted } from '#lib/client/api.ts';
	import RecipeCardGrid from '#lib/components/explore/RecipeCardGrid.svelte';
	import AppHeader from '#lib/components/layout/AppHeader.svelte';
	import ProfilePicture from '#lib/components/layout/ProfilePicture.svelte';
	import NotebookPage from '#lib/components/notebook/NotebookPage.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { ExploreCard } from '#lib/types/explore.ts';
	import type { ProfileFields } from '#lib/types/profile.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const FIELDS = [
		{ key: 'firstName', label: 'First name', type: 'text', autocomplete: 'given-name', max: 60 },
		{ key: 'lastName', label: 'Last name', type: 'text', autocomplete: 'family-name', max: 60 },
		{ key: 'email', label: 'Email address', type: 'email', autocomplete: 'email', max: 254 },
		{ key: 'phone', label: 'Phone number', type: 'tel', autocomplete: 'tel', max: 25 }
	] as const;

	const fullName = $derived(`${data.profile.firstName} ${data.profile.lastName}`.trim());

	// ── Editing the profile ────────────────────────────────────────────────
	let editing = $state(false);
	let saving = $state(false);
	let draft = $state<ProfileFields>({ firstName: '', lastName: '', email: '', phone: '' });
	let editError = $state('');
	let status = $state('');

	function startEditing() {
		const { firstName, lastName, email, phone } = data.profile;
		draft = { firstName, lastName, email, phone };
		editError = '';
		status = '';
		editing = true;
	}

	function cancelEditing() {
		editing = false;
		editError = '';
	}

	async function save(event: SubmitEvent) {
		event.preventDefault();
		if (saving) return;

		saving = true;
		editError = '';
		try {
			await saveProfile({
				firstName: draft.firstName.trim(),
				lastName: draft.lastName.trim(),
				email: draft.email.trim(),
				phone: draft.phone.trim()
			});
			await invalidateAll();
			editing = false;
			status = 'Profile updated.';
		} catch (err) {
			editError =
				err instanceof ApiError
					? err.message.replace(/^×\s*/gm, '')
					: 'Could not save your details. Please try again.';
		} finally {
			saving = false;
		}
	}

	// ── Removing posts ─────────────────────────────────────────────────────
	const removed = new SvelteSet<string>();
	let removing = $state<string | null>(null);
	let postError = $state('');

	const posted = $derived(data.posted.filter((card) => !removed.has(card.id)));

	async function removePost(card: ExploreCard) {
		if (removing) return;
		removing = card.id;
		postError = '';
		status = '';
		try {
			await setPosted(card.id, null);
			removed.add(card.id);
			status = `“${card.title}” was removed from Explore.`;
		} catch (err) {
			postError = err instanceof Error ? err.message : 'Could not remove the post.';
		} finally {
			removing = null;
		}
	}
</script>

<svelte:head>
	<title>{fullName || 'Profile'} · Yes, Chef!</title>
</svelte:head>

{#snippet header()}
	<AppHeader user={data.user} />
{/snippet}

{#snippet removeButton(card: ExploreCard)}
	<button
		type="button"
		class="remove-post"
		title="Remove post from Explore (the recipe stays in My Recipes)"
		aria-label="Remove post: {card.title}"
		disabled={removing !== null}
		onclick={() => removePost(card)}
	>
		<Icon name="trash" size={18} />
	</button>
{/snippet}

<div class="desk">
	<NotebookPage {header} fill lined={false}>
		<main>
			<p class="visually-hidden" role="status">{status}</p>

			<section class="profile" aria-labelledby="profile-heading">
				<ProfilePicture src={data.profile.profilePicture ?? data.user.image} />

				<form class="info" onsubmit={save}>
					<div class="title-row">
						<hgroup>
							<p class="eyebrow">My profile</p>
							<h1 id="profile-heading">{fullName}</h1>
						</hgroup>

						{#if editing}
							<div class="form-actions">
								<button type="button" class="ghost" onclick={cancelEditing} disabled={saving}>
									Cancel
								</button>
								<button type="submit" class="primary" disabled={saving}>
									<Icon name="check" size={18} />
									{saving ? 'Saving…' : 'Save'}
								</button>
							</div>
						{:else}
							<button type="button" class="ghost" onclick={startEditing}>
								<Icon name="pencil" size={18} /> Edit profile
							</button>
						{/if}
					</div>

					<div class="fields">
						{#each FIELDS as field (field.key)}
							{#if editing}
								<label class="field editing">
									<span class="caption">{field.label}</span>
									<input
										name={field.key}
										type={field.type}
										autocomplete={field.autocomplete}
										maxlength={field.max}
										bind:value={draft[field.key]}
										required
									/>
								</label>
							{:else}
								<div class="field">
									<span class="caption">{field.label}</span>
									<span class="value">
										{#if field.key === 'email'}
											<a href="mailto:{data.profile.email}">{data.profile.email}</a>
										{:else if field.key === 'phone'}
											<a href="tel:{data.profile.phone.replace(/[^\d+]/g, '')}">
												{data.profile.phone}
											</a>
										{:else}
											{data.profile[field.key]}
										{/if}
									</span>
								</div>
							{/if}
						{/each}
					</div>

					{#if editError}
						<p class="error" role="alert">{editError}</p>
					{/if}
				</form>
			</section>

			<section class="posted" aria-labelledby="posted-heading">
				<hgroup>
					<h2 id="posted-heading">My posted recipes</h2>
					<p class="lede">
						{posted.length === 1
							? '1 recipe shared with the community.'
							: `${posted.length} recipes shared with the community.`}
					</p>
				</hgroup>

				{#if postError}
					<p class="error" role="alert">{postError}</p>
				{/if}

				{#if posted.length}
					<div class="posts">
						<RecipeCardGrid cards={posted} label="My posted recipes" cardActions={removeButton} />
					</div>
				{:else}
					<div class="empty">
						<Icon name="compass" size={40} strokeWidth={1.5} />
						<p>You haven’t posted any recipes yet.</p>
						<p class="hint">
							Open one of your recipes and press <strong>Post</strong> to share it with everyone.
						</p>
						<a class="text-action" href={resolve('/(app)/recipes')}>
							Go to my recipes <Icon name="arrowRight" size={18} />
						</a>
					</div>
				{/if}
			</section>
		</main>
	</NotebookPage>
</div>

<style>
	.desk {
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
		padding: 10px 16px 16px 10px;
	}

	.desk > :global(.page) {
		flex: 1;
		height: auto;
	}

	main {
		position: relative;
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: clamp(16px, 3vh, 32px);
		padding: clamp(16px, 3vh, 32px) clamp(16px, 5vw, 64px) clamp(16px, 3vh, 40px)
			clamp(38px, 7vw, 94px);
	}

	main::before {
		position: absolute;
		inset-block: 0;
		left: clamp(22px, 5vw, 68px);
		width: 3px;
		border-inline: 1px solid var(--margin-red);
		content: '';
		pointer-events: none;
	}

	/* ── Profile details ── */

	.profile {
		display: flex;
		align-items: flex-start;
		gap: clamp(16px, 2.5vw, 28px);
	}

	.info {
		display: grid;
		flex: 1;
		gap: 14px;
		min-width: 0;
	}

	.title-row {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 12px;
	}

	hgroup {
		min-width: 0;
		margin: 0;
	}

	.eyebrow {
		margin: 0;
		color: var(--ink-soft);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	h1 {
		margin: 2px 0 0;
		font-family: var(--font-display);
		font-size: clamp(1.75rem, 3vw, 2.5rem);
		font-weight: 600;
		line-height: 1.1;
		overflow-wrap: anywhere;
	}

	.fields {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr));
		gap: 12px;
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
		padding: 10px 14px;
		border: 1px solid var(--accent-border);
		border-radius: 10px;
		background: var(--paper-raised);
	}

	.field.editing {
		gap: 6px;
		border-color: var(--accent);
	}

	.caption {
		color: var(--muted);
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.value {
		color: var(--ink);
		font-size: 1.0625rem;
		overflow-wrap: break-word;
	}

	.value a {
		color: inherit;
		text-decoration: none;
	}

	.value a:hover {
		color: var(--accent-strong);
		text-decoration: underline;
	}

	input {
		min-width: 0;
		padding: 6px 8px;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: white;
		color: var(--ink);
		font: inherit;
		font-size: 1rem;
	}

	input:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.form-actions {
		display: flex;
		gap: 10px;
	}

	.ghost,
	.primary {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 40px;
		padding: 0 16px;
		border-radius: 20px;
		font: inherit;
		font-size: 15px;
		font-weight: 600;
	}

	.ghost {
		border: 1px solid var(--border);
		background: var(--paper-raised);
		color: var(--accent-strong);
	}

	.ghost:hover {
		background: var(--accent-soft);
	}

	.primary {
		border: 1px solid var(--accent);
		background: var(--accent);
		color: white;
	}

	.primary:hover {
		background: var(--accent-strong);
	}

	button:disabled {
		cursor: default;
		opacity: 0.6;
	}

	.error {
		margin: 0;
		color: var(--danger);
		white-space: pre-line;
	}

	/* ── Posted recipes ── */

	.posted {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: clamp(10px, 2vh, 16px);
		padding-top: clamp(14px, 2.5vh, 28px);
		border-top: 1px solid var(--border);
	}

	h2 {
		margin: 0 0 2px;
		font-family: var(--font-display);
		font-size: clamp(1.4rem, 2.5vw, 1.75rem);
		font-weight: 600;
	}

	.lede {
		margin: 0;
		color: var(--muted);
	}

	.remove-post {
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		border: 1px solid var(--border);
		border-radius: 50%;
		background: #fff;
		color: var(--danger);
		box-shadow: 0 2px 6px rgb(60 45 20 / 12%);
		transition:
			background-color 150ms ease,
			transform 150ms ease;
	}

	.remove-post:hover:not(:disabled) {
		border-color: var(--danger);
		background: var(--danger);
		color: #fff;
	}

	.remove-post:active:not(:disabled) {
		transform: scale(0.95);
	}

	.empty {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 32px 16px;
		color: var(--muted);
		text-align: center;
	}

	.empty p {
		margin: 0;
		font-size: 1.125rem;
	}

	.empty .hint {
		margin-bottom: 14px;
		font-size: 0.95rem;
	}

	.text-action {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		color: var(--accent-strong);
	}

	@media (max-width: 599px) {
		.profile {
			flex-direction: column;
		}
	}

	/* On laptop-sized windows the page fits the window; only the posts scroll. */
	@media (min-width: 700px) and (min-height: 560px) {
		.desk {
			height: 100dvh;
		}

		.desk > :global(.page),
		main,
		.posted {
			min-height: 0;
		}

		.posts {
			flex: 1;
			min-height: 0;
			/* Room for card shadows and hover lift so the scroll area doesn't clip them. */
			margin: -8px -16px -8px -8px;
			padding: 8px 16px 16px 8px;
			overflow-y: auto;
		}
	}
</style>
