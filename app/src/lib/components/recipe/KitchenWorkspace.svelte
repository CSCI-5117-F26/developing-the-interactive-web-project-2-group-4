<script lang="ts">
	import { goto } from '$app/navigation';
	import { asset } from '$app/paths';
	import { tick } from 'svelte';
	import { adjustKitchenRecipe, findKitchenSwaps, saveKitchenDraft } from '#lib/client/api.ts';
	import AppHeader from '#lib/components/layout/AppHeader.svelte';
	import NotebookPage from '#lib/components/notebook/NotebookPage.svelte';
	import EditToggle from '#lib/components/ui/EditToggle.svelte';
	import IngredientNameInput from './IngredientNameInput.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { LIMITS, UNITS } from '#lib/constants/recipe.ts';
	import type {
		IngredientLine,
		KitchenRecipeChanges,
		RecipeData,
		VariationData
	} from '#lib/types/recipe.ts';
	import { formatQuantity, parseQuantity } from '#lib/utils/quantity.ts';
	import { escapeRegExp } from '#lib/utils/text.ts';

	interface Props {
		recipe: RecipeData;
		variation: VariationData;
		user: { name: string; image: string | null };
	}

	let { recipe, variation, user }: Props = $props();

	const tastes = ['Spice', 'Sweetness', 'Bitterness', 'Sourness', 'Saltiness'] as const;
	const dialColors = ['#c74d26', '#b67b34', '#9475a8', '#729353', '#4f8796'];
	const jarColors = ['#d98670', '#d9a34e', '#82a471', '#9a81ad'];
	const nutrients = ['Protein', 'Carbs', 'Fat', 'Cholesterol'] as const;
	const multipliers = [0.2, 0.25, 0.33, 0.5, 0.67, 1, 1.5, 2, 3, 4, 5];
	const neutral = multipliers.indexOf(1);
	const editableQuantity = new Intl.NumberFormat('en-US', {
		useGrouping: false,
		maximumSignificantDigits: 21
	});
	let instructions = $state('');
	let taste = $state({
		Spice: neutral,
		Sweetness: neutral,
		Bitterness: neutral,
		Sourness: neutral,
		Saltiness: neutral
	});
	let nutrition = $state({ Protein: neutral, Carbs: neutral, Fat: neutral, Cholesterol: neutral });
	let servings = $state(1);
	type Swap = Omit<IngredientLine, 'id'>;
	let substitutions = $state<Record<number, Swap>>({});
	let keptSwaps = $state<string[]>([]);
	let swapDialog = $state<HTMLDialogElement>();
	let swapIndex = $state<number>();
	let swapOptions = $state<Swap[]>([]);
	let swapLoading = $state(false);
	let swapError = $state('');
	let swapStatus = $state('');
	let adjustedRecipe = $state<KitchenRecipeChanges>();
	let changeSummary = $state('');
	const stepGroups = [
		{ key: 'preparation', title: 'Preparation' },
		{ key: 'procedure', title: 'Steps' }
	] as const;
	let edits = $state<{
		ingredients: (Omit<Swap, 'quantity'> & { id: string; amount: string })[];
		preparation: string[];
		procedure: string[];
	}>();
	let editError = $state('');
	let changesHeading = $state<HTMLHeadingElement>();
	let ingredientsHeading = $state<HTMLHeadingElement>();
	const baseDraft = $derived(
		adjustedRecipe ?? {
			ingredients: variation.ingredients
				.filter(({ name }) => name.trim())
				.map(({ name, quantity, unit }) => ({ name, quantity, unit })),
			preparation: variation.preparation,
			procedure: variation.procedure,
			notes: variation.notes
		}
	);
	const workingDraft = $derived.by(() => {
		const replacements = new Map<string, string>();
		for (const [index, swap] of Object.entries(substitutions)) {
			const name = baseDraft.ingredients[Number(index)].name.toLowerCase();
			if (baseDraft.ingredients.filter((line) => line.name.toLowerCase() === name).length === 1) {
				replacements.set(name, swap.name);
			}
		}
		const pattern = replacements.size
			? new RegExp(
					`(?<![\\p{L}\\p{N}])(?:${[...replacements.keys()]
						.sort((a, b) => b.length - a.length)
						.map(escapeRegExp)
						.join('|')})(?![\\p{L}\\p{N}])`,
					'giu'
				)
			: null;
		const updateSteps = (steps: string[]) =>
			pattern
				? steps.map((step) =>
						step.replace(pattern, (name) => replacements.get(name.toLowerCase()) ?? name)
					)
				: steps;
		return {
			...baseDraft,
			ingredients: baseDraft.ingredients.map((line, index) => substitutions[index] ?? line),
			preparation: updateSteps(baseDraft.preparation),
			procedure: updateSteps(baseDraft.procedure)
		};
	});
	const swapTarget = $derived(
		swapIndex === undefined ? undefined : workingDraft.ingredients[swapIndex]
	);
	const ingredientRows = $derived.by(() => {
		const originals = [...variation.ingredients];
		return workingDraft.ingredients.map((displayed, index) => {
			const match = originals.findIndex(
				(original) =>
					original.name.trim().toLowerCase() === displayed.name.trim().toLowerCase() &&
					original.quantity === displayed.quantity &&
					(original.quantity === 0 || original.unit === displayed.unit)
			);
			if (match !== -1) originals.splice(match, 1);
			return { index, displayed, changed: match === -1 };
		});
	});
	const cookingSections = $derived([
		{ title: 'Preparation', steps: compareSteps(variation.preparation, workingDraft.preparation) },
		{ title: 'Steps', steps: compareSteps(variation.procedure, workingDraft.procedure) }
	]);

	function compareSteps(original: string[], updated = original) {
		const remaining = original.map((step) => step.trim());
		return updated.map((text) => {
			const index = remaining.indexOf(text.trim());
			if (index !== -1) remaining.splice(index, 1);
			return { text, changed: index === -1 };
		});
	}
	let generating = $state(false);
	let generationError = $state('');
	let saveDialog = $state<HTMLDialogElement>();
	let variationName = $state('');
	let saving = $state(false);
	let saveError = $state('');
	let saveId: string | undefined;
	const busy = $derived(saving || generating || swapLoading);
	const hasChanges = $derived(Boolean(adjustedRecipe) || Object.keys(substitutions).length > 0);

	function toggleEditing() {
		if (busy) return;
		if (edits) {
			commitEdits();
			return;
		}
		editError = '';
		edits = {
			ingredients: workingDraft.ingredients.map(({ name, quantity, unit }) => ({
				id: crypto.randomUUID(),
				name,
				amount: quantity ? editableQuantity.format(quantity) : '',
				unit
			})),
			preparation: [...workingDraft.preparation],
			procedure: [...workingDraft.procedure]
		};
	}

	function commitEdits() {
		if (!edits) return true;

		const ingredients: Swap[] = [];
		for (const line of edits.ingredients) {
			const name = line.name.trim();
			const quantity = parseQuantity(line.amount);
			if (quantity === null || quantity > LIMITS.quantity || (!name && quantity > 0)) {
				editError = 'Give each measured ingredient a name and enter a valid quantity.';
				return false;
			}
			if (name) ingredients.push({ name, quantity, unit: line.unit });
		}
		const current = $state.snapshot(workingDraft);
		const next = {
			...current,
			ingredients,
			preparation: edits.preparation.map((step) => step.trim()).filter(Boolean),
			procedure: edits.procedure.map((step) => step.trim()).filter(Boolean)
		};

		if (JSON.stringify(current) !== JSON.stringify(next)) {
			const currentNames = new Set(current.ingredients.map(({ name }) => name.toLowerCase()));
			const nextNames = new Set(ingredients.map(({ name }) => name.toLowerCase()));
			keptSwaps = [
				...new Set([
					...keptSwaps,
					...Object.values(substitutions).map(({ name }) => name),
					...ingredients
						.filter(({ name }) => !currentNames.has(name.toLowerCase()))
						.map(({ name }) => name)
				])
			].filter((name) => nextNames.has(name.toLowerCase()));
			adjustedRecipe = next;
			substitutions = {};
			saveId = undefined;
			changeSummary = '';
		}
		edits = undefined;
		editError = '';
		return true;
	}

	function openSave() {
		if (busy || !commitEdits() || !hasChanges) return;
		variationName ||= `${variation.name.slice(0, LIMITS.shortText - 10)} (Kitchen)`;
		saveError = '';
		saveDialog?.showModal();
	}

	async function saveVariation(event: SubmitEvent) {
		event.preventDefault();
		if (busy || !variationName.trim()) return;
		saving = true;
		saveError = '';
		saveId ??= crypto.randomUUID().replaceAll('-', '').slice(0, 24);
		try {
			const { url } = await saveKitchenDraft(
				recipe.id,
				variation.id,
				saveId,
				variationName.trim(),
				$state.snapshot(workingDraft)
			);
			await goto(url);
		} catch (error) {
			saveError = error instanceof Error ? error.message : 'Could not save the variation.';
		} finally {
			saving = false;
		}
	}
	const presets = [
		{ label: 'Turn up the heat', group: 'taste', key: 'Spice', multiplier: 2 },
		{ label: 'Less sweet', group: 'taste', key: 'Sweetness', multiplier: 0.5 },
		{ label: 'More protein', group: 'nutrition', key: 'Protein', multiplier: 1.5 }
	] as const;

	async function loadSwaps(index: number) {
		if (busy) return;
		swapIndex = index;
		swapOptions = [];
		swapError = '';
		swapLoading = true;
		try {
			swapOptions = await findKitchenSwaps(
				recipe.id,
				variation.id,
				$state.snapshot(workingDraft),
				index
			);
		} catch (error) {
			swapError = error instanceof Error ? error.message : 'Could not find ingredient swaps.';
			return;
		} finally {
			swapLoading = false;
		}
		await tick();
		swapDialog?.showModal();
	}

	function displayAmount(quantity: number, unit: string) {
		if (!quantity) return '';
		const amount = quantity < 0.005 ? String(quantity) : formatQuantity(quantity);
		return `${amount} ${unit} `;
	}

	function applySwap(swap: Swap) {
		if (swapIndex === undefined || !swapTarget) return;
		swapStatus = `Replaced ${swapTarget.name} with ${swap.name}.`;
		substitutions[swapIndex] = swap;
		saveId = undefined;
		swapDialog?.close();
	}

	async function modifyRecipe(event: SubmitEvent) {
		event.preventDefault();
		if (busy || !commitEdits()) return;
		generating = true;
		const currentNames = new Set(workingDraft.ingredients.map(({ name }) => name.toLowerCase()));
		const keepIngredients = [
			...new Set([
				...keptSwaps.filter((name) => currentNames.has(name.toLowerCase())),
				...Object.values(substitutions).map(({ name }) => name)
			])
		];
		generationError = '';
		try {
			adjustedRecipe = await adjustKitchenRecipe(recipe.id, variation.id, {
				draft: $state.snapshot(workingDraft),
				keepIngredients,
				servings,
				targets: [...Object.entries(taste), ...Object.entries(nutrition)]
					.filter(([, index]) => index !== neutral)
					.map(([label, index]) => `${label} ${multipliers[index]}×`),
				instructions: instructions.trim()
			});
			changeSummary = adjustedRecipe.notes;
			keptSwaps = keepIngredients;
			substitutions = {};
			saveId = undefined;
			servings = 1;
			for (const label of tastes) taste[label] = neutral;
			for (const label of nutrients) nutrition[label] = neutral;
			instructions = '';
			await tick();
			(changesHeading ?? ingredientsHeading)?.focus();
		} catch (error) {
			generationError = error instanceof Error ? error.message : 'Could not modify the recipe.';
		} finally {
			generating = false;
		}
	}
</script>

<svelte:head>
	<title>{recipe.title} · Kitchen</title>
</svelte:head>

{#snippet header()}
	<AppHeader {user} />
{/snippet}

<div class="desk">
	<NotebookPage {header} lined={false}>
		<div class="kitchen">
			<div class="masthead">
				<div>
					<p class="eyebrow">The Kitchen</p>
					<h1>What’s cooking, chef?</h1>
				</div>
				<a href="/kitchen" class="import-link"><Icon name="back" size={16} /> Import a recipe</a>
			</div>
			<main>
				<article>
					<div class="recipe-heading">
						<img class="pot" src={asset('kitchen-pot.png')} alt="" width="172" height="172" />
						<div>
							<h2>{recipe.title}</h2>
							<p class="variation">{variation.name}</p>
							<ul class="metadata" aria-label="Recipe details">
								{#if recipe.cuisine}<li>{recipe.cuisine}</li>{/if}
								<li>{recipe.course}</li>
								{#if recipe.durationMinutes}<li>{recipe.durationMinutes} min</li>{/if}
							</ul>
						</div>
					</div>
					<div class="editor-actions">
						{#if edits}
							<button
								class="chip"
								type="button"
								onclick={() => {
									edits = undefined;
									editError = '';
								}}
							>
								Cancel edits
							</button>
						{/if}
						<EditToggle
							editing={Boolean(edits)}
							ontoggle={toggleEditing}
							subject="Kitchen draft"
							size="sm"
							disabled={busy}
						/>
					</div>
					{#if editError}<p class="error" role="alert">{editError}</p>{/if}
					{#if changeSummary}
						<section class="change-summary">
							<h2 bind:this={changesHeading} tabindex="-1">What changed</h2>
							<p>{changeSummary}</p>
						</section>
					{/if}

					{#if edits}
						<section data-editing="true">
							<h2>Ingredients</h2>
							<p class="hint catalog-hint">Use ingredient names from the catalog suggestions.</p>
							{#each edits.ingredients as line, index (line.id)}
								<div class="ingredient-edit">
									<IngredientNameInput
										value={line.name}
										label={`Ingredient ${index + 1}`}
										readonly={busy}
										onchange={(name) => (line.name = name)}
									/>
									<input
										class="field amount-input"
										aria-label="Quantity for ingredient {index + 1}"
										inputmode="decimal"
										placeholder="Qty"
										bind:value={line.amount}
									/>
									<select
										class="field unit-input"
										aria-label="Unit for ingredient {index + 1}"
										bind:value={line.unit}
									>
										{#each UNITS as unit (unit)}<option value={unit}>{unit}</option>{/each}
									</select>
									<button
										class="chip"
										type="button"
										aria-label="Remove ingredient {index + 1}"
										onclick={() => edits?.ingredients.splice(index, 1)}
									>
										<Icon name="trash" size={16} />
									</button>
								</div>
							{/each}
							<button
								class="text-action add-line"
								type="button"
								disabled={edits.ingredients.length >= LIMITS.ingredients}
								onclick={() =>
									edits?.ingredients.push({
										id: crypto.randomUUID(),
										name: '',
										amount: '',
										unit: 'pcs'
									})}
							>
								<Icon name="plus" size={16} /> Add ingredient
							</button>
						</section>
						{#each stepGroups as group (group.key)}
							<section data-editing="true">
								<h2>{group.title}</h2>
								{#each edits[group.key] as _, index}
									<div class="step-edit">
										<textarea
											class="field"
											rows="2"
											maxlength={LIMITS.step}
											aria-label="{group.title} step {index + 1}"
											bind:value={edits[group.key][index]}></textarea>
										<button
											class="chip"
											type="button"
											aria-label="Remove {group.title.toLowerCase()} step {index + 1}"
											onclick={() => edits?.[group.key].splice(index, 1)}
										>
											<Icon name="trash" size={16} />
										</button>
									</div>
								{/each}
								<button
									class="text-action add-line"
									type="button"
									disabled={edits[group.key].length >= LIMITS.steps}
									onclick={() => edits?.[group.key].push('')}
								>
									<Icon name="plus" size={16} /> Add step
								</button>
							</section>
						{/each}
					{:else}
						<section>
							<h2 bind:this={ingredientsHeading} tabindex="-1">Ingredients</h2>
							{#if ingredientRows.length}
								<ol>
									{#each ingredientRows as { index, displayed, changed } (index)}
										{@const loading = swapLoading && swapIndex === index}
										<li class:changed>
											<div class="ingredient">
												<span class="ingredient-info">
													<span>{displayed.name}</span>
													{#if displayed.quantity}
														<span class="amount">
															{displayAmount(displayed.quantity, displayed.unit)}
														</span>
													{/if}
												</span>
												{#if substitutions[index]}
													<button
														type="button"
														class="chip"
														disabled={busy}
														aria-label="Undo swap for {displayed.name}"
														onclick={() => {
															delete substitutions[index];
															saveId = undefined;
															swapStatus = `Restored ${baseDraft.ingredients[index].name}.`;
														}}
													>
														Undo
													</button>
												{/if}
												<button
													type="button"
													class="chip"
													aria-label={loading
														? `Finding swaps for ${displayed.name}`
														: `Find a swap for ${displayed.name}`}
													aria-busy={loading}
													disabled={busy}
													onclick={() => loadSwaps(index)}
												>
													{#if loading}<span class="spinner" aria-hidden="true"></span>{/if}
													{loading ? 'Finding swaps…' : 'Find a swap'}
												</button>
											</div>
										</li>
									{/each}
								</ol>
							{:else}
								<p class="empty">No ingredients yet.</p>
							{/if}
							<p class="visually-hidden" role="status">{swapStatus}</p>
							{#if swapError}<p class="error" role="alert">{swapError}</p>{/if}
						</section>

						{#each cookingSections as section (section.title)}
							<section>
								<h2>{section.title}</h2>
								{#if section.steps.length}
									<ol>
										{#each section.steps as step}
											<li class:changed={step.changed}>{step.text}</li>
										{/each}
									</ol>
								{:else}
									<p class="empty">No {section.title.toLowerCase()} listed.</p>
								{/if}
							</section>
						{/each}
					{/if}
				</article>

				<aside class="taste" aria-labelledby="taste-heading">
					<h2 id="taste-heading">Taste</h2>
					<p>Slide a dial to adjust.</p>
					<div class="dials">
						{#each tastes as label, index (label)}
							<label class="dial" style:--dial-color={dialColors[index]}>
								<span class="knob" style:--angle={`${(taste[label] - neutral) * 25}deg`}>
									<span class="indicator" aria-hidden="true"></span>
									<input
										type="range"
										min="0"
										max={multipliers.length - 1}
										bind:value={taste[label]}
										disabled={busy}
										aria-label={label}
										aria-valuetext={`${multipliers[taste[label]]} times`}
									/>
								</span>
								<span>{label}</span>
								<span class="reading">{multipliers[taste[label]]}×</span>
							</label>
						{/each}
					</div>
					<div class="chips" role="group" aria-label="Quick adjustments">
						{#each presets as preset (preset.label)}
							{@const index = multipliers.indexOf(preset.multiplier)}
							<button
								type="button"
								class="chip"
								disabled={busy}
								aria-pressed={(preset.group === 'taste'
									? taste[preset.key]
									: nutrition[preset.key]) === index}
								onclick={() => {
									if (preset.group === 'taste') {
										taste[preset.key] = taste[preset.key] === index ? neutral : index;
									} else {
										nutrition[preset.key] = nutrition[preset.key] === index ? neutral : index;
									}
								}}
							>
								{preset.label}
							</button>
						{/each}
					</div>
				</aside>

				<form class="adjustments" onsubmit={modifyRecipe}>
					<fieldset class="control-card">
						<legend>Servings</legend>
						<div class="counter">
							<button
								type="button"
								aria-label="Decrease servings"
								disabled={busy || servings <= 1}
								onclick={() => servings--}
							>
								−
							</button>
							<output aria-label="Servings">{servings}</output>
							<button
								type="button"
								aria-label="Increase servings"
								disabled={busy || servings >= 99}
								onclick={() => servings++}
							>
								+
							</button>
						</div>
						<p class="hint">1 uses the original recipe quantities.</p>
					</fieldset>

					<fieldset class="control-card">
						<legend>Nutrition targets</legend>
						<div class="jars">
							{#each nutrients as label, index (label)}
								<label class="jar-control" style:--jar-color={jarColors[index]}>
									<span
										class="jar"
										aria-hidden="true"
										style:--fill={`${15 + nutrition[label] * 7}%`}
									></span>
									<span>{label}</span>
									<span class="reading">{multipliers[nutrition[label]]}×</span>
									<input
										type="range"
										min="0"
										max={multipliers.length - 1}
										bind:value={nutrition[label]}
										disabled={busy}
										aria-label={label}
										aria-valuetext={`${multipliers[nutrition[label]]} times`}
									/>
								</label>
							{/each}
						</div>
					</fieldset>

					<label class="instructions">
						<span>Additional instructions</span>
						<textarea bind:value={instructions} disabled={busy} rows="3" maxlength={LIMITS.notes}
						></textarea>
					</label>
					<button type="submit" class="primary" disabled={busy}>
						{generating ? 'Modifying…' : 'Modify recipe'}
					</button>
					<button
						type="button"
						class="chip save-button"
						disabled={busy || (!hasChanges && !edits)}
						onclick={openSave}
					>
						Save as new variation
					</button>
					<p class="hint" role="status">
						{generating ? 'Modifying your recipe.' : adjustedRecipe ? 'Recipe updated.' : ''}
					</p>
					{#if generationError}<p class="error" role="alert">{generationError}</p>{/if}
				</form>
			</main>
		</div>
	</NotebookPage>
</div>

<dialog bind:this={swapDialog} aria-labelledby="swaps-title">
	<h2 id="swaps-title">Swaps for {swapTarget?.name}</h2>
	{#if swapOptions.length}
		<ul class="swap-options">
			{#each swapOptions as swap (swap.name)}
				<li>
					<button type="button" class="chip" onclick={() => applySwap(swap)}>
						{displayAmount(swap.quantity, swap.unit)}{swap.name}
					</button>
				</li>
			{/each}
		</ul>
	{:else}
		<p>No recommendations found.</p>
	{/if}
	<button type="button" class="chip" onclick={() => swapDialog?.close()}>Close</button>
</dialog>

<dialog
	bind:this={saveDialog}
	aria-labelledby="save-title"
	oncancel={(event) => {
		if (saving) event.preventDefault();
	}}
>
	<form onsubmit={saveVariation}>
		<h2 id="save-title">Save as new variation</h2>
		<label class="save-name">
			<span>Variation name</span>
			<input required maxlength={LIMITS.shortText} bind:value={variationName} readonly={saving} />
		</label>
		{#if saveError}<p class="error" role="alert">{saveError}</p>{/if}
		<div class="chips">
			<button type="button" class="chip" disabled={saving} onclick={() => saveDialog?.close()}>
				Cancel
			</button>
			<button type="submit" class="primary" disabled={saving || !variationName.trim()}>
				{saving ? 'Saving…' : 'Save variation'}
			</button>
		</div>
	</form>
</dialog>

<style>
	.desk {
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
		padding: 10px 16px 16px 10px;
	}

	.desk > :global(.page) {
		display: flex;
		flex: 1;
		flex-direction: column;
	}

	.kitchen {
		position: relative;
		flex: 1;
		padding: clamp(22px, 4vw, 52px) clamp(12px, 3vw, 48px) 40px clamp(24px, 4vw, 64px);
	}

	.kitchen::before {
		position: absolute;
		inset-block: 0;
		left: clamp(10px, 2.1vw, 34px);
		width: 3px;
		border-inline: 1px solid var(--margin-red);
		content: '';
		pointer-events: none;
	}

	.masthead {
		display: flex;
		align-items: center;
		gap: 16px;
	}

	.masthead {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 16px;
		margin-bottom: 24px;
	}

	.import-link {
		display: inline-flex;
		flex: none;
		align-items: center;
		gap: 6px;
		color: var(--accent-strong);
		text-decoration: none;
		padding: 9px 14px;
		border: 1px solid var(--accent-border);
		border-radius: 999px;
		background: var(--paper-raised);
		font-weight: 600;
	}

	.eyebrow {
		margin: 0 0 6px;
		color: var(--accent-strong);
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.15em;
		text-transform: uppercase;
	}

	main {
		display: grid;
		grid-template-columns: minmax(164px, 0.65fr) minmax(0, 1.65fr) minmax(248px, 0.9fr);
		grid-template-areas: 'taste recipe adjustments';
		align-items: start;
		gap: clamp(12px, 2vw, 26px);
	}

	article,
	.taste,
	.control-card,
	.instructions {
		min-width: 0;
		border: 1px solid var(--border);
		border-radius: 16px;
	}

	article {
		grid-area: recipe;
		padding: clamp(16px, 2.5vw, 32px);
		background: var(--paper-raised);
	}

	.recipe-heading {
		display: flex;
		align-items: center;
		gap: 14px;
	}

	.pot {
		display: block;
		flex: none;
		width: clamp(104px, 13vw, 172px);
		height: auto;
	}

	.recipe-heading h2 {
		font-size: clamp(1.45rem, 3vw, 2.45rem);
		line-height: 1.08;
		overflow-wrap: anywhere;
	}

	.metadata {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
		margin: 8px 0 0;
		padding: 0;
		list-style: none;
	}

	.metadata li {
		padding: 3px 8px;
		border: 0;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent-strong);
		font-size: 0.75rem;
	}

	h1,
	h2,
	legend {
		font-family: var(--font-display);
		font-weight: 600;
	}

	h1 {
		margin: 0;
		font-size: clamp(2rem, 5vw, 4.1rem);
		line-height: 1.03;
	}

	h2 {
		margin: 0 0 8px;
		font-size: 1.4rem;
	}

	.taste {
		grid-area: taste;
		padding: clamp(12px, 1.9vw, 22px);
		background: #352b25;
		color: var(--paper-raised);
	}

	.taste p {
		margin: 0;
		color: #ead8c9;
		font-size: 0.82rem;
	}

	.dials {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 14px 6px;
		margin-top: 16px;
	}

	.dial {
		display: grid;
		justify-items: center;
		gap: 4px;
		text-align: center;
		font-size: 0.78rem;
	}

	.knob {
		position: relative;
		width: clamp(46px, 5vw, 70px);
		aspect-ratio: 1;
		border: 3px solid #e5d6c4;
		border-radius: 50%;
		background: radial-gradient(circle, #fffaf0 57%, #e7ddd0 60%, #fbf4e9 68%);
		box-shadow: 0 3px 0 #221a16;
	}

	.knob:focus-within {
		outline: 2px solid #ffbd83;
		outline-offset: 3px;
	}

	.knob input {
		position: absolute;
		inset: 0;
		height: 100%;
		opacity: 0;
		cursor: ew-resize;
	}

	.indicator {
		position: absolute;
		inset: 8px;
		transform: rotate(var(--angle));
		pointer-events: none;
	}

	.indicator::before {
		position: absolute;
		top: 0;
		left: 50%;
		width: 4px;
		height: 32%;
		border-radius: 4px;
		background: var(--dial-color);
		transform: translateX(-50%);
		content: '';
	}

	.variation,
	.empty,
	.hint {
		margin: 0;
		color: var(--muted);
	}

	section {
		margin-top: 24px;
	}

	ol {
		margin: 0;
		padding-left: 1.7rem;
		border-top: 1px solid var(--rule);
	}

	li {
		padding: 8px 0;
		border-bottom: 1px solid var(--rule);
		overflow-wrap: anywhere;
	}

	.ingredient {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 8px;
	}

	.ingredient-info {
		display: flex;
		flex: 1 1 10rem;
		justify-content: space-between;
		gap: 10px;
		min-width: 0;
	}

	.amount {
		flex: none;
		color: var(--muted);
		font-variant-numeric: tabular-nums;
	}

	dialog {
		width: min(420px, calc(100% - 28px));
		padding: 20px;
		border: 1px solid var(--accent-border);
		border-radius: 12px;
		background: var(--paper);
		color: var(--ink);
	}

	dialog::backdrop {
		background: rgb(42 38 34 / 45%);
	}

	.save-button {
		font-weight: 600;
	}

	.save-name {
		display: grid;
		gap: 6px;
	}

	.save-name input {
		width: 100%;
		padding: 8px;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--paper-raised);
	}

	.swap-options {
		display: grid;
		gap: 6px;
		margin: 12px 0;
		padding: 0;
		list-style: none;
	}

	.swap-options li {
		padding: 0;
		border: 0;
	}

	.swap-options button {
		width: 100%;
		text-align: left;
	}

	.spinner {
		display: inline-block;
		width: 12px;
		height: 12px;
		margin-right: 3px;
		border: 2px solid currentColor;
		border-right-color: transparent;
		border-radius: 50%;
		animation: spin 0.7s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.spinner {
			animation: none;
		}
	}

	.adjustments {
		grid-area: adjustments;
		display: grid;
		gap: 12px;
		min-width: 0;
	}

	.control-card {
		margin: 0;
		padding: 8px 12px 12px;
		background: var(--paper-raised);
	}

	legend {
		padding: 0 5px;
		font-size: 1.1rem;
	}

	.jars {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 5px;
	}

	.jar-control {
		display: grid;
		justify-items: center;
		gap: 4px;
		text-align: center;
		font-size: 0.66rem;
		overflow-wrap: anywhere;
	}

	.jar {
		position: relative;
		width: min(34px, 85%);
		height: 42px;
		margin-top: 7px;
		border: 1px solid var(--border);
		border-radius: 8px 8px 6px 6px;
		background: linear-gradient(to top, var(--jar-color) var(--fill), var(--paper) var(--fill));
	}

	.jar::before {
		position: absolute;
		inset: -5px 4px auto;
		height: 5px;
		border-radius: 2px;
		background: #534138;
		content: '';
	}

	input[type='range'] {
		width: 100%;
		margin: 0;
		accent-color: var(--accent-strong);
	}

	.reading {
		text-align: right;
		font-variant-numeric: tabular-nums;
		color: var(--muted);
		font-size: 0.875rem;
	}

	.taste .reading {
		color: #ead8c9;
	}

	.counter {
		display: inline-flex;
		align-items: center;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--paper-raised);
	}

	.counter > * {
		display: grid;
		place-items: center;
		min-width: 38px;
		min-height: 36px;
	}

	.counter button {
		border: 0;
		background: transparent;
		color: var(--accent-strong);
	}

	.counter output {
		border-inline: 1px solid var(--border);
	}

	button:disabled {
		opacity: 0.5;
		cursor: default;
	}

	.instructions {
		display: grid;
		gap: 6px;
		padding: 12px;
		background: var(--paper-raised);
		font-size: 0.9rem;
		font-weight: 600;
	}

	.instructions textarea {
		width: 100%;
		padding: 8px;
		resize: vertical;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--paper-raised);
		font-weight: 400;
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 12px;
	}

	.chip {
		padding: 6px 11px;
		border: 1px solid var(--accent-border);
		border-radius: 20px;
		background: var(--paper-raised);
		color: var(--accent-strong);
		font-size: 0.875rem;
	}

	.chip[aria-pressed='true'] {
		background: var(--accent-soft);
		border-color: var(--accent-strong);
		font-weight: 600;
	}

	li.changed {
		background: var(--sticky-note);
	}

	.change-summary {
		padding: 14px 16px;
		border-radius: 8px;
		background: var(--sticky-note);
		overflow-wrap: anywhere;
	}

	.change-summary p {
		margin: 0;
		white-space: pre-wrap;
	}

	.error {
		color: var(--danger);
	}

	.primary {
		padding: 12px 16px;
		border: 0;
		border-radius: 20px;
		background: var(--accent-strong);
		color: white;
		font-weight: 600;
	}

	.hint {
		margin-top: 6px;
		font-size: 0.875rem;
	}

	.editor-actions {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
		margin-top: 12px;
	}

	.catalog-hint {
		margin-bottom: 10px;
	}

	.ingredient-edit,
	.step-edit {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin-bottom: 10px;
	}

	.ingredient-edit :global(.combo) {
		flex: 1 1 110px;
		min-width: 0;
	}

	.amount-input,
	.unit-input {
		width: 3.5rem;
		padding: 6px;
	}

	.step-edit textarea {
		flex: 1 1 140px;
		padding: 8px;
		resize: vertical;
	}

	.add-line {
		color: var(--accent-strong);
	}

	@media (max-width: 950px) {
		main {
			grid-template-columns: minmax(0, 1fr) minmax(240px, 0.66fr);
			grid-template-areas: 'recipe taste' 'recipe adjustments';
			grid-template-rows: auto 1fr;
		}
	}

	@media (max-width: 650px) {
		main {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'recipe' 'taste' 'adjustments';
			grid-template-rows: auto;
		}

		.dials {
			grid-template-columns: repeat(auto-fit, minmax(62px, 1fr));
		}
	}
</style>
