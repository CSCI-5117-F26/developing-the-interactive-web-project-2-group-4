<script lang="ts">
	import { resolve } from '$app/paths';
	import RecipeCardGrid from '#lib/components/explore/RecipeCardGrid.svelte';
	import AppHeader from '#lib/components/layout/AppHeader.svelte';
	import NotebookPage from '#lib/components/notebook/NotebookPage.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const fullName = $derived(`${data.profile.firstName} ${data.profile.lastName}`.trim());
</script>

<svelte:head>
	<title>{fullName || 'Profile'} · Yes, Chef!</title>
</svelte:head>

{#snippet header()}
	<AppHeader user={data.user} />
{/snippet}

<div class="desk">
	<NotebookPage {header} fill lined={false}>
		<main>
			<section class="details" aria-labelledby="profile-heading">
				<p class="eyebrow">My profile</p>

				<div class="identity">
					<div class="avatar" aria-hidden="true">
						{#if data.profile.profilePicture}
							<img src={data.profile.profilePicture} alt="" />
						{:else}
							<Icon name="user" size={48} strokeWidth={1.5} />
						{/if}
					</div>
					<h1 id="profile-heading">{fullName}</h1>
				</div>

				<dl>
					<div>
						<dt>First name</dt>
						<dd>{data.profile.firstName}</dd>
					</div>
					<div>
						<dt>Last name</dt>
						<dd>{data.profile.lastName}</dd>
					</div>
					<div>
						<dt>Email address</dt>
						<dd><a href="mailto:{data.profile.email}">{data.profile.email}</a></dd>
					</div>
					<div>
						<dt>Phone number</dt>
						<dd>
							<a href="tel:{data.profile.phone.replace(/[^\d+]/g, '')}">{data.profile.phone}</a>
						</dd>
					</div>
				</dl>
			</section>

			<section class="posted" aria-labelledby="posted-heading">
				<hgroup>
					<h2 id="posted-heading">My posted recipes</h2>
					<p class="lede">
						{data.posted.length === 1
							? '1 recipe shared with the community.'
							: `${data.posted.length} recipes shared with the community.`}
					</p>
				</hgroup>

				{#if data.posted.length}
					<RecipeCardGrid cards={data.posted} label="My posted recipes" />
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
		gap: clamp(32px, 5vw, 56px);
		padding: clamp(18px, 4vw, 42px) clamp(16px, 5vw, 64px) 40px clamp(38px, 7vw, 94px);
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

	.eyebrow {
		margin: 0 0 16px;
		color: var(--ink-soft);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	.identity {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 20px;
		margin-bottom: 28px;
	}

	.avatar {
		display: grid;
		flex: none;
		place-items: center;
		width: 104px;
		height: 104px;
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

	h1 {
		margin: 0;
		font-family: var(--font-display);
		font-size: clamp(2rem, 4vw, 3rem);
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	dl {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
		gap: 16px;
		max-width: 760px;
		margin: 0;
	}

	dl > div {
		padding: 12px 16px;
		border: 1px solid var(--accent-border);
		border-radius: 10px;
		background: var(--paper-raised);
	}

	dt {
		color: var(--muted);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	dd {
		margin: 4px 0 0;
		color: var(--ink);
		font-size: 1.0625rem;
		overflow-wrap: anywhere;
	}

	dd a {
		color: inherit;
		text-decoration: none;
	}

	dd a:hover {
		color: var(--accent-strong);
		text-decoration: underline;
	}

	.posted {
		display: flex;
		flex: 1;
		flex-direction: column;
		padding-top: clamp(24px, 4vw, 40px);
		border-top: 1px solid var(--border);
	}

	hgroup {
		margin-bottom: clamp(20px, 3vw, 32px);
	}

	h2 {
		margin: 0 0 6px;
		font-family: var(--font-display);
		font-size: clamp(1.5rem, 3vw, 2rem);
		font-weight: 600;
	}

	.lede {
		margin: 0;
		color: var(--muted);
		font-size: clamp(1rem, 2vw, 1.125rem);
	}

	.empty {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 40px 16px;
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
</style>
