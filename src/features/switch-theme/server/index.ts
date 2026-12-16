import type { RequestEvent } from '@sveltejs/kit';
import { parseTheme, THEME_COOKIE, THEME_MAX_AGE } from '#shared/lib/theme';

/** Form action: remembers the look in a cookie, so each device keeps its own. */
export async function setTheme({ request, cookies }: RequestEvent) {
	const raw = (await request.formData()).get('theme');
	const theme = parseTheme(typeof raw === 'string' ? raw : null);
	if (theme === 'system') cookies.delete(THEME_COOKIE, { path: '/' });
	else
		cookies.set(THEME_COOKIE, theme, {
			path: '/',
			maxAge: THEME_MAX_AGE,
			httpOnly: false,
			sameSite: 'lax'
		});
	return { theme: { saved: true } };
}
