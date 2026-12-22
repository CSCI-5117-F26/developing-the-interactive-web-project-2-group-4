import type { LikeState } from '#lib/types/explore.ts';
import type {
	IngredientLine,
	KitchenAdjustments,
	KitchenRecipeChanges,
	RecipeFields,
	RecipePatch,
	VariationPatch
} from '#lib/types/recipe.ts';
import type { ProfileFields } from '#lib/types/profile.ts';
import type { SavedList } from '#lib/types/saved.ts';
import type { SearchSuggestion } from '#lib/types/search.ts';

export class ApiError extends Error {
	readonly status: number;
	constructor(status: number, message: string) {
		super(message);
		this.status = status;
	}
}

const KEEPALIVE_LIMIT = 60_000;

async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
	const body = typeof init.body === 'string' ? init.body : undefined;
	const response = await fetch(url, {
		...init,
		keepalive: body !== undefined && body.length < KEEPALIVE_LIMIT,
		headers: { 'content-type': 'application/json', ...init.headers }
	});
	if (!response.ok) {
		const data = (await response.json().catch(() => null)) as { message?: string } | null;
		throw new ApiError(response.status, data?.message ?? response.statusText);
	}
	return (response.status === 204 ? undefined : await response.json()) as T;
}

export function createRecipe(
	fields: RecipeFields,
	variation: VariationPatch
): Promise<{ url: string }> {
	return request('/api/recipes', {
		method: 'POST',
		body: JSON.stringify({
			...fields,
			cuisine: fields.cuisine.trim() || undefined,
			durationMinutes: fields.durationMinutes ?? undefined,
			variation
		})
	});
}

export function copyExploreRecipe(variationId: string): Promise<{ id: string; url: string }> {
	return request(`/api/explore/${variationId}/copy`, { method: 'POST', body: '{}' });
}

export function createVariation(recipeId: string): Promise<{ url: string }> {
	return request(`/api/recipes/${recipeId}/variations`, { method: 'POST', body: '{}' });
}

export async function deleteVariation(variationId: string): Promise<void> {
	await request(`/api/variations/${variationId}`, { method: 'DELETE' });
}

export async function saveVariation(variationId: string, patch: VariationPatch): Promise<void> {
	await request(`/api/variations/${variationId}`, { method: 'PATCH', body: JSON.stringify(patch) });
}

export async function saveRecipe(recipeId: string, patch: RecipePatch): Promise<void> {
	await request(`/api/recipes/${recipeId}`, { method: 'PATCH', body: JSON.stringify(patch) });
}

export async function saveBestVariation(recipeId: string, variationId: string): Promise<void> {
	await request(`/api/recipes/${recipeId}/best-variation`, {
		method: 'PUT',
		body: JSON.stringify({ variationId })
	});
}

export async function deleteRecipe(recipeId: string): Promise<void> {
	await request(`/api/recipes/${recipeId}`, { method: 'DELETE' });
}

export function searchIngredients(query: string, signal?: AbortSignal): Promise<string[]> {
	return request(`/api/ingredients?q=${encodeURIComponent(query)}`, { signal });
}

export function searchSuggestions(
	query: string,
	signal?: AbortSignal
): Promise<SearchSuggestion[]> {
	return request(`/api/search?q=${encodeURIComponent(query)}`, { signal });
}

export function importRecipeFromPhoto(photo: Blob): Promise<{ url: string }> {
	return uploadRecipePhoto('/api/recipes/import', photo);
}

/** Reads a recipe photo and adds it to an existing recipe as a new variation. */
export function importVariationFromPhoto(recipeId: string, photo: Blob): Promise<{ url: string }> {
	return uploadRecipePhoto(`/api/recipes/${recipeId}/variations/import`, photo);
}

async function uploadRecipePhoto(url: string, photo: Blob): Promise<{ url: string }> {
	const formData = new FormData();
	formData.append('image', photo, 'recipe.jpg');

	const response = await fetch(url, { method: 'POST', body: formData });
	if (!response.ok) {
		const data = (await response.json().catch(() => null)) as { message?: string } | null;
		throw new ApiError(response.status, data?.message ?? response.statusText);
	}
	return response.json();
}

export function adjustKitchenRecipe(
	recipeId: string,
	variationId: string,
	adjustments: KitchenAdjustments
) {
	return request<KitchenRecipeChanges>(`/api/kitchen/${recipeId}/${variationId}`, {
		method: 'POST',
		body: JSON.stringify(adjustments)
	});
}

export function findKitchenSwaps(
	recipeId: string,
	variationId: string,
	draft: KitchenRecipeChanges,
	ingredientIndex: number
) {
	return request<Omit<IngredientLine, 'id'>[]>(`/api/kitchen/${recipeId}/${variationId}/swaps`, {
		method: 'POST',
		body: JSON.stringify({ draft, ingredientIndex })
	});
}

export function saveKitchenDraft(
	recipeId: string,
	variationId: string,
	draftId: string,
	name: string,
	draft: KitchenRecipeChanges
) {
	return request<{ url: string }>(`/api/kitchen/${recipeId}/${variationId}/save`, {
		method: 'POST',
		body: JSON.stringify({ draftId, name, draft })
	});
}

export function setPosted(
	variationId: string,
	publicName: string | null
): Promise<{ posted: boolean }> {
	return request(
		`/api/variations/${variationId}/post`,
		publicName === null
			? { method: 'DELETE' }
			: { method: 'PUT', body: JSON.stringify({ publicName }) }
	);
}

export function setLike(variationId: string, liked: boolean): Promise<LikeState> {
	return request(`/api/explore/${variationId}/like`, { method: liked ? 'PUT' : 'DELETE' });
}

export async function setSaved(
	list: SavedList,
	variationId: string,
	saved: boolean
): Promise<void> {
	await request(`/api/saved/${list}/${variationId}`, { method: saved ? 'PUT' : 'DELETE' });
}

export function uploadProfilePicture(image: string): Promise<{ url: string }> {
	return request('/api/profile/image', { method: 'PUT', body: JSON.stringify({ image }) });
}

export async function saveProfile(fields: ProfileFields): Promise<void> {
	await request('/api/profile', { method: 'PUT', body: JSON.stringify(fields) });
}