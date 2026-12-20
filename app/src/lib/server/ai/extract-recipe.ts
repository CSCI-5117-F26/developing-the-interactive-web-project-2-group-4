
import { GEMINI_API_KEY } from '$app/env/private';
import { ApiError, GoogleGenAI, Type, type Schema } from '@google/genai';
import { error } from '@sveltejs/kit';
import * as v from 'valibot';
import { COURSES, UNITS } from '#lib/constants/recipe.ts';
import { ExtractedRecipeSchema, type ExtractedRecipe } from '#lib/server/validation/recipe.ts';

export const MODEL = 'gemini-3.5-flash-lite';
const ATTEMPTS = 3;
const TIMEOUT_MS = 45_000;

function isBusy(err: unknown): boolean {
	return err instanceof ApiError && (err.status === 503 || err.status === 429);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let client: GoogleGenAI | undefined;

export function getClient(): GoogleGenAI {
	if (!GEMINI_API_KEY) throw new Error('Set GEMINI_API_KEY in app/.env.');
	client ??= new GoogleGenAI({ apiKey: GEMINI_API_KEY });
	return client;
}

const PROMPT = `You are reading a photo or screenshot of a cooking recipe.
Extract it into the JSON format you were given.

Rules:
- Copy the recipe faithfully. Do not invent ingredients, amounts or steps.
- Ignore ads, comments, buttons and anything that is not part of the recipe.
- If a part is unreadable, write [unreadable] in its place.
- isRecipe: false if the image does not contain a recipe; then leave the other fields empty.
- title: the recipe's name.
- cuisine: e.g. "Italian" or "Indian". If it is not stated, give your best short guess.
- course: pick the closest option.
- durationMinutes: total time in minutes. If it is not stated, estimate it from the steps.
- ingredients: one entry per ingredient.
  - name: only the ingredient itself, in a few words, without the amount
    (e.g. "flour", "dried figs", "red sandalwood"). Leave out how it is prepared
    ("minced", "softened", "dissolved in 2 tbsp water"); put that in a preparation
    step instead (e.g. "Mince the dried figs."). List combined items such as
    "salt & pepper" as separate ingredients.
  - quantity: a number; convert fractions (1/2 -> 0.5). Use 0 if no amount is given.
  - unit: one of the allowed units. Convert other units to the closest allowed one
    and convert the quantity with it (e.g. 8 oz -> 227 g, 1 lb -> 454 g).
    For countable items (eggs, cloves, onions) use "pcs".
- preparation: steps done before cooking (chopping, soaking, marinating, preheating),
  one per entry. Empty list if there are none.
- procedure: the cooking steps in order, one per entry, without step numbers.
- notes: servings, tips, storage or anything else useful. Empty string if none.`;

export const RESPONSE_SCHEMA: Schema = {
	type: Type.OBJECT,
	properties: {
		isRecipe: { type: Type.BOOLEAN },
		title: { type: Type.STRING },
		cuisine: { type: Type.STRING },
		course: { type: Type.STRING, enum: [...COURSES] },
		durationMinutes: { type: Type.INTEGER },
		ingredients: {
			type: Type.ARRAY,
			items: {
				type: Type.OBJECT,
				properties: {
					name: { type: Type.STRING },
					quantity: { type: Type.NUMBER },
					unit: { type: Type.STRING, enum: [...UNITS] }
				},
				required: ['name', 'quantity', 'unit']
			}
		},
		preparation: { type: Type.ARRAY, items: { type: Type.STRING } },
		procedure: { type: Type.ARRAY, items: { type: Type.STRING } },
		notes: { type: Type.STRING }
	},
	required: [
		'isRecipe', 'title', 'cuisine', 'course', 'durationMinutes',
		'ingredients', 'preparation', 'procedure', 'notes'
	]
};

async function generate(image: { mimeType: string; base64: string }): Promise<string | undefined> {
	const abortSignal = AbortSignal.timeout(TIMEOUT_MS);
	for (let attempt = 1; ; attempt++) {
		try {
			const response = await getClient().models.generateContent({
				model: MODEL,
				contents: [
					{
						role: 'user',
						parts: [
							{ inlineData: { mimeType: image.mimeType, data: image.base64 } },
							{ text: PROMPT }
						]
					}
				],
				config: {
					responseMimeType: 'application/json',
					responseSchema: RESPONSE_SCHEMA,
					abortSignal
				}
			});
			return response.text;
		} catch (err) {
			if (!isBusy(err) || attempt >= ATTEMPTS) throw err;
			console.warn(`Gemini ${MODEL} busy (attempt ${attempt}/${ATTEMPTS}).`);
			// Wait 1 s, then 2 s, before trying again.
			await sleep(1000 * 2 ** (attempt - 1));
		}
	}
}

export async function extractRecipe(image: {
	mimeType: string;
	base64: string;
}): Promise<ExtractedRecipe> {
	let raw: string | undefined;
	try {
		raw = await generate(image);
	} catch (err) {
		console.error('Gemini error:', err);
		if (isBusy(err)) {
			error(503, 'Gemini is busy right now. Please wait a minute and try again.');
		}
		if (err instanceof Error && (err.name === 'AbortError' || err.name === 'TimeoutError')) {
			error(504, 'Reading the recipe took too long. Please try again.');
		}
		error(502, 'The AI request failed. Please try again.');
	}

	let parsed: unknown;
	try {
		parsed = JSON.parse(raw ?? '');
	} catch {
		error(502, "Couldn't read that recipe. Try a clearer photo.");
	}

	const result = v.safeParse(ExtractedRecipeSchema, parsed);
	if (!result.success) {
		console.error('Unexpected Gemini output:', v.summarize(result.issues));
		error(502, "Couldn't read that recipe. Try a clearer photo.");
	}
	if (!result.output.isRecipe) error(422, "That image doesn't look like a recipe.");

	return result.output;
}