import { describe, expect, it } from 'vitest';
import { parseFoodDay } from './parse';

describe('parseFoodDay', () => {
	it('takes the date from the file name and accepts aliases', () => {
		expect(parseFoodDay({ calories: 1800, protein: 120, fibre: 25 }, '2026-12-15.json')).toEqual({
			date: '2026-12-15',
			kcal: 1800,
			proteinG: 120,
			fiberG: 25
		});
	});

	it('rejects a day without calories', () => {
		expect(parseFoodDay({ proteinG: 100 }, '2026-12-15.json')).toBeNull();
	});
});
