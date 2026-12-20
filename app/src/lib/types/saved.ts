import type { SAVED_LISTS } from '#lib/constants/saved.ts';

export type SavedList = (typeof SAVED_LISTS)[number];

export type SavedIds = Record<SavedList, string[]>;