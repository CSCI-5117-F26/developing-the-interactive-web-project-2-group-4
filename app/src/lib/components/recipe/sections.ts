import type { IconName } from '#lib/components/ui/icons.ts';

export type SectionId = 'ingredients' | 'preparation' | 'procedure' | 'nutrition' | 'notes';

export interface Section {
	id: SectionId;
	label: string;
	navLabel: string;
	icon: IconName;
}

export const SECTIONS: readonly Section[] = [
	{ id: 'ingredients', label: 'Ingredients', navLabel: 'Ingredients', icon: 'list' },
	{ id: 'preparation', label: 'Preparation', navLabel: 'Prep', icon: 'knife' },
	{ id: 'procedure', label: 'Procedure', navLabel: 'Steps', icon: 'pot' },
	{ id: 'nutrition', label: 'Nutritional value', navLabel: 'Nutrition', icon: 'nutrition' },
	{ id: 'notes', label: 'Notes', navLabel: 'Notes', icon: 'notes' }
];

const pick = (...ids: SectionId[]) =>
	ids.map((id) => SECTIONS.find((section) => section.id === id)).filter((section) => !!section);

export const DETAIL_SECTIONS = pick('notes', 'nutrition');

export const COOKING_SECTIONS = pick('ingredients', 'preparation', 'procedure');