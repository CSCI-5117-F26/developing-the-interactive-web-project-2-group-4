<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import {
		createVariation,
		importRecipeFromPhoto,
		importVariationFromPhoto
	} from '#lib/client/api.ts';
	import { shrinkPhoto } from '#lib/client/image.ts';
	import { IMPORT_PHOTO_MAX_SIDE } from '#lib/constants/images.ts';
	import { toasts } from '#lib/client/toast.svelte.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import LoadingScreen from '#lib/components/ui/LoadingScreen.svelte';
	import { ADD_RECIPE_OPTIONS, ADD_VARIATION_OPTIONS } from '#lib/constants/home.ts';
	import { LOADING_TEXT } from '#lib/constants/toasts.ts';

	const recipeId = $derived(
		page.route.id?.startsWith('/(app)/recipes/[recipeId]') ? page.params.recipeId : undefined
	);

	// The button only appears on Forklore pages: the home page (where it sits in the Forklore card),
	// My recipes, and inside a recipe. On notebook pages it sits centred on the red margin line.
	const PAGES: Record<string, 'home' | 'list' | 'recipe'> = {
		'/(app)/home': 'home',
		'/(app)/recipes': 'list',
		'/(app)/recipes/[recipeId]': 'list',
		'/(app)/recipes/[recipeId]/[variation=variation]': 'recipe'
	};
	const align = $derived(PAGES[page.route.id ?? '']);
	// Inside a recipe the menu adds variations to it; everywhere else it adds new recipes.
	const options = $derived(recipeId ? ADD_VARIATION_OPTIONS : ADD_RECIPE_OPTIONS);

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
		importing = false;
	});

	function handlePageShow(event: PageTransitionEvent) {
		if (!event.persisted) return;
		open = false;
		busy = false;
		importing = false;
		error = '';
	}

	function handleWindowClick(event: MouseEvent) {
		if (open && root && !root.contains(event.target as Node)) open = false;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') open = false;
	}

	async function addVariation(id: string) {
		open = false;
		busy = true;
		error = '';
		try {
			const { url } = await createVariation(id);
			toasts.show('variationAdded');
			await goto(`${url}?edit=1`);
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not add a variation.';
		} finally {
			busy = false;
		}
	}

	function onClick() {
		if (busy) return;
		error = '';
		open = !open;
	}

	async function onPhotoPicked(event: Event & { currentTarget: HTMLInputElement }) {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = '';
		if (!file || busy) return;

		const id = recipeId;
		open = false;
		busy = true;
		importing = true;
		try {
			const photo = await shrinkPhoto(file, IMPORT_PHOTO_MAX_SIDE);
			const { url } = id
				? await importVariationFromPhoto(id, photo)
				: await importRecipeFromPhoto(photo);
			toasts.show(id ? 'variationAdded' : 'photoDone');
			await goto(url);
		} catch {
			toasts.show('photoFailed');
		} finally {
			busy = false;
			importing = false;
		}
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleKeydown} onpageshow={handlePageShow} />

{#if importing}
	<LoadingScreen title={LOADING_TEXT.photo} />
{/if}

{#if align}
	<div class={['add', align]} bind:this={root}>
		{#if open}
			<ul id="add-options" class="popover">
				{#each options as option (option.label)}
					<li class:camera-option={option.capture !== undefined}>
						{#if option.upload}
							<label class="option">
								<input
									type="file"
									accept="image/*"
									capture={option.capture}
									class="visually-hidden"
									onchange={onPhotoPicked}
								/>
								<span class="option-icon"><Icon name={option.icon} size={18} /></span>
								{option.label}
							</label>
						{:else if option.href}
							<a href={option.href} class="option" onclick={() => (open = false)}>
								<span class="option-icon"><Icon name={option.icon} size={18} /></span>
								{option.label}
							</a>
						{:else if recipeId}
							<button type="button" class="option" onclick={() => addVariation(recipeId)}>
								<span class="option-icon"><Icon name={option.icon} size={18} /></span>
								{option.label}
							</button>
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
			aria-expanded={open}
			aria-controls="add-options"
			aria-busy={busy}
			disabled={busy}
			onclick={onClick}
		>
			<Icon name="plus" size={28} strokeWidth={2.25} />
		</button>
	</div>
{/if}

<style>
	.add {
		/* Horizontal centre of the button. By default it lines up with the home page's Forklore card. */
		--center: calc(clamp(20px, 4vw, 64px) + 82px);
		position: fixed;
		bottom: calc(clamp(20px, 4vh, 56px) + clamp(16px, 2.5vh, 28px));
		left: calc(var(--center) - 28px);
		z-index: 50;
	}

	/* Margin line of the notebook list pages: desk padding (10px) + line offset + half its 3px width. */
	.add.list {
		--center: calc(10px + clamp(22px, 5vw, 68px) + 1.5px);
	}

	/* Margin line of the recipe page's left leaf (RecipeDesktopLayout). */
	.add.recipe {
		--center: calc(clamp(10px, 1vw, 16px) + 51.5px);
	}

	/* Below 900px the recipe page switches to RecipeMobileLayout, whose line sits at 10px + 22px. */
	@media (max-width: 899px) {
		.add.recipe {
			--center: 33.5px;
		}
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
		width: 100%;
		padding: 10px 12px;
		border: 0;
		background: transparent;
		font: inherit;
		text-align: left;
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

	@media (min-width: 900px) and (hover: hover) {
		.camera-option {
			display: none;
		}
	}

	@media (max-width: 699px) {
		.add {
			bottom: 20px;
		}

		.add.home {
			--center: 48px;
		}
	}
</style>