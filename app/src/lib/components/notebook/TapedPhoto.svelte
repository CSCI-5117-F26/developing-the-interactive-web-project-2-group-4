<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';

	interface Props {
		src: string | null;
		alt: string;
		readonly?: boolean;
		size?: 'md' | 'sm';
		onpick: (file: File) => Promise<void>;
	}

	let { src, alt, readonly = false, size = 'md', onpick }: Props = $props();

	let busy = $state(false);
	let problem = $state<string | null>(null);

	async function onchange(event: Event & { currentTarget: HTMLInputElement }) {
		const input = event.currentTarget;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;
		busy = true;
		problem = null;
		try {
			await onpick(file);
		} catch {
			problem = 'That photo could not be used. Try another one.';
		} finally {
			busy = false;
		}
	}

	const prompt = $derived(
		busy
			? 'Processing photo…'
			: src
				? 'Replace photo'
				: readonly
					? 'No photo yet'
					: 'Take or upload a photo'
	);
</script>

<figure class="photo {size}">
	<span class="tape left" aria-hidden="true"></span>
	<span class="tape right" aria-hidden="true"></span>
	<div class="frame">
		{#if src}
			<img {src} {alt} />
		{/if}
		{#if !readonly}
			<label class="picker" class:over-image={!!src}>
				<input type="file" accept="image/*" class="visually-hidden" disabled={busy} {onchange} />
				<Icon name="camera" size={size === 'sm' ? 28 : 36} strokeWidth={1.6} />
				<span>{prompt}</span>
			</label>
		{:else if !src}
			<div class="picker empty">
				<Icon name="camera" size={size === 'sm' ? 28 : 36} strokeWidth={1.6} />
				<span>{prompt}</span>
			</div>
		{/if}
	</div>
	{#if problem}<figcaption role="alert">{problem}</figcaption>{/if}
</figure>

<style>
	.photo {
		position: relative;
		margin: 10px 8px 4px 4px;
	}

	.tape {
		position: absolute;
		top: -11px;
		z-index: 1;
		width: 84px;
		height: 24px;
		background: var(--tape);
		box-shadow: 0 1px 2px rgb(60 45 20 / 12%);
	}

	.tape.left {
		left: 28px;
		transform: rotate(-7deg);
	}

	.tape.right {
		right: 28px;
		transform: rotate(6deg);
	}

	.frame {
		position: relative;
		aspect-ratio: var(--photo-ratio);
		overflow: hidden;
		border: 10px solid #fff;
		border-radius: 2px;
		background: #f1e9d8;
		box-shadow:
			0 0 0 1px #e3d7c1,
			0 6px 14px rgb(60 45 20 / 16%);
		transform: rotate(-0.8deg);
	}

	.md {
		display: flex;
		flex-direction: column;
		flex-shrink: 0;
	}

	.md .frame {
		width: 100%;
		height: clamp(140px, 28dvh, 320px);
		aspect-ratio: var(--photo-ratio);
	}

	.sm .frame {
		border-width: 8px;
	}

	.sm .tape {
		top: -9px;
		width: 60px;
		height: 20px;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.picker {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 8px;
		color: var(--muted);
		font-size: 15px;
		font-weight: 500;
		cursor: pointer;
	}

	.picker.empty {
		cursor: default;
	}

	.picker.over-image {
		inset: auto 8px 8px auto;
		flex-direction: row;
		padding: 6px 12px;
		border-radius: 18px;
		background: rgb(255 253 248 / 92%);
		color: var(--ink);
		font-size: 13px;
	}

	.picker:focus-within {
		outline: 2px solid var(--accent);
		outline-offset: -4px;
	}

	figcaption {
		margin-top: 8px;
		color: var(--danger);
		font-size: 13px;
	}

	@media (min-width: 455px) and (max-width: 899px) {
		.sm {
			width: 75%;
			max-width: 400px;
			margin: 10px auto 12px;
		}
		.sm .frame {
			width: 100%;
			height: auto;
			aspect-ratio: var(--photo-ratio);
		}
	}
</style>