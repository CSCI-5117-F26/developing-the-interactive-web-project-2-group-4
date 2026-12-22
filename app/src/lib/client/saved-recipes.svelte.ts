import { createContext } from 'svelte';
import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import type { SavedIds, SavedList } from '#lib/types/saved.ts';
import { setSaved } from './api.ts';
import { type ToastKey, toasts } from './toast.svelte.ts';

const SAVED_TOASTS: Record<SavedList, { added: ToastKey; removed: ToastKey }> = {
	favorites: { added: 'starred', removed: 'unstarred' },
	tryLater: { added: 'tryLaterAdded', removed: 'tryLaterRemoved' }
};

const keyOf = (list: SavedList, variationId: string) => `${list}:${variationId}`;

export class SavedRecipes {
	readonly #lists: Record<SavedList, SvelteSet<string>>;
	readonly #pending = new SvelteSet<string>();
	readonly #errors = new SvelteMap<string, string>();

	constructor(initial: SavedIds) {
		this.#lists = {
			favorites: new SvelteSet(initial.favorites),
			tryLater: new SvelteSet(initial.tryLater)
		};
	}

	has(list: SavedList, variationId: string): boolean {
		return this.#lists[list].has(variationId);
	}

	isPending(list: SavedList, variationId: string): boolean {
		return this.#pending.has(keyOf(list, variationId));
	}

	errorFor(list: SavedList, variationId: string): string {
		return this.#errors.get(keyOf(list, variationId)) ?? '';
	}

	async toggle(list: SavedList, variationId: string): Promise<void> {
		const key = keyOf(list, variationId);
		if (this.#pending.has(key)) return;

		const ids = this.#lists[list];
		const save = !ids.has(variationId);
		const apply = (saved: boolean) => (saved ? ids.add(variationId) : ids.delete(variationId));

		apply(save);
		this.#pending.add(key);
		this.#errors.delete(key);
		try {
			await setSaved(list, variationId, save);
			toasts.show(save ? SAVED_TOASTS[list].added : SAVED_TOASTS[list].removed);
		} catch (error) {
			apply(!save);
			this.#errors.set(
				key,
				error instanceof Error ? error.message : 'Could not update your list.'
			);
		} finally {
			this.#pending.delete(key);
		}
	}
}

export const [getSavedRecipes, setSavedRecipes] = createContext<SavedRecipes>();