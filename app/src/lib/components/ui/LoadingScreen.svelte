<script lang="ts">
	import { onMount } from 'svelte';

	let { title, message }: { title: string; message: string } = $props();
	let dialog: HTMLDialogElement;

	onMount(() => {
		dialog.showModal();
	});
</script>

<dialog
	bind:this={dialog}
	class="loading-screen"
	aria-label={title}
	oncancel={(event) => event.preventDefault()}
>
	<div class="loading-card" role="status">
		<span class="spinner" aria-hidden="true"></span>
		<h2>{title}</h2>
		<p>{message}</p>
	</div>
</dialog>

<style>
	.loading-screen {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 24px;
		border: 0;
		background: var(--paper-deep);
		color: var(--ink);
	}

	.loading-screen[open] {
		display: grid;
		place-items: center;
	}

	.loading-card {
		width: min(100%, 420px);
		padding: 32px;
		border: 1px solid var(--border);
		border-radius: 16px;
		background: var(--paper-raised);
		text-align: center;
	}

	.loading-card h2 {
		margin: 16px 0 8px;
	}

	.loading-card p {
		margin: 0;
		color: var(--muted);
	}

	.spinner {
		display: inline-block;
		width: 44px;
		height: 44px;
		border: 4px solid var(--border);
		border-top-color: var(--accent);
		border-radius: 50%;
		animation: spin 800ms linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(1turn);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.spinner {
			animation: none;
		}
	}
</style>