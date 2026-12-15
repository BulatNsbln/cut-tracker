import type { Handle } from '@sveltejs/kit/hooks';
import { resolveLocale } from '#shared/lib/i18n';
import { readSettings } from '#entities/profile/server';

export const handle: Handle = async ({ event, resolve }) => {
	const settings = await readSettings().catch(() => null);
	const locale = resolveLocale(
		settings?.locale ?? 'auto',
		event.request.headers.get('accept-language')
	);
	event.locals.locale = locale;
	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', locale)
	});
};
