<script lang="ts">
	import { setPosted } from '#lib/client/api.ts';
	import { toasts } from '#lib/client/toast.svelte.ts';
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

	const dialogId = $props.id();
	let dialog = $state<HTMLDialogElement>();
	let nameInput = $state<HTMLInputElement>();
	let name = $state('');
	let lastPostedName = $state<string>();
	let dialogProblem = $state('');

	const confirmId = `${dialogId}-confirm`;
	let confirmDialog = $state<HTMLDialogElement>();
	let confirmProblem = $state('');
	const shownName = $derived(lastPostedName ?? publicName ?? recipeTitle);

	function toggle() {
		if (pending) return;
		if (posted) {
			confirmProblem = '';
			confirmDialog?.showModal();
			return;
		}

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
		dialogProblem = '';
		confirmProblem = '';
		try {
			({ posted } = await setPosted(variationId, publicName));
			if (publicName !== null) {
				lastPostedName = publicName;
				dialog?.close();
			} else {
				confirmDialog?.close();
			}
			toasts.show(posted ? 'posted' : 'unposted');
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Could not update the post.';
			if (publicName === null) confirmProblem = message;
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
			? 'Take this recipe off SpoonFeed'
			: 'Share this recipe on SpoonFeed'}
		onclick={toggle}
	>
		<Icon name={posted ? 'check' : 'compass'} size={size === 'sm' ? 16 : 18} strokeWidth={2.2} />
		{#if pending}
			{posted ? 'Unpublishing…' : 'Publishing…'}
		{:else}
			{posted ? 'Unpublish' : 'Publish'}
		{/if}
	</button>
</div>

<dialog
	bind:this={confirmDialog}
	aria-labelledby={confirmId}
	aria-describedby="{confirmId}-description"
	oncancel={(event) => {
		if (pending) event.preventDefault();
	}}
>
	<h2 id={confirmId}>Unpublish recipe?</h2>
	<p id="{confirmId}-description" class="confirm-text">
		“{shownName}” will come off SpoonFeed. It stays in your recipes, and you can publish it again
		any time.
	</p>
	{#if confirmProblem}<p class="dialog-error" role="alert">{confirmProblem}</p>{/if}
	<div class="actions">
		<button class="cancel" type="button" disabled={pending} onclick={() => confirmDialog?.close()}>
			Cancel
		</button>
		<button class="danger" type="button" disabled={pending} onclick={() => updatePost(null)}>
			{pending ? 'Unpublishing…' : 'Unpublish'}
		</button>
	</div>
</dialog>

<dialog
	bind:this={dialog}
	aria-labelledby={dialogId}
	oncancel={(event) => {
		if (pending) event.preventDefault();
	}}
>
	<form onsubmit={submitPost}>
		<h2 id={dialogId}>Publish to SpoonFeed</h2>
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
				{pending ? 'Publishing…' : 'Publish recipe'}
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

	.confirm-text {
		margin: 0;
		color: var(--ink-soft);
		line-height: 1.5;
		overflow-wrap: anywhere;
	}

	.danger {
		background: var(--danger);
	}

	.danger:hover:not(:disabled) {
		background: #7f1d14;
	}

	@media (max-width: 899px) {
		.md button {
			height: 38px;
			padding: 0 12px;
			font-size: 14px;
		}
	}
</style>