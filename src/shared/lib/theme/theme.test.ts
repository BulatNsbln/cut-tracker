import { describe, expect, it } from 'vitest';
import { parseTheme, themeColorMeta } from './index';

describe('parseTheme', () => {
	it('keeps a pinned look', () => {
		expect(parseTheme('light')).toBe('light');
		expect(parseTheme('dark')).toBe('dark');
	});

	it('follows the system for anything else', () => {
		expect(parseTheme(undefined)).toBe('system');
		expect(parseTheme('blue')).toBe('system');
	});
});

describe('themeColorMeta', () => {
	it('gives one colour for a pinned look and both for the system', () => {
		expect(themeColorMeta('light')).toContain('#f3f4f6');
		expect(themeColorMeta('light')).not.toContain('media');
		expect(themeColorMeta('system').match(/media=/g)).toHaveLength(2);
	});
});
