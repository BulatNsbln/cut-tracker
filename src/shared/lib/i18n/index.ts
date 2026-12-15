import { getContext, setContext } from 'svelte';
import {
	formatDate,
	formatNumber,
	formatSigned,
	plural,
	weekdayLabels,
	type DateStyle,
	type Locale
} from '../format';
import { en, ru, type Messages } from './messages';

export type { Locale, Messages };
export type LocalePreference = Locale | 'auto';

export const LOCALES: readonly Locale[] = ['en', 'ru'];

/** Russian only when the system asks for it first; English otherwise. */
export function detectLocale(acceptLanguage: string | null | undefined): Locale {
	const first = (acceptLanguage ?? '').split(',')[0]?.trim().toLowerCase() ?? '';
	return first.startsWith('ru') ? 'ru' : 'en';
}

export function resolveLocale(pref: LocalePreference, acceptLanguage?: string | null): Locale {
	return pref === 'auto' ? detectLocale(acceptLanguage) : pref;
}

export interface I18n {
	locale: Locale;
	m: Messages;
	num: (value: number, digits?: number) => string;
	signed: (value: number, digits?: number) => string;
	date: (iso: string, style?: DateStyle) => string;
	plural: (count: number, forms: readonly string[]) => string;
	/** Monday-first short weekday labels. */
	weekdays: string[];
}

export function createI18n(locale: Locale): I18n {
	return {
		locale,
		m: locale === 'ru' ? ru : en,
		num: (value, digits = 0) => formatNumber(value, locale, digits),
		signed: (value, digits = 0) => formatSigned(value, locale, digits),
		date: (iso, style = 'short') => formatDate(iso, locale, style),
		plural: (count, forms) => plural(count, locale, forms),
		weekdays: weekdayLabels(locale)
	};
}

const KEY = Symbol('i18n');

/** Holds a getter so a locale change in the layout reaches every component. */
export function provideI18n(get: () => I18n): void {
	setContext(KEY, get);
}

export function useI18n(): () => I18n {
	return getContext<() => I18n>(KEY);
}
