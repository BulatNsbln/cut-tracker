<script lang="ts">
	import { enhance } from '$app/forms';
	import { useI18n } from '#shared/lib/i18n';
	import type { Theme } from '#shared/lib/theme';
	import { Segmented } from '#shared/ui/segmented';

	let { value }: { value: Theme } = $props();
	const i18n = useI18n();
	const t = $derived(i18n());
	let choice = $state((() => value)());
	let form: HTMLFormElement | undefined = $state();

	/** Switch the page at once; the form then stores the choice for the next visit. */
	function apply() {
		const root = document.documentElement;
		if (choice === 'system') delete root.dataset.theme;
		else root.dataset.theme = choice;
		form?.requestSubmit();
	}
</script>

<form method="post" action="?/setTheme" bind:this={form} use:enhance onchange={apply}>
	<Segmented
		name="theme"
		label={t.m.settings.theme.title}
		bind:value={choice}
		options={[
			{ value: 'system', label: t.m.settings.theme.system },
			{ value: 'light', label: t.m.settings.theme.light },
			{ value: 'dark', label: t.m.settings.theme.dark }
		]}
	/>
	<noscript><button type="submit">{t.m.settings.theme.save}</button></noscript>
</form>
