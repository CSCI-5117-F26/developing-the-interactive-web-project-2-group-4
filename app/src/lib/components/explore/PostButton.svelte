<script lang="ts">
	import { setPosted } from '#lib/client/api.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { LIMITS } from '#lib/constants/recipe.ts';

	interface Props {
		variationId: string;
		posted: boolean;
		publicName: string | null;
		recipeTitle: string;
		size?: 'md' | 'sm';
	}

	let {
		variationId,
		posted: initialPosted,
		publicName,
		recipeTitle,
		size = 'md'
	}: Props = $props();

	let posted = $derived(initialPosted);
	let pending = $state(false);
	let problem = $state('');
	let announcement = $state('');

	const dialogId = $props.id();
	let dialog = $state<HTMLDialogElement>();
	let nameInput = $state<HTMLInputElement>();
	let name = $state('');
	let lastPostedName = $state<string>();
	let dialogProblem = $state('');

	function toggle() {
		if (pending) return;
		if (posted) {
			void updatePost(null);
			return;
		}

		problem = '';
		dialogProblem = '';
		name = (lastPostedName ?? publicName ?? recipeTitle).slice(0, LIMITS.title);
		dialog?.showModal();
		nameInput?.focus();
		nameInput?.select();
	}

	function submitPost(event: SubmitEvent) {
		event.preventDefault();
		const publicName = name.trim();
		if (publicName) void updatePost(publicName);
	}

	async function updatePost(publicName: string | null) {
		if (pending) return;
		pending = true;
		problem = '';
		dialogProblem = '';
		try {
			({ posted } = await setPosted(variationId, publicName));
			if (publicName !== null) {
				lastPostedName = publicName;
				dialog?.close();
			}
			announcement = posted
				? `Posted as ${publicName}. Other cooks can now find it on Explore.`
				: 'Taken off Explore.';
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Could not update the post.';
			if (publicName === null) problem = message;
			else dialogProblem = message;
		} finally {
			pending = false;
		}
	}
</script>

<div class="post {size}">
	<button
		type="button"
		class:posted
		disabled={pending}
		title={posted
			? 'Take this recipe off the Explore page'
			: 'Share this recipe on the Explore page'}
		onclick={toggle}
	>
		<Icon name={posted ? 'check' : 'compass'} size={size === 'sm' ? 16 : 18} strokeWidth={2.2} />
		{#if pending}
			{posted ? 'Unposting…' : 'Posting…'}
		{:else}
			{posted ? 'Unpost' : 'Post'}
		{/if}
	</button>
	<span class="visually-hidden" role="status">{announcement}</span>
	{#if problem}
		<p class="error" role="alert">{problem}</p>
	{/if}
</div>

<dialog
	bind:this={dialog}
	aria-labelledby={dialogId}
	oncancel={(event) => {
		if (pending) event.preventDefault();
	}}
>
	<form onsubmit={submitPost}>
		<h2 id={dialogId}>Post to Explore</h2>
		<label>
			Public recipe name
			<input
				bind:this={nameInput}
				bind:value={name}
				maxlength={LIMITS.title}
				required
				readonly={pending}
			/>
		</label>
		{#if dialogProblem}<p class="dialog-error" role="alert">{dialogProblem}</p>{/if}
		<div class="actions">
			<button class="cancel" type="button" disabled={pending} onclick={() => dialog?.close()}>
				Cancel
			</button>
			<button type="submit" disabled={pending || !name.trim()}>
				{pending ? 'Posting…' : 'Post recipe'}
			</button>
		</div>
	</form>
</dialog>

<style>
	.post {
		position: relative;
		flex: none;
	}

	button {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 44px;
		padding: 0 16px;
		border: 0;
		border-radius: 22px;
		background: var(--accent);
		color: #fff;
		font-size: 15px;
		font-weight: 600;
		box-shadow: 0 2px 4px rgb(60 45 20 / 10%);
	}

	.sm button {
		height: 38px;
		padding: 0 12px;
		font-size: 14px;
	}

	button:hover:not(:disabled) {
		background: var(--accent-strong);
	}

	.posted {
		border: 1px solid var(--border);
		background: var(--paper-raised);
		color: var(--success);
	}

	.posted:hover:not(:disabled) {
		background: var(--accent-soft);
		color: var(--accent-strong);
	}

	button:disabled {
		opacity: 0.6;
		cursor: default;
	}

	dialog {
		width: min(410px, calc(100% - 32px));
		padding: 22px;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--paper);
		color: var(--ink);
		box-shadow: var(--shadow-card);
	}

	dialog::backdrop {
		background: rgb(42 38 34 / 45%);
	}

	h2 {
		margin: 0 0 16px;
		font-family: var(--font-display);
	}

	label {
		display: grid;
		gap: 6px;
		font-weight: 600;
	}

	input {
		width: 100%;
		padding: 8px;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--paper-raised);
		font-weight: 400;
	}

	.actions {
		display: flex;
		justify-content: flex-end;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 16px;
	}

	.cancel {
		border: 1px solid var(--border);
		background: var(--paper-raised);
		color: var(--ink);
	}

	.cancel:hover:not(:disabled) {
		background: var(--accent-soft);
	}

	.dialog-error {
		color: var(--danger);
	}

	.error {
		position: absolute;
		top: calc(100% + 4px);
		right: 0;
		z-index: 2;
		width: max-content;
		max-width: 220px;
		margin: 0;
		padding: 4px 8px;
		border-radius: 6px;
		background: var(--paper-raised);
		color: var(--danger);
		font-size: 13px;
		box-shadow: var(--shadow-card);
	}
	@media (max-width: 899px) {
		.md button {
			height: 38px;
			padding: 0 12px;
			font-size: 14px;
		}
	}
</style>
