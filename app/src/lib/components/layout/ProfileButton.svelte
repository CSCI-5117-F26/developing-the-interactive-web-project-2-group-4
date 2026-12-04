<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';

	interface Props {
		name: string;
		image?: string | null;
	}

	let { name, image = null }: Props = $props();
</script>

<a href="/profile" aria-label="Profile: {name}" title={name}>
	{#if image}
		<img src={image} alt="" referrerpolicy="no-referrer" />
	{:else}
		<Icon name="user" />
	{/if}
</a>

<style>
	a {
		display: flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: 50%;
		background: var(--accent-soft);
		color: var(--accent-strong);
	}

	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	@media (max-width: 899px) {
		a {
			width: 40px;
			height: 40px;
		}
	}
</style>