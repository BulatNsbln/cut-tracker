import type { Handle } from '@sveltejs/kit/hooks';
import { resolveLocale } from '#shared/lib/i18n';
import { parseTheme, THEME_COOKIE, themeColorMeta } from '#shared/lib/theme';
import { readSettings } from '#entities/profile/server';

export const handle: Handle = async ({ event, resolve }) => {
	const settings = await readSettings().catch(() => null);
	const locale = resolveLocale(
		settings?.locale ?? 'auto',
		event.request.headers.get('accept-language')
	);
	event.locals.locale = locale;
	const theme = parseTheme(event.cookies.get(THEME_COOKIE));
	event.locals.theme = theme;
	return resolve(event, {
		transformPageChunk: ({ html }) =>
			html
				.replace('%lang%', locale)
				.replace('%theme%', theme === 'system' ? '' : `data-theme="${theme}"`)
				.replace('%theme-color%', themeColorMeta(theme))
	});
};
