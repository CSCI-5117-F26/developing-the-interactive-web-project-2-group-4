<script lang="ts">
	import { tick } from 'svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { autoGrow } from '#lib/client/attachments/auto-grow.ts';
	import { getRecipeEditor } from '#lib/client/recipe-editor.svelte.ts';
	import { LIMITS } from '#lib/constants/recipe.ts';
	import type { StepKind } from '#lib/types/recipe.ts';

	interface Props {
		kind: StepKind;
	}

	let { kind }: Props = $props();

	const editor = getRecipeEditor();
	const steps = $derived(editor.variation[kind]);
	const readonly = $derived(!editor.editing);
	let list: HTMLOListElement;

	async function addStep() {
		editor.addStep(kind);
		await tick();
		list.querySelector<HTMLTextAreaElement>('li:last-child textarea')?.focus();
	}
</script>

<ol class="steps" bind:this={list}>
	{#each steps as text, index (index)}
		<li>
			<span class="badge" aria-hidden="true">{index + 1}</span>
			<textarea
				class="field"
				aria-label="Step {index + 1}"
				placeholder="Describe this step…"
				rows="1"
				maxlength={LIMITS.step}
				value={text}
				{readonly}
				oninput={(event) => editor.updateStep(kind, index, event.currentTarget.value)}
				{@attach autoGrow()}></textarea>
			{#if editor.editing}
				<button
					type="button"
					class="remove"
					aria-label="Remove step {index + 1}"
					onclick={() => editor.removeStep(kind, index)}
				>
					<Icon name="close" size={16} />
				</button>
			{/if}
		</li>
	{/each}
</ol>

{#if editor.editing}
	{#if steps.length < LIMITS.steps}
		<div class="add-row">
			<button type="button" class="add" aria-label="Add step {steps.length + 1}" onclick={addStep}>
				<Icon name="plus" size={18} />
			</button>
			<span aria-hidden="true">Add step {steps.length + 1}</span>
		</div>
	{/if}
{:else if steps.length === 0}
	<p class="empty">No steps yet. Tap the pencil to add some.</p>
{/if}

<style>
	.steps {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		align-items: flex-start;
		gap: 12px;
	}

	.badge {
		display: flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 26px;
		height: 26px;
		margin-top: 4px;
		border-radius: 50%;
		background: var(--accent-soft);
		color: var(--accent-strong);
		font-size: 13px;
		font-weight: 600;
	}

	textarea {
		flex: 1;
		height: var(--line);
		padding: 0 4px;
		overflow: hidden;
		resize: none;
		font-size: 16px;
		line-height: var(--line);
	}

	textarea[readonly] {
		background: transparent;
	}

	.remove {
		flex: none;
		width: 36px;
		height: calc(var(--line) - 1px);
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--faint);
	}

	.remove:hover {
		color: var(--danger);
	}

	.add-row {
		display: flex;
		align-items: center;
		gap: 10px;
		height: calc(var(--line) - 1px);
		color: var(--muted);
		font-size: 14px;
	}

	.add {
		display: flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		padding: 0;
		border: 1.5px solid var(--accent);
		border-radius: 50%;
		background: var(--paper);
		color: var(--accent);
	}

	.empty {
		margin: 0;
		color: var(--muted);
		font-size: 15px;
		line-height: var(--line);
	}
</style>