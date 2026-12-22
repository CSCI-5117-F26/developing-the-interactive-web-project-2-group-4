<script lang="ts">
	import { tick, type Snippet } from 'svelte';
	import { ApiError } from '#lib/client/api.ts';
	import { toasts } from '#lib/client/toast.svelte.ts';
	import AppHeader from '#lib/components/layout/AppHeader.svelte';
	import NotebookPage from '#lib/components/notebook/NotebookPage.svelte';
	import EditToggle from '#lib/components/ui/EditToggle.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { LIMITS } from '#lib/constants/recipe.ts';

	interface Props {
		headingText: string;
		intro?: string;
		kind: 'recipe' | 'variation';
		user: { name: string; image: string | null };
		items: {
			id: string;
			title: string;
			href?: string;
			best?: boolean;
			publicCount?: number;
			publicName?: string | null;
		}[];
		onselect?: (id: string) => void;
		onrename?: (id: string, title: string) => Promise<void>;
		ondelete?: (id: string) => Promise<void>;
		footer?: Snippet;
		actions?: Snippet<[id: string, title: string]>;
	}

	let {
		headingText,
		intro,
		kind,
		user,
		items,
		onselect,
		onrename,
		ondelete,
		footer,
		actions
	}: Props = $props();
	let renamedTitles = $state<Record<string, string>>({});
	let editingId = $state<string | null>(null);
	let title = $state('');
	let saving = $state(false);
	let saveError = $state('');
	let input = $state<HTMLInputElement>();

	let deletedIds = $state<string[]>([]);
	const entries = $derived(items.filter((item) => !deletedIds.includes(item.id)));
	let deleteTarget = $state<{ id: string; title: string } | null>(null);
	let deleting = $state(false);
	let deleteError = $state('');
	let deleteDialog = $state<HTMLDialogElement>();
	let heading = $state<HTMLHeadingElement>();

	async function confirmDelete(id: string, title: string) {
		deleteTarget = { id, title };
		deleteError = '';
		await tick();
		deleteDialog?.showModal();
	}

	async function removeEntry() {
		if (!ondelete || !deleteTarget || deleting) return;
		const { id } = deleteTarget;
		deleting = true;
		deleteError = '';
		try {
			await ondelete(id);
		} catch (error) {
			if (!(error instanceof ApiError && error.status === 404)) {
				deleteError = error instanceof Error ? error.message : `Could not delete the ${kind}.`;
				return;
			}
		} finally {
			deleting = false;
		}
		deletedIds.push(id);
		toasts.show(kind === 'recipe' ? 'recipeDeleted' : 'variationDeleted');
		deleteDialog?.close();
		await tick();
		heading?.focus();
	}

	async function startEditing(id: string, currentTitle: string) {
		editingId = id;
		title = currentTitle;
		saveError = '';
		await tick();
		input?.focus();
		input?.select();
	}

	function cancelEditing() {
		editingId = null;
		saveError = '';
	}

	async function renameEntry(event?: SubmitEvent) {
		event?.preventDefault();
		const id = editingId;
		if (!onrename || !id || saving) return;

		const newTitle = title.trim();
		if (!newTitle) {
			saveError = `Give the ${kind} a name.`;
			input?.focus();
			return;
		}

		saving = true;
		saveError = '';
		try {
			await onrename(id, newTitle);
			renamedTitles[id] = newTitle;
			editingId = null;
		} catch (error) {
			saveError = error instanceof Error ? error.message : 'Could not save the title.';
		} finally {
			saving = false;
		}
	}
</script>

<svelte:head>
	<title>{headingText} · Yes, Chef!</title>
</svelte:head>

{#snippet header()}
	<AppHeader {user} />
{/snippet}

<div class="desk">
	<NotebookPage {header} fill lined={false}>
		<main>
			<h1 bind:this={heading} tabindex="-1">{headingText}</h1>
			{#if intro}<p class="intro">{intro}</p>{/if}

			{#if entries.length}
				<ul>
					{#each entries as item (item.id)}
						{@const currentTitle = renamedTitles[item.id] ?? item.title}
						<li>
							{#if editingId === item.id}
								<form data-editing="true" onsubmit={renameEntry}>
									<div class="row">
										<input
											class="field"
											aria-label={kind === 'recipe' ? 'Recipe title' : 'Variation name'}
											maxlength={LIMITS.title}
											bind:this={input}
											bind:value={title}
											readonly={saving}
											onkeydown={(event) => {
												if (event.key === 'Escape' && !saving) cancelEditing();
											}}
										/>
										<button class="cancel" type="button" disabled={saving} onclick={cancelEditing}>
											Cancel
										</button>
										<EditToggle
											editing={true}
											ontoggle={() => void renameEntry()}
											subject="{kind} title"
											size="sm"
											disabled={saving}
										/>
									</div>
									{#if saveError}
										<p class="error" role="alert">{saveError}</p>
									{/if}
								</form>
							{:else}
								<div class="row">
									<div class="entry-title">
										<div class="title-line">
											{#if onselect}
												<button
													type="button"
													class="select-entry"
													aria-haspopup="dialog"
													onclick={() => onselect(item.id)}
												>
													{currentTitle}
												</button>
											{:else}
												<a href={item.href}>{currentTitle}</a>
											{/if}
											{#if item.best}
												<span class="best-badge">
													<Icon name="star" size={14} />
													Best variation
												</span>
											{/if}
											{#if item.publicCount}
												<span class="public-badge">
													<Icon name="globe" size={14} />
													{kind === 'variation'
														? 'Public'
														: `${item.publicCount} public variation${item.publicCount === 1 ? '' : 's'}`}
												</span>
											{/if}
										</div>
										{#if item.publicCount && item.publicName && item.publicName !== currentTitle}
											<p class="public-name">Posted as {item.publicName}</p>
										{/if}
									</div>
									{#if onrename}
										<EditToggle
											editing={false}
											ontoggle={() => void startEditing(item.id, currentTitle)}
											subject="title of {currentTitle}"
											size="sm"
											disabled={editingId !== null}
										/>
									{/if}
									{#if ondelete}
										<button
											type="button"
											class="trash"
											aria-label="Delete {currentTitle}"
											title="Delete {currentTitle}"
											disabled={editingId !== null}
											onclick={() => confirmDelete(item.id, currentTitle)}
										>
											<Icon name="trash" />
										</button>
									{/if}
									{@render actions?.(item.id, currentTitle)}
								</div>
							{/if}
						</li>
					{/each}
				</ul>
			{:else}
				<p class="empty">No {kind}s yet.</p>
			{/if}

			{#if footer}
				<footer>{@render footer()}</footer>
			{/if}
		</main>
	</NotebookPage>
</div>

<dialog
	bind:this={deleteDialog}
	aria-labelledby="delete-heading"
	aria-describedby="delete-description"
	oncancel={(event) => {
		if (deleting) event.preventDefault();
	}}
>
	<h2 id="delete-heading">Delete {kind}?</h2>
	<p id="delete-description">
		Toss “{deleteTarget?.title}”{kind === 'recipe' ? ' and all its variations' : ''} in the bin for good?
	</p>
	{#if deleteError}
		<p class="error" role="alert">{deleteError}</p>
	{/if}
	<div class="dialog-actions">
		<button type="button" class="cancel" disabled={deleting} onclick={() => deleteDialog?.close()}>
			Cancel
		</button>
		<button type="button" class="delete" disabled={deleting} onclick={removeEntry}>
			{deleting ? 'Deleting…' : `Delete ${kind}`}
		</button>
	</div>
</dialog>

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
		padding: clamp(18px, 4vw, 42px) clamp(16px, 5vw, 64px) 24px clamp(38px, 7vw, 94px);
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

	h1 {
		margin: 0 0 16px;
		font-family: var(--font-display);
		font-size: clamp(2rem, 4vw, 3rem);
		font-weight: 600;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--rule);
	}

	li {
		padding: 8px 0;
		border-bottom: 1px solid var(--rule);
	}

	.row {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	a,
	input {
		flex: 1;
		min-width: 0;
		padding: 5px 6px;
		font-size: clamp(1rem, 2.5vw, 1.25rem);
	}

	a {
		color: var(--ink);
		text-decoration: none;
		overflow-wrap: anywhere;
	}

	a:hover {
		color: var(--accent-strong);
		text-decoration: underline;
	}

	.intro {
		margin: 0 0 16px;
		color: var(--muted);
	}

	.select-entry {
		width: 100%;
		padding: 5px 6px;
		border: 0;
		border-radius: 6px;
		background: transparent;
		color: var(--ink);
		font-size: clamp(1rem, 2.5vw, 1.25rem);
		text-align: left;
		overflow-wrap: anywhere;
	}

	.select-entry:hover {
		background: var(--accent-soft);
		color: var(--accent-strong);
	}

	.entry-title {
		flex: 1;
		min-width: 0;
	}

	.title-line {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 2px 6px;
	}

	.title-line a {
		flex: none;
		max-width: 100%;
	}

	.public-badge,
	.best-badge {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		margin-left: 6px;
		padding: 2px 7px;
		border: 1px solid var(--accent-border);
		border-radius: 999px;
		color: var(--accent-strong);
		font-size: 0.75rem;
		font-weight: 600;
	}

	.best-badge {
		border-color: var(--highlight-line);
		background: var(--sticky-note);
		color: var(--fold-ink);
	}

	.public-name {
		margin: 2px 6px 0;
		color: var(--muted);
		font-size: 0.85rem;
		overflow-wrap: anywhere;
	}

	.cancel {
		padding: 4px;
		border: 0;
		background: transparent;
		color: var(--muted);
		font-size: 0.875rem;
	}

	.trash {
		display: grid;
		flex: none;
		place-items: center;
		width: 38px;
		height: 38px;
		padding: 0;
		border: 1px solid var(--border);
		border-radius: 50%;
		background: var(--paper-raised);
		color: var(--danger);
		box-shadow: 0 2px 4px rgb(60 45 20 / 10%);
	}

	.trash:hover:not(:disabled) {
		background: var(--accent-soft);
	}

	button:disabled {
		opacity: 0.6;
		cursor: default;
	}

	dialog {
		width: min(420px, calc(100% - 32px));
		padding: 24px;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--paper);
		color: var(--ink);
		box-shadow: var(--shadow-card);
		overflow-wrap: anywhere;
	}

	dialog::backdrop {
		background: rgb(42 38 34 / 45%);
	}

	h2 {
		margin: 0;
		font-family: var(--font-display);
	}

	.dialog-actions {
		display: flex;
		justify-content: flex-end;
		flex-wrap: wrap;
		gap: 12px;
		margin-top: 20px;
	}

	.dialog-actions button {
		padding: 8px 14px;
	}

	.delete {
		border: 0;
		border-radius: 20px;
		background: var(--danger);
		color: white;
		font-weight: 600;
	}

	.error {
		margin: 6px 0 0;
		color: var(--danger);
	}

	.empty {
		margin: 0;
		color: var(--muted);
	}

	footer {
		display: flex;
		margin-top: auto;
		padding-top: 24px;
		color: var(--accent-strong);
	}
</style>
