import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

export default defineConfig([
	...fsd.configs.recommended,
	{
		// Widgets are composed once per page on purpose: each one is a card on the
		// dashboard, and SvelteKit routes (outside the FSD tree) use the app nav.
		rules: {
			'fsd/insignificant-slice': 'off'
		}
	}
]);
