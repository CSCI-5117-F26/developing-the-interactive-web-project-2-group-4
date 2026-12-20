import { SAVED_LISTS } from '#lib/constants/saved.ts';
import type { SavedList } from '#lib/types/saved.ts';

export function isSavedList(value: string): value is SavedList {
	return (SAVED_LISTS as readonly string[]).includes(value);
}