<script lang="ts">
	import type { Snippet } from 'svelte';
	import TapedPhoto from '#lib/components/notebook/TapedPhoto.svelte';
	import EditToggle from '#lib/components/ui/EditToggle.svelte';
	import LabeledBox from '#lib/components/ui/LabeledBox.svelte';
	import { cropPhoto } from '#lib/client/image.ts';
	import { getRecipeEditor } from '#lib/client/recipe-editor.svelte.ts';
	import { PHOTO_SIZES } from '#lib/constants/images.ts';
	import { COURSES, LIMITS } from '#lib/constants/recipe.ts';
	import type { Course } from '#lib/types/recipe.ts';

	interface Props {
		size?: 'md' | 'sm';
		actions?: Snippet;
		toolbar?: Snippet;
	}

	let { size = 'md', actions, toolbar }: Props = $props();

	const editor = getRecipeEditor();
	const readonly = $derived(!editor.editing);
	const variation = $derived(editor.variation);
</script>

<div class="overview {size}">
	<div class="title-row">
		{#if readonly}
			<h1 class="title">{editor.recipe.title || 'Recipe title'}</h1>
		{:else}
			<div class="title-editor" data-title={editor.recipe.title || 'Recipe title'}>
				<textarea
					class="field title"
					aria-label="Recipe title"
					placeholder="Recipe title"
					value={editor.recipe.title}
					maxlength={LIMITS.title}
					rows="1"
					onkeydown={(event) => {
						if (event.key === 'Enter' && !event.isComposing) event.preventDefault();
					}}
					oninput={(event) => {
						const input = event.currentTarget;
						const title = input.value.replace(/[\r\n]+/g, ' ');
						if (input.value !== title) input.value = title;
						editor.setRecipe('title', title);
					}}></textarea>
			</div>
		{/if}
		{#if actions || (!editor.draft && !editor.viewOnly)}
			<div class="title-actions">
				{@render actions?.()}
				{#if !editor.draft && !editor.viewOnly}
					<EditToggle
						editing={editor.editing}
						ontoggle={() => editor.toggleEditing()}
						subject="recipe"
						{size}
					/>
				{/if}
			</div>
		{/if}
	</div>

	{#if !editor.viewOnly}
		<p class="variation">
			<input
				class="field variation-name"
				aria-label="Variation name"
				placeholder={editor.draft ? 'Original' : 'Variation name'}
				value={variation.name}
				maxlength={LIMITS.shortText}
				{readonly}
				oninput={(event) => editor.set('name', event.currentTarget.value)}
			/>
			<span>(Variation {variation.number})</span>
		</p>
	{/if}

	{#if toolbar}
		<div class="toolbar">{@render toolbar()}</div>
	{/if}

	<div class="meta">
		<LabeledBox label="Cuisine" {size}>
			<input
				class="field"
				value={editor.recipe.cuisine}
				placeholder={editor.viewOnly ? '—' : 'e.g. Indian'}
				maxlength={LIMITS.shortText}
				{readonly}
				oninput={(event) => editor.setRecipe('cuisine', event.currentTarget.value)}
			/>
		</LabeledBox>
		<LabeledBox label="Course" {size}>
			<select
				class="field"
				value={editor.recipe.course}
				disabled={readonly}
				onchange={(event) => editor.setRecipe('course', event.currentTarget.value as Course)}
			>
				{#each COURSES as course (course)}
					<option>{course}</option>
				{/each}
			</select>
		</LabeledBox>
		<LabeledBox label="Duration" icon={size === 'md' ? 'clock' : undefined} {size}>
			<input
				class="field minutes"
				type="number"
				min="1"
				max={LIMITS.durationMinutes}
				step="1"
				inputmode="numeric"
				aria-label="Duration in minutes"
				value={editor.recipe.durationMinutes ?? ''}
				placeholder={editor.viewOnly ? '—' : '45'}
				{readonly}
				oninput={(event) => {
					const minutes = event.currentTarget.valueAsNumber;
					editor.setRecipe('durationMinutes', Number.isNaN(minutes) ? null : minutes);
				}}
			/>
			<span class="unit">min</span>
		</LabeledBox>
	</div>

	<TapedPhoto
		src={variation.image}
		alt="Photo of {editor.recipe.title}"
		readonly={editor.viewOnly || editor.draftSaving}
		{size}
		onpick={async (file: File) => editor.set('image', await cropPhoto(file, PHOTO_SIZES.recipe))}
	/>
</div>

<style>
	.overview {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.md {
		flex: 0 0 auto;
	}

	.sm {
		gap: 8px;
	}

	.title-row {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		min-width: 0;
	}

	.title-actions {
		display: flex;
		flex: none;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		max-width: 100%;
	}

	.sm .title-row {
		flex-direction: column;
		gap: 8px;
	}

	.sm .title-actions {
		align-self: flex-end;
		justify-content: flex-end;
	}

	.title,
	.title-editor::after {
		margin: 0;
		padding: 2px 0;
		font-family: var(--font-display);
		font-size: 40px;
		font-weight: 600;
		line-height: 1.1;
		overflow-wrap: anywhere;
		white-space: pre-wrap;
	}

	h1.title,
	.title-editor {
		flex: 1;
		min-width: 0;
	}

	.title-editor {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}

	.title-editor::after,
	textarea.title {
		grid-area: 1 / 1;
	}

	.title-editor::after {
		visibility: hidden;
		content: attr(data-title) ' ';
	}

	textarea.title {
		width: 100%;
		min-height: 0;
		overflow: hidden;
		resize: none;
	}

	.sm h1.title,
	.sm .title-editor {
		width: 100%;
	}

	.sm .title,
	.sm .title-editor::after {
		font-size: 26px;
	}

	.variation {
		display: flex;
		align-items: baseline;
		gap: 6px;
		min-width: 0;
		margin: -8px 0 0;
		color: var(--muted);
		font-size: 17px;
	}

	.sm .variation {
		margin: -6px 0 0;
		font-size: 15px;
	}

	.variation-name {
		field-sizing: content;
		min-width: 6ch;
		max-width: 70%;
		margin-left: -6px;
		padding: 2px 6px;
		color: var(--ink-soft);
		font-size: 19px;
		font-weight: 500;
	}

	.sm .variation-name {
		margin-left: 0;
		padding: 0;
		font-size: 16px;
	}

	.toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin-top: -4px;
	}

	.sm .toolbar {
		gap: 6px;
		margin-top: -2px;
	}

	.meta {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 10px;
	}

	.sm .meta {
		gap: 6px;
	}

	select.field {
		margin-left: -3px;
	}

	.minutes {
		appearance: textfield;
	}

	.minutes::-webkit-inner-spin-button,
	.minutes::-webkit-outer-spin-button {
		appearance: none;
		margin: 0;
	}

	.unit {
		flex: none;
		color: var(--ink);
		font-weight: 500;
	}
</style>
