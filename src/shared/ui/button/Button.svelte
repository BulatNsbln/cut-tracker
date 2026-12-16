<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	interface Props extends HTMLButtonAttributes {
		variant?: 'primary' | 'secondary';
		children: Snippet;
	}

	let { variant = 'primary', type = 'button', children, ...rest }: Props = $props();
</script>

<button class={variant} {type} {...rest}>{@render children()}</button>

<style>
	button {
		font: inherit;
		font-size: 15px;
		font-weight: 600;
		border: 0;
		border-radius: 14px;
		padding: 14px 18px;
		cursor: pointer;
		width: 100%;
	}

	.primary {
		background: var(--good);
		color: var(--on-accent);
	}

	.secondary {
		background: var(--field);
		color: var(--ink);
	}

	button:disabled {
		opacity: 0.5;
		cursor: default;
	}

	button:focus-visible {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}
</style>
