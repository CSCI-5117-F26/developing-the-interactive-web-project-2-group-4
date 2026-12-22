<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import { fly } from 'svelte/transition';
	import { toasts } from '#lib/client/toast.svelte.ts';
	import type { ToastTone } from '#lib/types/toast.ts';
	import Icon from './Icon.svelte';
	import type { IconName } from './icons.ts';

	const ICONS: Record<ToastTone, IconName> = { success: 'check', info: 'pot', error: 'alert' };
</script>

<svelte:window onoffline={() => toasts.show('offline')} />

<div class="toaster" role="status" aria-live="polite">
	{#each toasts.items as toast (toast.id)}
		<div
			class={['toast', toast.tone]}
			transition:fly={{ y: 16, duration: prefersReducedMotion.current ? 0 : 200 }}
		>
			<span class="icon"><Icon name={ICONS[toast.tone]} size={18} strokeWidth={2.2} /></span>
			<span class="text">{toast.text}</span>
			<button type="button" aria-label="Dismiss" onclick={() => toasts.dismiss(toast.id)}>
				<Icon name="close" size={16} />
			</button>
		</div>
	{/each}
</div>

<style>
	.toaster {
		position: fixed;
		bottom: max(24px, env(safe-area-inset-bottom));
		left: 50%;
		z-index: 1000;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		width: min(440px, calc(100vw - 32px));
		pointer-events: none;
		transform: translateX(-50%);
	}

	.toast {
		display: flex;
		align-items: center;
		gap: 10px;
		max-width: 100%;
		padding: 8px 8px 8px 12px;
		border-radius: 24px;
		background: var(--ink);
		color: var(--paper-raised);
		font-size: 15px;
		font-weight: 600;
		box-shadow: 0 8px 24px rgb(40 30 20 / 28%);
		pointer-events: auto;
	}

	.icon {
		display: grid;
		flex: none;
		place-items: center;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		background: var(--accent);
		color: #fff;
	}

	.info .icon {
		background: var(--sticky-note);
		color: var(--fold-ink);
	}

	.error .icon {
		background: var(--danger);
	}

	.text {
		min-width: 0;
	}

	button {
		display: grid;
		flex: none;
		place-items: center;
		width: 32px;
		height: 32px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: transparent;
		color: inherit;
		opacity: 0.7;
	}

	button:hover {
		opacity: 1;
		background: rgb(255 255 255 / 12%);
	}

	@media (max-width: 899px) {
		.toaster {
			bottom: calc(max(16px, env(safe-area-inset-bottom)) + 64px);
		}

		.toast {
			font-size: 14px;
		}
	}
</style>