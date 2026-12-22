<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { ApiError, uploadProfilePicture } from '#lib/client/api.ts';
	import { cropPhoto } from '#lib/client/image.ts';
	import { PHOTO_SIZES } from '#lib/constants/images.ts';
	import Icon from '#lib/components/ui/Icon.svelte';

	let { src, inline = false }: { src: string | null; inline?: boolean } = $props();
	let uploaded = $state<string>();
	let picker = $state<HTMLInputElement>();
	let busy = $state(false);
	let problem = $state('');
	const preview = $derived(uploaded ?? src);

	async function upload(event: Event & { currentTarget: HTMLInputElement }) {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = '';
		if (!file || busy) return;

		busy = true;
		problem = '';
		try {
			({ url: uploaded } = await uploadProfilePicture(await cropPhoto(file, PHOTO_SIZES.profile)));
		} catch (cause) {
			problem = cause instanceof ApiError ? cause.message : 'Could not use that photo.';
			return;
		} finally {
			busy = false;
		}
		await invalidateAll();
	}
</script>

<div class="picture" class:inline>
	<div class="avatar" aria-hidden="true">
		{#if preview}
			<img src={preview} alt="" />
		{:else}
			<Icon name="user" size={36} />
		{/if}
	</div>
	<div class="controls">
		<input bind:this={picker} type="file" accept="image/*" hidden onchange={upload} />
		<button type="button" disabled={busy} onclick={() => picker?.click()}>
			{busy ? 'Uploading…' : preview ? 'Replace photo' : 'Upload photo'}
		</button>
		{#if problem}<small role="alert">{problem}</small>{/if}
	</div>
</div>

<style>
	.picture,
	.controls {
		display: grid;
		justify-items: start;
		gap: 8px;
	}

	.picture.inline {
		display: flex;
		align-items: center;
		gap: 16px;
	}

	.avatar {
		display: grid;
		flex: none;
		place-items: center;
		width: 80px;
		height: 80px;
		overflow: hidden;
		border: 1px solid var(--accent-border);
		border-radius: 50%;
		background: var(--accent-soft);
		color: var(--accent-strong);
	}

	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	button {
		padding: 6px 10px;
		border: 1px solid var(--accent-border);
		border-radius: 8px;
		background: var(--paper-raised);
		color: var(--accent-strong);
		font-size: 0.85rem;
		font-weight: 600;
	}

	button:disabled {
		opacity: 0.6;
		cursor: default;
	}

	small {
		max-width: 150px;
		color: var(--danger);
	}
</style>