// See https://svelte.dev/docs/kit/types#app.d.ts
import type { Locale } from '#shared/lib/i18n';
import type { Theme } from '#shared/lib/theme';

declare global {
	namespace App {
		interface Locals {
			locale: Locale;
			theme: Theme;
		}
		// interface Error {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
