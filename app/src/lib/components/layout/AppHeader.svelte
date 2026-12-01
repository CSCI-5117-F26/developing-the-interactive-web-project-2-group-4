<script lang="ts">
	import ProfileButton from './ProfileButton.svelte';
	import SearchBar from './SearchBar.svelte';

	interface Props {
		user: { name: string; image: string | null };
	}

	let { user }: Props = $props();
</script>

<SearchBar />
<ProfileButton name={user.name} image={user.image} />