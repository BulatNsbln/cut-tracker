import { error, type RequestEvent } from '@sveltejs/kit';
import type { LocalePreference } from '#shared/lib/i18n';
import { readSettings, saveSettings } from '#entities/profile/server';

/** Form action: stores the language choice in `settings.json`. */
export async function setLocale({ request }: RequestEvent) {
	const settings = await readSettings();
	if (!settings) error(409, 'settings.json is missing');
	const raw = (await request.formData()).get('locale');
	const locale: LocalePreference = raw === 'en' || raw === 'ru' ? raw : 'auto';
	await saveSettings({ ...settings, locale });
	return { locale: { saved: true } };
}
