<script lang="ts">
	import AppHeader from '#lib/components/layout/AppHeader.svelte';
	import NotebookPage from '#lib/components/notebook/NotebookPage.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { LIMITS } from '#lib/constants/recipe.ts';
	import type { RecipeData, VariationData } from '#lib/types/recipe.ts';
	import { formatQuantity } from '#lib/utils/quantity.ts';

	interface Props {
		recipe: RecipeData;
		variation: VariationData;
		user: { name: string; image: string | null };
	}

	let { recipe, variation, user }: Props = $props();

	const tastes = ['Spice', 'Sweetness', 'Bitterness', 'Sourness', 'Saltiness'] as const;
	const nutrients = ['Protein', 'Carbs', 'Fat', 'Cholesterol'] as const;
	const multipliers = [0.2, 0.25, 0.33, 0.5, 0.67, 1, 1.5, 2, 3, 4, 5];
	const neutral = multipliers.indexOf(1);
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
	let substitutions = $state<Record<string, string>>({});
	let applied = $state({
		servings: 1,
		substitutions: {} as Record<string, string>,
		targets: [] as string[],
		instructions: ''
	});
	let status = $state('');

	function modifyRecipe(event: SubmitEvent) {
		event.preventDefault();
		applied = {
			servings,
			substitutions: $state.snapshot(substitutions),
			targets: [...Object.entries(taste), ...Object.entries(nutrition)]
				.filter(([, index]) => index !== neutral)
				.map(([label, index]) => `${label} ${multipliers[index]}×`),
			instructions: instructions.trim()
		};
		status = 'Preview updated.';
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
		<main>
			<article>
				<a href="/kitchen" class="back text-action"><Icon name="back" size={17} /> Kitchen</a>
				<h1>{recipe.title}</h1>
				<p class="variation">{variation.name}</p>

				<section>
					<h2>Ingredients</h2>
					{#if variation.ingredients.length}
						<ol>
							{#each variation.ingredients as ingredient (ingredient.id)}
								<li>
									<div class="ingredient">
										<span>
											{#if ingredient.quantity}
												{formatQuantity(ingredient.quantity * applied.servings)} {ingredient.unit}
											{/if}
											{applied.substitutions[ingredient.id]?.trim() || ingredient.name}
										</span>
										<details>
											<summary>Substitute</summary>
											<input
												class="replacement"
												aria-label="Substitute for {ingredient.name}"
												placeholder="Replacement ingredient"
												maxlength={LIMITS.ingredientName}
												bind:value={substitutions[ingredient.id]}
											/>
										</details>
									</div>
								</li>
							{/each}
						</ol>
					{:else}
						<p class="empty">No ingredients yet.</p>
					{/if}
				</section>

				{#each [{ title: 'Preparation', steps: variation.preparation }, { title: 'Steps', steps: variation.procedure }] as section (section.title)}
					<section>
						<h2>{section.title}</h2>
						{#if section.steps.length}
							<ol>
								{#each section.steps as step}
									<li>{step}</li>
								{/each}
							</ol>
						{:else}
							<p class="empty">No {section.title.toLowerCase()} listed.</p>
						{/if}
					</section>
				{/each}
			</article>

			<form onsubmit={modifyRecipe}>
				<h2>Adjust recipe</h2>
				<fieldset>
					<legend>Taste</legend>
					{#each tastes as label (label)}
						<label class="slider">
							<span>{label}</span>
							<input
								type="range"
								min="0"
								max={multipliers.length - 1}
								bind:value={taste[label]}
								aria-valuetext={`${multipliers[taste[label]]} times`}
							/>
							<span class="reading">{multipliers[taste[label]]}×</span>
						</label>
					{/each}
				</fieldset>

				<fieldset>
					<legend>Servings</legend>
					<div class="counter">
						<button
							type="button"
							aria-label="Decrease servings"
							disabled={servings <= 1}
							onclick={() => servings--}
						>
							−
						</button>
						<output aria-label="Servings">{servings}</output>
						<button
							type="button"
							aria-label="Increase servings"
							disabled={servings >= 99}
							onclick={() => servings++}
						>
							+
						</button>
					</div>
					<p class="hint">1 uses the original recipe quantities.</p>
				</fieldset>

				<fieldset>
					<legend>Nutrition targets</legend>
					{#each nutrients as label (label)}
						<label class="slider">
							<span>{label}</span>
							<input
								type="range"
								min="0"
								max={multipliers.length - 1}
								bind:value={nutrition[label]}
								aria-valuetext={`${multipliers[nutrition[label]]} times`}
							/>
							<span class="reading">{multipliers[nutrition[label]]}×</span>
						</label>
					{/each}
				</fieldset>

				<label class="instructions">
					<span>Additional instructions</span>
					<textarea bind:value={instructions} rows="3" maxlength={LIMITS.notes}></textarea>
				</label>
				<button type="submit" class="primary">Modify recipe</button>
				{#if applied.targets.length}
					<p class="hint">Selected targets: {applied.targets.join(', ')}.</p>
				{/if}
				{#if applied.instructions}
					<p class="hint instruction-preview">{applied.instructions}</p>
				{/if}
				<p class="hint" role="status">{status}</p>
			</form>
		</main>
	</NotebookPage>
</div>

<style>
	.desk {
		padding: 10px 16px 16px 10px;
	}

	main {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(290px, 0.55fr);
		align-items: start;
		min-height: calc(100dvh - 134px);
	}

	article {
		min-width: 0;
		padding: 24px clamp(18px, 4vw, 52px);
		padding-left: clamp(38px, 5vw, 76px);
		border-left: 3px double var(--margin-red);
		margin-left: clamp(12px, 2vw, 32px);
	}

	.back {
		color: var(--accent-strong);
	}

	h1,
	h2,
	legend {
		font-family: var(--font-display);
		font-weight: 600;
	}

	h1 {
		margin: 12px 0 0;
		font-size: clamp(2rem, 4vw, 3rem);
	}

	h2 {
		margin: 0 0 8px;
		font-size: 1.4rem;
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

	summary {
		color: var(--accent-strong);
		cursor: pointer;
		font-size: 0.875rem;
	}

	.replacement {
		display: block;
		max-width: 100%;
		margin-top: 5px;
		padding: 6px 8px;
		border: 1px solid var(--border);
		border-radius: 5px;
		background: var(--paper-raised);
	}

	form {
		align-self: stretch;
		padding: 24px clamp(18px, 3vw, 36px);
		border-left: 1px solid var(--edge);
		box-shadow: inset 14px 0 18px -16px rgb(60 45 20 / 30%);
	}

	fieldset {
		min-width: 0;
		margin: 18px 0;
		padding: 10px 0 0;
		border: 0;
		border-top: 1px solid var(--rule);
	}

	legend {
		padding-right: 8px;
		font-size: 1.1rem;
	}

	.slider {
		display: grid;
		grid-template-columns: 5.7rem minmax(0, 1fr) 3rem;
		align-items: center;
		gap: 8px;
		min-height: 36px;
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
		margin-bottom: 16px;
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

	.instruction-preview {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.primary {
		padding: 9px 16px;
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

	@media (max-width: 720px) {
		main {
			grid-template-columns: minmax(0, 1fr);
		}

		form {
			border-top: 1px solid var(--edge);
			border-left: 0;
			box-shadow: none;
		}
	}
</style>
