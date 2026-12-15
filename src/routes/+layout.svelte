<script lang="ts">
	import '#app/styles/global.css';
	import { page } from '$app/state';
	import { AppNav } from '#widgets/app-nav';
	import { createI18n, provideI18n } from '#shared/lib/i18n';
	import favicon from '#app/branding/favicon.svg';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
	const i18n = $derived(createI18n(data.locale));
	provideI18n(() => i18n);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="shell">
	{#if !page.url.pathname.startsWith('/welcome')}
		<AppNav />
	{/if}
	<main>{@render children()}</main>
</div>

<style>
	.shell {
		max-width: 560px;
		margin: 0 auto;
		padding: 0 max(16px, env(safe-area-inset-right)) env(safe-area-inset-bottom)
			max(16px, env(safe-area-inset-left));
	}

	@media (min-width: 900px) {
		.shell {
			max-width: 1280px;
			padding-left: 40px;
			padding-right: 40px;
		}
	}
</style>
