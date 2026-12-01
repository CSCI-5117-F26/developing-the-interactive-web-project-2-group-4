import * as v from 'valibot';
import { COURSES, LIMITS, NUTRIENTS, UNITS } from '#lib/constants/recipe.ts';
import type { NutrientKey } from '#lib/types/recipe.ts';

const text = (max: number) => v.pipe(v.string(), v.maxLength(max));

const amount = v.pipe(v.number(), v.finite(), v.minValue(0), v.maxValue(LIMITS.quantity));

const IngredientLineSchema = v.strictObject({
	id: v.pipe(v.string(), v.minLength(1), v.maxLength(64)),
	name: text(LIMITS.ingredientName),
	quantity: amount,
	unit: v.picklist(UNITS)
});

const NutritionSchema = v.strictObject(
	Object.fromEntries(NUTRIENTS.map(({ key }) => [key, v.nullable(amount)])) as Record<
		NutrientKey,
		v.NullableSchema<typeof amount, undefined>
	>
);

const StepsSchema = v.pipe(v.array(text(LIMITS.step)), v.maxLength(LIMITS.steps));

const ImageSchema = v.nullable(
	v.pipe(
		v.string(),
		v.maxLength(LIMITS.image, 'The photo is too large.'),
		v.regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, 'Unsupported photo format.')
	)
);

export const VariationPatchSchema = v.partial(
	v.strictObject({
		name: text(LIMITS.shortText),
		cuisine: text(LIMITS.shortText),
		course: v.picklist(COURSES),
		duration: text(LIMITS.shortText),
		image: ImageSchema,
		notes: text(LIMITS.notes),
		nutrition: NutritionSchema,
		ingredients: v.pipe(v.array(IngredientLineSchema), v.maxLength(LIMITS.ingredients)),
		preparation: StepsSchema,
		procedure: StepsSchema
	})
);

export const RecipeTitleSchema = v.strictObject({
	title: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, 'Give the recipe a name.'),
		v.maxLength(LIMITS.title)
	)
});

export const NewVariationSchema = v.strictObject({
	copyFrom: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1)))
});