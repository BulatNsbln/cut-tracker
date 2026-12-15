<script lang="ts">
	import { enhance } from '$app/forms';
	import { useI18n, type LocalePreference } from '#shared/lib/i18n';
	import { Segmented } from '#shared/ui/segmented';

	let { value }: { value: LocalePreference } = $props();
	const i18n = useI18n();
	const t = $derived(i18n());
	let choice = $state((() => value)());
	let form: HTMLFormElement | undefined = $state();
</script>

<form
	method="post"
	action="?/setLocale"
	bind:this={form}
	use:enhance
	onchange={() => form?.requestSubmit()}
>
	<Segmented
		name="locale"
		label={t.m.settings.language.title}
		bind:value={choice}
		options={[
			{ value: 'auto', label: t.m.settings.language.auto },
			{ value: 'en', label: t.m.settings.language.en },
			{ value: 'ru', label: t.m.settings.language.ru }
		]}
	/>
	<noscript><button type="submit">{t.m.settings.language.save}</button></noscript>
</form>
