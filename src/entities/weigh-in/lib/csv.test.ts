import { describe, expect, it } from 'vitest';
import { parseWeighInsCsv, serializeWeighInsCsv, upsertWeighIn } from './csv';

describe('weigh-in CSV', () => {
	it('reads commas, semicolons, decimal commas and skips junk', () => {
		const rows = parseWeighInsCsv(
			'date,weight_kg,waist_cm\n2026-10-15,92.0,\n2026-06-11;99,2;104\nnot a row\n'
		);
		expect(rows).toEqual([
			{ date: '2026-06-11', weightKg: 99.2, waistCm: 104 },
			{ date: '2026-10-15', weightKg: 92, waistCm: null }
		]);
	});

	it('round-trips and replaces a weigh-in on the same day', () => {
		const rows = upsertWeighIn(parseWeighInsCsv('2026-12-15,98.4,\n'), {
			date: '2026-12-15',
			weightKg: 98.1,
			waistCm: 101
		});
		expect(serializeWeighInsCsv(rows)).toBe('date,weight_kg,waist_cm\n2026-12-15,98.1,101\n');
	});
});
