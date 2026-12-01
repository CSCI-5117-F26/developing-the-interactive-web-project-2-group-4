<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Icon from '#lib/components/ui/Icon.svelte';

	const home = resolve('/');

	function goBack() {
		if (history.length > 1) history.back();
		else void goto(home);
	}
</script>

<div class="corner" aria-hidden="true">
	<span class="cut"></span>
	<span class="flap-shadow"><span class="flap"></span></span>
</div>
<nav aria-label="Page navigation">
	<a class="home" href={home} aria-label="Home"><Icon name="home" /></a>
	<button class="back" type="button" aria-label="Back" onclick={goBack}>
		<Icon name="back" strokeWidth={2.2} />
	</button>
</nav>

<style>
	.corner {
		position: absolute;
		top: 0;
		left: 0;
		z-index: 2;
		width: var(--corner);
		height: var(--corner);
		pointer-events: none;
	}

	.cut {
		position: absolute;
		inset: 0;
		background: linear-gradient(135deg, var(--desk) 50%, transparent 50%);
	}

	.flap-shadow {
		position: absolute;
		inset: 0;
		filter: drop-shadow(5px 6px 6px rgb(60 45 20 / 30%));
	}

	.flap {
		display: block;
		width: 100%;
		height: 100%;
		border-bottom-right-radius: 16px;
		background: linear-gradient(
			135deg,
			transparent 50%,
			var(--fold-crease) 50%,
			#e4d6b9 calc(50% + 3px),
			#f5eedf 80%,
			#eaddc4 100%
		);
	}

	a,
	button {
		position: absolute;
		z-index: 3;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 38px;
		height: 38px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: transparent;
		color: var(--fold-ink);
	}

	a:hover,
	button:hover {
		background: rgb(120 95 55 / 12%);
	}

	.home {
		top: 44px;
		left: 76px;
	}

	.back {
		top: 76px;
		left: 44px;
	}

	@media (max-width: 899px) {
		.flap {
			border-bottom-right-radius: 12px;
		}

		a,
		button {
			width: 32px;
			height: 32px;
		}

		.home {
			top: 24px;
			left: 46px;
		}

		.back {
			top: 46px;
			left: 24px;
		}
	}
</style>