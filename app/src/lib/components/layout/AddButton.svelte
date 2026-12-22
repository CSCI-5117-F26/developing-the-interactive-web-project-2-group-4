<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import { createVariation, importRecipeFromPhoto } from '#lib/client/api.ts';
	import { resizeImage } from '#lib/client/resizeImage.ts';
	import { toasts } from '#lib/client/toast.svelte.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import LoadingScreen from '#lib/components/ui/LoadingScreen.svelte';
	import { ADD_RECIPE_OPTIONS } from '#lib/constants/home.ts';
	import { LOADING_TEXT } from '#lib/constants/toasts.ts';

	// Inside a recipe (its variation list or one of its variations) the button adds a variation;
	// everywhere else it opens the menu for adding a recipe.
	const recipeId = $derived(
		page.route.id?.startsWith('/(app)/recipes/[recipeId]') ? page.params.recipeId : undefined
	);

	let open = $state(false);
	let busy = $state(false);
	let importing = $state(false);
	let error = $state('');
	let root = $state<HTMLDivElement>();

	const label = $derived(
		recipeId
			? busy
				? 'Adding variation…'
				: 'Add variation'
			: busy
				? 'Reading recipe…'
				: 'Add recipe'
	);

	afterNavigate(() => {
		open = false;
		error = '';
	});

	function handleWindowClick(event: MouseEvent) {
		if (open && root && !root.contains(event.target as Node)) open = false;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') open = false;
	}

	async function addVariation(id: string) {
		busy = true;
		error = '';
		try {
			const { url } = await createVariation(id);
			toasts.show('variationAdded');
			await goto(url);
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not add a variation.';
		} finally {
			busy = false;
		}
	}

	function onClick() {
		if (busy) return;
		error = '';
		if (recipeId) void addVariation(recipeId);
		else open = !open;
	}

	async function onPhotoPicked(event: Event & { currentTarget: HTMLInputElement }) {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = '';
		if (!file || busy) return;

		open = false;
		busy = true;
		importing = true;
		try {
			const { url } = await importRecipeFromPhoto(await resizeImage(file));
			toasts.show('photoDone');
			await goto(url);
		} catch {
			toasts.show('photoFailed');
		} finally {
			busy = false;
			importing = false;
		}
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleKeydown} />

{#if importing}
	<LoadingScreen
		title={LOADING_TEXT.photo}
		message="We're reading your photo, saving the recipe, and opening it for you."
	/>
{/if}

<div class="add" bind:this={root}>
	{#if open}
		<ul id="add-options" class="popover">
			{#each ADD_RECIPE_OPTIONS as option (option.href)}
				<li>
					{#if option.upload}
						<label class="option">
							<input
								type="file"
								accept="image/*"
								class="visually-hidden"
								onchange={onPhotoPicked}
							/>
							<span class="option-icon"><Icon name={option.icon} size={18} /></span>
							{option.label}
						</label>
					{:else}
						<a href={option.href} class="option" onclick={() => (open = false)}>
							<span class="option-icon"><Icon name={option.icon} size={18} /></span>
							{option.label}
						</a>
					{/if}
				</li>
			{/each}
		</ul>
	{:else if error}
		<p class="popover error" role="alert">{error}</p>
	{/if}

	<button
		type="button"
		class={['fab', open && 'open']}
		title={label}
		aria-label={label}
		aria-expanded={recipeId ? undefined : open}
		aria-controls={recipeId ? undefined : 'add-options'}
		aria-busy={busy}
		disabled={busy}
		onclick={onClick}
	>
		<Icon name="plus" size={28} strokeWidth={2.25} />
	</button>
</div>

<style>
	.add {
		/* Lines up with the bottom-left of the home page's Forklore card. */
		position: fixed;
		bottom: calc(clamp(20px, 4vh, 56px) + clamp(16px, 2.5vh, 28px));
		left: calc(clamp(20px, 4vw, 64px) + 54px);
		z-index: 50;
	}

	.fab {
		display: grid;
		place-items: center;
		width: 56px;
		height: 56px;
		padding: 0;
		border: 1px solid var(--accent-border);
		border-radius: 50%;
		background: white;
		color: var(--accent-strong);
		box-shadow: 0 6px 16px rgb(60 45 20 / 35%);
		transition:
			transform 150ms ease,
			background-color 150ms ease;
	}

	.fab:hover:not(:disabled) {
		background: var(--accent-soft);
	}

	.fab :global(svg) {
		transition: transform 150ms ease;
	}

	.fab.open :global(svg) {
		transform: rotate(45deg);
	}

	.fab:disabled {
		cursor: progress;
		opacity: 0.75;
	}

	.popover {
		position: absolute;
		bottom: calc(100% + 10px);
		left: 0;
		width: max-content;
		min-width: 220px;
		max-width: min(320px, calc(100vw - 40px));
		margin: 0;
		padding: 6px;
		list-style: none;
		border: 1px solid var(--border);
		border-radius: 10px;
		background: var(--paper-raised);
		box-shadow: var(--shadow-card);
	}

	.error {
		padding: 10px 12px;
		color: var(--danger);
		font-size: 14px;
	}

	.option {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 12px;
		border-radius: 6px;
		color: var(--ink);
		font-weight: 600;
		text-decoration: none;
		cursor: pointer;
	}

	.option:hover,
	.option:focus-within {
		background: var(--accent-soft);
	}

	.option-icon {
		display: inline-flex;
		color: var(--accent-strong);
	}

	@media (max-width: 699px) {
		.add {
			bottom: 20px;
			left: 20px;
		}
	}
</style>
