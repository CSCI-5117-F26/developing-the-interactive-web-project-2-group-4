<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { searchSuggestions } from '#lib/client/api.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { SearchSuggestion } from '#lib/types/search.ts';
	import { debounce } from '#lib/utils/timing.ts';

	interface Props {
		size?: 'md' | 'lg';
		placeholder?: string;
	}

	let { size = 'md', placeholder }: Props = $props();

	const MAX_LENGTH = 80;
	const uid = $props.id();
	const listId = `${uid}-suggestions`;

	let query = $state(page.url.pathname === '/search' ? (page.url.searchParams.get('q') ?? '') : '');
	let suggestions = $state<SearchSuggestion[]>([]);
	let open = $state(false);
	let active = $state(-1);
	let focused = false;
	let request: AbortController | undefined;

	async function fetchSuggestions(text: string) {
		request?.abort();
		const controller = new AbortController();
		request = controller;
		try {
			suggestions = await searchSuggestions(text, controller.signal);
			active = -1;
			open = focused && suggestions.length > 0;
		} catch {
			if (controller.signal.aborted) return;
			suggestions = [];
			open = false;
		}
	}

	const lookUp = debounce((text: string) => void fetchSuggestions(text), 180);

	function onInput(text: string) {
		query = text;
		if (text.trim()) {
			lookUp(text.trim());
		} else {
			request?.abort();
			suggestions = [];
			open = false;
		}
	}

	function choose(suggestion: SearchSuggestion) {
		open = false;
		void goto(
			suggestion.kind === 'recipe'
				? resolve('/(app)/recipes/[recipeId]', { recipeId: suggestion.id })
				: resolve('/(app)/explore/[variationId]', { variationId: suggestion.id })
		);
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			open = false;
			return;
		}
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			if (suggestions.length === 0) return;
			event.preventDefault();
			if (!open) {
				open = true;
				return;
			}
			const step = event.key === 'ArrowDown' ? 1 : -1;
			active = (active + step + suggestions.length) % suggestions.length;
		} else if (event.key === 'Enter' && open && active >= 0) {
			event.preventDefault();
			choose(suggestions[active]);
		}
	}

	const groups = $derived(
		(
			[
				{ kind: 'recipe', label: 'Forklore' },
				{ kind: 'post', label: 'Explore' }
			] as const
		)
			.map((group) => ({
				...group,
				items: suggestions
					.map((suggestion, index) => ({ suggestion, index }))
					.filter(({ suggestion }) => suggestion.kind === group.kind)
			}))
			.filter((group) => group.items.length > 0)
	);

	function highlight(title: string) {
		const needle = query.trim().toLowerCase();
		const start = needle ? title.toLowerCase().indexOf(needle) : -1;
		if (start < 0) return { before: title, match: '', after: '' };
		const end = start + needle.length;
		return { before: title.slice(0, start), match: title.slice(start, end), after: title.slice(end) };
	}
</script>

<form
	role="search"
	method="GET"
	action="/search"
	class={['search', size]}
	onsubmit={(event) => {
		if (!query.trim()) event.preventDefault();
	}}
>
	<label>
		<Icon name="search" size={size === 'lg' ? 20 : 18} />
		<span class="visually-hidden">Search recipes</span>
		<input
			type="search"
			name="q"
			role="combobox"
			aria-autocomplete="list"
			aria-expanded={open}
			aria-controls={listId}
			aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
			placeholder={placeholder ?? (size === 'lg' ? 'Search recipes' : 'Search')}
			autocomplete="off"
			maxlength={MAX_LENGTH}
			value={query}
			oninput={(event) => onInput(event.currentTarget.value)}
			onkeydown={onKeydown}
			onfocus={() => {
				focused = true;
				open = suggestions.length > 0 && query.trim() !== '';
			}}
			onblur={() => {
				focused = false;
				open = false;
			}}
		/>
	</label>
	<button type="submit" aria-label={size === 'lg' ? undefined : 'Search'}>
		{#if size === 'lg'}
			Search
		{:else}
			<Icon name="arrowRight" size={16} strokeWidth={2.2} />
		{/if}
	</button>

	{#if open}
		<ul id={listId} role="listbox" aria-label="Suggestions">
			{#each groups as group (group.kind)}
				<li role="group" aria-labelledby="{listId}-{group.kind}">
					<span id="{listId}-{group.kind}" class="group-label">
						<Icon name={group.kind === 'recipe' ? 'notes' : 'compass'} size={14} />
						{group.label}
					</span>
					<ul role="presentation">
						{#each group.items as { suggestion, index } (suggestion.id)}
							{@const title = highlight(suggestion.title)}
							<li
								id="{listId}-{index}"
								role="option"
								aria-selected={index === active}
								onmousedown={(event) => {
									event.preventDefault();
									choose(suggestion);
								}}
							>
								<span class="text">
									<span class="title">{title.before}<mark>{title.match}</mark>{title.after}</span>
									{#if suggestion.detail}<span class="detail">{suggestion.detail}</span>{/if}
								</span>
							</li>
						{/each}
					</ul>
				</li>
			{/each}
		</ul>
	{/if}
</form>

<style>
	.search {
		position: relative;
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--paper-raised);
		color: var(--muted);
	}

	.search:focus-within {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.md {
		flex: 1;
		max-width: 520px;
		height: 44px;
		margin-inline: auto;
		padding: 0 4px 0 16px;
	}

	.lg {
		max-width: 740px;
		height: 60px;
		padding: 0 6px 0 22px;
	}

	label {
		display: flex;
		flex: 1;
		align-items: center;
		gap: 10px;
		min-width: 0;
	}

	.lg label {
		gap: 14px;
	}

	input {
		flex: 1;
		min-width: 0;
		border: 0;
		outline: none;
		background: transparent;
		color: var(--ink);
		font-size: 15px;
	}

	.lg input {
		font-size: 17px;
	}

	input::-webkit-search-cancel-button {
		appearance: none;
	}

	button {
		display: grid;
		flex: none;
		place-items: center;
		border: 0;
		border-radius: 999px;
		background: var(--accent-strong);
		color: white;
		font-weight: 600;
	}

	button:hover {
		background: var(--accent);
	}

	.md button {
		width: 36px;
		height: 36px;
		padding: 0;
	}

	.lg button {
		height: 48px;
		padding: 0 24px;
		font-size: 16px;
	}

	[role='listbox'] {
		position: absolute;
		top: calc(100% + 8px);
		right: 0;
		left: 0;
		z-index: 30;
		margin: 0;
		padding: 6px;
		list-style: none;
		border: 1px solid var(--border);
		border-radius: 14px;
		background: var(--paper-raised);
		box-shadow: var(--shadow-card);
	}

	[role='presentation'] {
		margin: 0 0 4px;
		padding: 0;
		list-style: none;
	}

	.group-label {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 8px 10px 4px;
		color: var(--accent-strong);
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	[role='group'] + [role='group'] {
		margin-top: 2px;
		padding-top: 4px;
		border-top: 1px solid var(--border);
	}

	[role='option'] {
		display: flex;
		align-items: center;
		min-height: 44px;
		padding: 6px 10px 6px 30px;
		border-radius: 10px;
		color: var(--ink);
		cursor: pointer;
	}

	[role='option'][aria-selected='true'],
	[role='option']:hover {
		background: var(--accent-soft);
	}

	.text {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.title {
		overflow: hidden;
		font-size: 15px;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	mark {
		background: none;
		color: var(--accent-strong);
		font-weight: 700;
	}

	.detail {
		color: var(--muted);
		font-size: 12px;
	}

	@media (max-width: 899px) {
		.md {
			height: 40px;
			padding-left: 12px;
			order: 3;
			flex: 0 0 100%;
			max-width: none;
			margin-inline: 0;
			min-width: 186px;
		}

		.md button {
			width: 32px;
			height: 32px;
		}

		.md [role='listbox'] {
			left: 0;
			right: 0;
		}
	}

	@media (max-width: 699px) {
		.lg {
			height: 52px;
			padding-left: 16px;
		}

		.lg label {
			gap: 10px;
		}

		input,
		.lg input {
			font-size: 16px;
		}

		.lg button {
			height: 40px;
			padding: 0 16px;
		}
	}
</style>