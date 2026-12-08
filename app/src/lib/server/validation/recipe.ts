import * as v from 'valibot';
import { COURSES, DEFAULT_COURSE, LIMITS, NUTRIENTS, UNITS } from '#lib/constants/recipe.ts';
import type { NutrientKey } from '#lib/types/recipe.ts';

const text = (max: number) => v.pipe(v.string(), v.maxLength(max));

const requiredText = (max: number, message: string) =>
	v.pipe(v.string(), v.trim(), v.minLength(1, message), v.maxLength(max));

const amount = v.pipe(v.number(), v.finite(), v.minValue(0), v.maxValue(LIMITS.quantity));

const minutes = v.pipe(
	v.number(),
	v.integer(),
	v.minValue(1, 'Duration must be at least 1 minute.'),
	v.maxValue(LIMITS.durationMinutes)
);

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

const RecipeFieldsSchema = v.strictObject({
	title: requiredText(LIMITS.title, 'Give the recipe a name.'),
	cuisine: requiredText(LIMITS.shortText, 'Enter a cuisine.'),
	course: v.picklist(COURSES),
	durationMinutes: minutes
});

export const RecipePatchSchema = v.partial(RecipeFieldsSchema);

export const VariationPatchSchema = v.partial(
	v.strictObject({
		name: requiredText(LIMITS.shortText, 'Give the variation a name.'),
		image: ImageSchema,
		notes: text(LIMITS.notes),
		nutrition: NutritionSchema,
		ingredients: v.pipe(v.array(IngredientLineSchema), v.maxLength(LIMITS.ingredients)),
		preparation: StepsSchema,
		procedure: StepsSchema
	})
);

export const NewRecipeSchema = v.strictObject({
	...RecipeFieldsSchema.entries,
	cuisine: v.optional(RecipeFieldsSchema.entries.cuisine),
	durationMinutes: v.optional(minutes),
	course: v.optional(v.picklist(COURSES)),
	variation: v.optional(VariationPatchSchema)
});

export const NewVariationSchema = v.strictObject({
	copyFrom: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1)))
});

const clipped = (max: number) =>
	v.pipe(
		v.string(),
		v.trim(),
		v.transform((value) => value.slice(0, max))
	);

const clippedList = <T extends v.GenericSchema>(item: T, max: number) =>
	v.pipe(
		v.array(item),
		v.transform((list) => list.slice(0, max))
	);

export const ExtractedRecipeSchema = v.object({
	isRecipe: v.boolean(),
	title: clipped(LIMITS.title),
	cuisine: clipped(LIMITS.shortText),
	course: v.fallback(v.picklist(COURSES), DEFAULT_COURSE),
	durationMinutes: v.fallback(minutes, 30),
	ingredients: clippedList(
		v.object({
			name: clipped(LIMITS.ingredientName),
			quantity: v.fallback(amount, 0),
			unit: v.fallback(v.picklist(UNITS), 'pcs')
		}),
		LIMITS.ingredients
	),
	preparation: clippedList(clipped(LIMITS.step), LIMITS.steps),
	procedure: clippedList(clipped(LIMITS.step), LIMITS.steps),
	notes: clipped(LIMITS.notes)
});

export type ExtractedRecipe = v.InferOutput<typeof ExtractedRecipeSchema>;
