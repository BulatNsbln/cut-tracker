export type Locale = 'en' | 'ru';

const MINUS = '−';

/** Formats a number with locale separators and a real minus sign. */
export function formatNumber(value: number, locale: Locale, digits = 0): string {
	const text = new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'en-US', {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits
	}).format(Math.abs(value));
	return value < 0 && Math.abs(value) >= 0.5 * 10 ** -digits ? MINUS + text : text;
}

export function formatSigned(value: number, locale: Locale, digits = 0): string {
	const body = formatNumber(Math.abs(value), locale, digits);
	if (Math.abs(value) < 0.5 * 10 ** -digits) return body;
	return (value < 0 ? MINUS : '+') + body;
}

/** Picks a plural form: `[one, few, many]` for Russian, `[one, other]` for English. */
export function plural(count: number, locale: Locale, forms: readonly string[]): string {
	const n = Math.abs(Math.trunc(count));
	if (locale === 'ru') {
		const [one, few, many] = forms;
		if (n % 10 === 1 && n % 100 !== 11) return one;
		if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) return few;
		return many;
	}
	return n === 1 ? forms[0] : forms[1];
}

const DATE_OPTS = {
	short: { day: 'numeric', month: 'short', timeZone: 'UTC' },
	long: { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' },
	medium: { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' },
	monthYear: { month: 'long', year: 'numeric', timeZone: 'UTC' },
	month: { month: 'long', timeZone: 'UTC' },
	monthShort: { month: 'short', timeZone: 'UTC' },
	weekday: { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' }
} as const satisfies Record<string, Intl.DateTimeFormatOptions>;

export type DateStyle = keyof typeof DATE_OPTS;

const RU_MONTH_SHORT = [
	'янв',
	'фев',
	'мар',
	'апр',
	'май',
	'июн',
	'июл',
	'авг',
	'сен',
	'окт',
	'ноя',
	'дек'
];

export function formatDate(iso: string, locale: Locale, style: DateStyle = 'short'): string {
	if (locale === 'ru' && style === 'monthShort') return RU_MONTH_SHORT[Number(iso.slice(5, 7)) - 1];
	const date = new Date(`${iso}T12:00:00Z`);
	const text = new Intl.DateTimeFormat(
		locale === 'ru' ? 'ru-RU' : 'en-GB',
		DATE_OPTS[style]
	).format(date);
	const clean = locale === 'ru' ? text.replace(/\s?г\.$/, '').replace('.', '') : text;
	return style === 'month' || style === 'monthYear'
		? clean.charAt(0).toUpperCase() + clean.slice(1)
		: clean;
}

/** Monday-first weekday labels for calendar headers: "M T W…" in English, "пн вт ср…" in Russian. */
export function weekdayLabels(locale: Locale): string[] {
	const fmt = new Intl.DateTimeFormat(locale === 'ru' ? 'ru-RU' : 'en-GB', {
		weekday: locale === 'ru' ? 'short' : 'narrow',
		timeZone: 'UTC'
	});
	// 2024-01-01 was a Monday.
	return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(Date.UTC(2024, 0, 1 + i, 12))));
}
