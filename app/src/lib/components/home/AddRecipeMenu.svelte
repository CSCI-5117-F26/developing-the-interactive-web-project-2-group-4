<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import { ADD_RECIPE_OPTIONS } from '#lib/constants/home.ts';

	let open = $state(false);
	let root = $state<HTMLDivElement>();

	function handleWindowClick(event: MouseEvent) {
		if (open && root && !root.contains(event.target as Node)) open = false;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') open = false;
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleKeydown} />

<div class="add-recipe" bind:this={root}>
	<button
		type="button"
		class="text-action"
		aria-expanded={open}
		aria-controls="add-recipe-options"
		onclick={() => (open = !open)}
	>
		Add recipe
		<span class={['chevron', open && 'open']}><Icon name="chevronDown" size={18} /></span>
	</button>

	{#if open}
		<ul id="add-recipe-options" class="menu">
			{#each ADD_RECIPE_OPTIONS as option (option.href)}
				<li>
					<a href={option.href} onclick={() => (open = false)}>
						<span class="option-icon"><Icon name={option.icon} size={18} /></span>
						<span>
							<strong>{option.label}</strong>
							<small>{option.hint}</small>
						</span>
					</a>
				</li>
			{/each}
		</ul>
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
		width: 270px;
		margin: 0;
		padding: 6px;
		list-style: none;
		border: 1px solid var(--border);
		border-radius: 10px;
		background: var(--paper-raised);
		box-shadow: var(--shadow-card);
	}

	.menu a {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		padding: 10px 12px;
		border-radius: 6px;
		color: var(--ink);
		text-decoration: none;
	}

	.menu a:hover,
	.menu a:focus-visible {
		background: var(--accent-soft);
	}

	.option-icon {
		display: inline-flex;
		margin-top: 2px;
		color: var(--accent-strong);
	}

	strong {
		display: block;
		font-weight: 600;
	}

	small {
		color: var(--muted);
		font-size: 13px;
	}
</style>