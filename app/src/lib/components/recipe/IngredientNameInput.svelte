<script lang="ts">
	import { searchIngredients } from '#lib/client/api.ts';
	import { LIMITS } from '#lib/constants/recipe.ts';
	import { debounce } from '#lib/utils/timing.ts';

	interface Props {
		value: string;
		label: string;
		readonly: boolean;
		onchange: (name: string) => void;
	}

	let { value, label, readonly, onchange }: Props = $props();

	const uid = $props.id();
	const listId = `${uid}-suggestions`;
	let suggestions = $state<string[]>([]);
	let open = $state(false);
	let active = $state(-1);
	let focused = false;
	let request: AbortController | undefined;

	async function fetchSuggestions(query: string) {
		request?.abort();
		request = new AbortController();
		try {
			suggestions = await searchIngredients(query, request.signal);
			active = -1;
			open = focused && suggestions.length > 0;
		} catch {
			suggestions = [];
			open = false;
		}
	}

	const lookUp = debounce((query: string) => void fetchSuggestions(query), 200);

	function onInput(text: string) {
		onchange(text);
		if (text.trim()) lookUp(text);
		else open = false;
	}

	function choose(name: string) {
		onchange(name);
		open = false;
	}

	function onKeydown(event: KeyboardEvent) {
		if (!open) return;
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			const step = event.key === 'ArrowDown' ? 1 : -1;
			active = (active + step + suggestions.length) % suggestions.length;
		} else if (event.key === 'Enter' && active >= 0) {
			event.preventDefault();
			choose(suggestions[active]);
		} else if (event.key === 'Escape') {
			open = false;
		}
	}
</script>

<div class="combo">
	<input
		class="field"
		role="combobox"
		aria-label={label}
		aria-autocomplete="list"
		aria-expanded={open}
		aria-controls={listId}
		aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
		autocomplete="off"
		maxlength={LIMITS.ingredientName}
		{value}
		{readonly}
		oninput={(event) => onInput(event.currentTarget.value)}
		onkeydown={onKeydown}
		onfocus={() => (focused = true)}
		onblur={() => {
			focused = false;
			open = false;
		}}
	/>
	{#if open && !readonly}
		<ul id={listId} role="listbox" aria-label="Suggestions">
			{#each suggestions as name, index (name)}
				<li
					id="{listId}-{index}"
					role="option"
					aria-selected={index === active}
					onmousedown={(event) => {
						event.preventDefault();
						choose(name);
					}}
				>
					{name}
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.combo {
		position: relative;
		min-width: 0;
	}

	input {
		width: 100%;
		height: calc(var(--line) - 1px);
		padding: 0 10px;
		font-size: 16px;
	}

	ul {
		position: absolute;
		top: calc(var(--line) + 2px);
		right: 0;
		left: 6px;
		z-index: 5;
		margin: 0;
		padding: 6px;
		list-style: none;
		border-radius: 2px;
		background: var(--sticky-note);
		box-shadow: var(--shadow-card);
		transform: rotate(-0.6deg);
	}

	li {
		padding: 8px 10px;
		border-bottom: 1px solid rgb(160 130 40 / 18%);
		font-size: 15px;
		cursor: pointer;
	}

	li:last-child {
		border-bottom: 0;
	}

	li[aria-selected='true'],
	li:hover {
		background: rgb(160 130 40 / 14%);
	}
</style>