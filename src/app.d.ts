// See https://svelte.dev/docs/kit/types#app.d.ts
import type { Locale } from '#shared/lib/i18n';

declare global {
	namespace App {
		interface Locals {
			locale: Locale;
		}
		// interface Error {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
