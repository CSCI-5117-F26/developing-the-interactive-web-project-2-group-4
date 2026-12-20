import * as v from 'valibot';
import { LIMITS, UNITS } from '#lib/constants/recipe.ts';

export const kitchenIngredientName = v.pipe(
	v.string(),
	v.trim(),
	v.minLength(1),
	v.maxLength(LIMITS.ingredientName)
);

export const kitchenIngredientSchema = v.object({
	name: kitchenIngredientName,
	quantity: v.pipe(v.number(), v.finite(), v.minValue(0), v.maxValue(LIMITS.quantity)),
	unit: v.picklist(UNITS)
});

const steps = v.pipe(
	v.array(v.pipe(v.string(), v.maxLength(LIMITS.step))),
	v.maxLength(LIMITS.steps)
);

export const kitchenDraftSchema = v.object({
	ingredients: v.pipe(v.array(kitchenIngredientSchema), v.maxLength(LIMITS.ingredients)),
	preparation: steps,
	procedure: steps,
	notes: v.pipe(v.string(), v.maxLength(LIMITS.notes))
});
