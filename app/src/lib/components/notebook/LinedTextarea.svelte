<script lang="ts">
	interface Props {
		value: string;
		oninput: (value: string) => void;
		label: string;
		readonly?: boolean;
		placeholder?: string;
		maxlength?: number;
	}

	let { value, oninput, label, readonly = false, placeholder, maxlength }: Props = $props();
</script>

<textarea
	class="field ruled"
	aria-label={label}
	{value}
	{readonly}
	{placeholder}
	{maxlength}
	oninput={(event) => oninput(event.currentTarget.value)}></textarea>

<style>
	textarea {
		display: block;
		width: 100%;
		height: 100%;
		padding: 0 4px;
		overflow-y: auto;
		resize: none;
		font-size: 16px;
		line-height: var(--line);
	}
</style>