<script lang="ts">
	import ProfileButton from './ProfileButton.svelte';
	import SearchBar from './SearchBar.svelte';

	interface Props {
		user: { name: string; image: string | null };
	}

	let { user }: Props = $props();
</script>

<a class="brand" href="/home">Yes, Chef!</a>

<SearchBar />
<ProfileButton name={user.name} image={user.image} />

<style>
	.brand {
		color: var(--accent-strong);
		font-size: 26px;
		font-weight: 800;
		letter-spacing: -0.02em;
		text-decoration: none;
	}

	.brand:hover {
		color: var(--accent);
	}

	@media (max-width: 899px) {
		.brand {
			font-size: 20px;
			flex-basis: 100%;
		}
	}
</style>