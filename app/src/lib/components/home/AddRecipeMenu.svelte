<script lang="ts">
	import { goto } from '$app/navigation';
	import { importRecipeFromPhoto } from '#lib/client/api.ts';
	import { resizeImage } from '#lib/client/resizeImage.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { ADD_RECIPE_OPTIONS } from '#lib/constants/home.ts';
	import LoadingScreen from '#lib/components/ui/LoadingScreen.svelte';

	interface Props {
		placement?: 'below' | 'above';
	}

	let { placement = 'below' }: Props = $props();

	let open = $state(false);
	let root = $state<HTMLDivElement>();
	let importing = $state(false);
	let importError = $state('');

	function handleWindowClick(event: MouseEvent) {
		if (open && root && !root.contains(event.target as Node)) open = false;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') open = false;
	}

	async function onPhotoPicked(event: Event & { currentTarget: HTMLInputElement }) {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = '';
		if (!file || importing) return;

		open = false;
		importing = true;
		importError = '';
		try {
			const { url } = await importRecipeFromPhoto(await resizeImage(file));
			await goto(url);
		} catch (err) {
			importError = err instanceof Error ? err.message : String(err);
		} finally {
			importing = false;
		}
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleKeydown} />
{#if importing}
	<LoadingScreen
		title="Importing your recipe"
		message="We're reading your photo, saving the recipe, and opening it for you."
	/>
{/if}

<div class="add-recipe" bind:this={root}>
	<button
		type="button"
		class="text-action"
		aria-expanded={open}
		aria-controls="add-recipe-options"
		disabled={importing}
		onclick={() => (open = !open)}
	>
		{importing ? 'Reading recipe… (5–20 s)' : 'Add recipe'}
		<span class={['chevron', open && 'open']}><Icon name="chevronDown" size={18} /></span>
	</button>

	{#if open}
		<ul id="add-recipe-options" class="menu" class:above={placement === 'above'}>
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
	{/if}

	{#if importError}
		<p class="import-error" role="alert">{importError}</p>
	{/if}
</div>

<style>
	.add-recipe {
		position: relative;
	}

	.chevron {
		display: inline-flex;
		transition: transform 150ms ease;
	}

	.chevron.open {
		transform: rotate(180deg);
	}

	.menu {
		position: absolute;
		top: calc(100% + 8px);
		left: 0;
		z-index: 10;
		width: 220px;
		margin: 0;
		padding: 6px;
		list-style: none;
		border: 1px solid var(--border);
		border-radius: 10px;
		background: var(--paper-raised);
		box-shadow: var(--shadow-card);
	}

	.menu.above {
		top: auto;
		bottom: calc(100% + 8px);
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

	.import-error {
		margin: 8px 0 0;
		color: var(--import-error-color, #fff);
		font-size: 14px;
	}
</style>
