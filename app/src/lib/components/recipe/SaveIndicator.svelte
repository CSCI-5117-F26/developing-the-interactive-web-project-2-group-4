<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import { getRecipeEditor } from '#lib/client/recipe-editor.svelte.ts';

	const editor = getRecipeEditor();

	const message = $derived.by(() => {
		switch (editor.saveStatus) {
			case 'error':
				return 'Couldn’t save, retrying…';
			case 'saving':
			case 'pending':
				return 'Saving…';
			default:
				return editor.editing ? 'Editing · changes save as you type' : 'All changes saved';
		}
	});
</script>

<p class="status" class:error={editor.saveStatus === 'error'} role="status">
	<Icon name={editor.saveStatus === 'error' ? 'alert' : 'check'} size={16} strokeWidth={2.2} />
	{message}
</p>

<style>
	.status {
		display: flex;
		align-items: center;
		gap: 6px;
		margin: 0;
		padding: 2px 6px;
		border-radius: 6px;
		background: var(--paper);
		color: var(--success);
		font-size: 13px;
	}

	.error {
		color: var(--danger);
	}
</style>