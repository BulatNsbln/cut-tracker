/** `system` follows the device; `light` and `dark` pin one look in this browser. */
export type Theme = 'system' | 'light' | 'dark';

export const THEME_COOKIE = 'theme';

/** A year: the choice should outlast restarts and updates. */
export const THEME_MAX_AGE = 60 * 60 * 24 * 365;

export function parseTheme(raw: string | null | undefined): Theme {
	return raw === 'light' || raw === 'dark' ? raw : 'system';
}

/** Browser bar colour, matching `--bg` in each look. */
export const THEME_COLOR = { light: '#f3f4f6', dark: '#0e1014' } as const;

export function themeColorMeta(theme: Theme): string {
	if (theme !== 'system') return `<meta name="theme-color" content="${THEME_COLOR[theme]}" />`;
	return [
		`<meta name="theme-color" content="${THEME_COLOR.light}" media="(prefers-color-scheme: light)" />`,
		`<meta name="theme-color" content="${THEME_COLOR.dark}" media="(prefers-color-scheme: dark)" />`
	].join('\n\t\t');
}
