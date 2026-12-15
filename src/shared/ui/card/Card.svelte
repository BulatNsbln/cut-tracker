<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		title?: string;
		aside?: string;
		class?: string;
		children: Snippet;
	}

	let { title, aside, class: className = '', children }: Props = $props();
</script>

<section class="card {className}">
	{#if title || aside}
		<header>
			{#if title}<h2>{title}</h2>{/if}
			{#if aside}<span class="aside">{aside}</span>{/if}
		</header>
	{/if}
	{@render children()}
</section>

<style>
	.card {
		background: var(--card);
		border-radius: var(--radius);
		padding: 16px;
		display: flex;
		flex-direction: column;
		gap: 12px;
		min-width: 0;
	}

	header {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 12px;
	}

	h2 {
		font-size: 16px;
		font-weight: 600;
	}

	.aside {
		font-size: 11px;
		color: var(--ink-3);
		text-align: right;
	}
</style>
