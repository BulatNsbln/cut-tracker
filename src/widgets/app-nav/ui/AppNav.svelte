<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { useI18n } from '#shared/lib/i18n';

	const i18n = useI18n();
	const t = $derived(i18n());
	const links = $derived([
		{ href: resolve('/'), label: t.m.nav.dashboard },
		{ href: resolve('/settings'), label: t.m.nav.settings }
	]);
</script>

<nav>
	{#each links as link (link.href)}
		<a href={link.href} aria-current={page.url.pathname === link.href ? 'page' : undefined}>
			{link.label}
		</a>
	{/each}
</nav>

<style>
	nav {
		position: sticky;
		top: 0;
		z-index: 2;
		display: flex;
		gap: 6px;
		padding: calc(env(safe-area-inset-top) + 10px) 0 10px;
		background: var(--bg);
	}

	a {
		flex: 1;
		text-align: center;
		text-decoration: none;
		font-size: 14px;
		font-weight: 600;
		color: var(--ink-2);
		background: var(--card);
		border-radius: 10px;
		padding: 10px 6px;
	}

	a[aria-current='page'] {
		color: var(--on-accent);
		background: var(--good);
	}

	@media (min-width: 900px) {
		a {
			flex: 0 0 auto;
			padding: 10px 22px;
		}
	}
</style>
