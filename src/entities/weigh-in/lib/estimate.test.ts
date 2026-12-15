import { describe, expect, it } from 'vitest';
import { estimateWeights } from './estimate';

describe('estimateWeights', () => {
	it('moves by the deficit and snaps to weigh-ins', () => {
		const points = estimateWeights(
			[
				{ date: '2026-12-01', deficitKcal: null },
				{ date: '2026-12-02', deficitKcal: 770 },
				{ date: '2026-12-03', deficitKcal: null },
				{ date: '2026-12-04', deficitKcal: 770 }
			],
			[{ date: '2026-12-03', weightKg: 99.5, waistCm: null }],
			{ date: '2026-12-01', weightKg: 100 }
		);
		expect(points.map((p) => p.kg)).toEqual([100, 99.9, 99.5, 99.4]);
	});
});
