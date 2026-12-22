import { goto } from '$app/navigation';
import { createContext } from 'svelte';
import { createRecipe, saveRecipe, saveVariation } from './api.ts';
import { toasts } from './toast.svelte.ts';
import { Autosaver, combineStatus, type SaveStatus } from './autosave.svelte.ts';
import type {
	IngredientLine,
	NutrientKey,
	RecipeData,
	RecipeFields,
	RecipePatch,
	StepKind,
	VariationContent,
	VariationData,
	VariationPatch
} from '#lib/types/recipe.ts';
import { formatQuantity, parseQuantity } from '#lib/utils/quantity.ts';
import { createIngredientLine } from '#lib/utils/recipe.ts';

export class RecipeEditor {
	recipe: RecipeData;
	variation: VariationData;
	editing = $state(false);
	draftSaving = $state(false);
	draftError = $state('');
	scale = $state(1);

	#variationSaver: Autosaver<VariationPatch>;
	#recipeSaver: Autosaver<RecipePatch>;

	constructor(
		recipe: RecipeData,
		variation: VariationData,
		readonly draft = false,
		readonly viewOnly = false,
		startEditing = false
	) {
		this.editing = !viewOnly && (draft || startEditing);
		this.recipe = $state(recipe);
		this.variation = $state(variation);
		this.#variationSaver = new Autosaver((patch) => saveVariation(this.variation.id, patch));
		this.#recipeSaver = new Autosaver((patch) => saveRecipe(this.recipe.id, patch));
	}

	get saveStatus(): SaveStatus {
		return combineStatus(this.#variationSaver.status, this.#recipeSaver.status);
	}

	flush() {
		return Promise.all([this.#variationSaver.flush(), this.#recipeSaver.flush()]);
	}

	async saveDraft() {
		if (!this.draft || this.draftSaving) return;
		const { title, cuisine, course, durationMinutes } = $state.snapshot(this.recipe);
		if (!title.trim()) {
			this.draftError = 'Give the recipe a name.';
			return;
		}

		const { name, image, notes, nutrition, ingredients, preparation, procedure } = $state.snapshot(
			this.variation
		);
		this.draftError = '';
		this.draftSaving = true;
		this.editing = false;
		try {
			const { url } = await createRecipe(
				{ title, cuisine, course, durationMinutes },
				{
					name: name.trim() || undefined,
					image,
					notes,
					nutrition,
					ingredients,
					preparation,
					procedure
				}
			);
			toasts.show('recipeSaved');
			await goto(url);
		} catch (error) {
			this.draftError = error instanceof Error ? error.message : 'Could not save the recipe.';
		} finally {
			this.draftSaving = false;
			this.editing = true;
		}
	}

	toggleEditing() {
		if (this.viewOnly) return;
		this.editing = !this.editing;
		if (!this.editing) void this.flush();
	}

	setRecipe<K extends keyof RecipeFields>(key: K, value: RecipeFields[K]) {
		(this.recipe as RecipeFields)[key] = value;
		if (this.draft) return;
		const saved = savableRecipeValue(key, value);
		if (saved !== undefined) this.#recipeSaver.queue({ [key]: saved });
	}

	set<K extends keyof VariationContent>(key: K, value: VariationContent[K]) {
		(this.variation as VariationContent)[key] = value;
		if (key === 'name' && !(value as string).trim()) return;
		this.#commit(key);
	}

	setNutrient(key: NutrientKey, value: number | null) {
		this.variation.nutrition[key] = value;
		this.#commit('nutrition');
	}

	displayQuantity(line: IngredientLine): string {
		return formatQuantity(line.quantity * this.scale);
	}

	addIngredient() {
		this.variation.ingredients.push(createIngredientLine());
		this.#commit('ingredients');
	}

	updateIngredient(id: string, changes: Partial<Omit<IngredientLine, 'id'>>) {
		const line = this.variation.ingredients.find((item) => item.id === id);
		if (!line) return;
		Object.assign(line, changes);
		this.#commit('ingredients');
	}

	setDisplayedQuantity(id: string, text: string): boolean {
		const value = parseQuantity(text);
		if (value === null) return false;
		this.updateIngredient(id, { quantity: value / this.scale });
		return true;
	}

	removeIngredient(id: string) {
		this.variation.ingredients = this.variation.ingredients.filter((item) => item.id !== id);
		this.#commit('ingredients');
	}

	addStep(kind: StepKind) {
		this.variation[kind].push('');
		this.#commit(kind);
	}

	updateStep(kind: StepKind, index: number, text: string) {
		this.variation[kind][index] = text;
		this.#commit(kind);
	}

	removeStep(kind: StepKind, index: number) {
		this.variation[kind].splice(index, 1);
		this.#commit(kind);
	}

	#commit(key: keyof VariationContent) {
		if (this.draft) return;
		this.#variationSaver.queue({ [key]: $state.snapshot(this.variation[key]) });
	}
}

function savableRecipeValue<K extends keyof RecipeFields>(
	key: K,
	value: RecipeFields[K]
): RecipeFields[K] | undefined {
	if (typeof value === 'string') {
		const trimmed = value.trim();
		return key === 'course' || trimmed ? (trimmed as RecipeFields[K]) : undefined;
	}
	if (key === 'durationMinutes') {
		return Number.isInteger(value) && (value as number) >= 1 ? value : undefined;
	}
	return value;
}

export const [getRecipeEditor, setRecipeEditor] = createContext<RecipeEditor>();
