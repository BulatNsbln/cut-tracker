import { describe, expect, it } from 'vitest';
import { addDays, addMonths, type IsoDate } from '#shared/lib/date';
import type { DayRecord } from '#entities/day-log';
import {
	byWeek,
	dateTicks,
	deficitDomain,
	greenDays,
	known,
	nearestIndex,
	deficitBands,
	energyWindow,
	kcalDomain,
	periodStart,
	runs
} from './energy';

function day(date: IsoDate, eaten: number | null, burned: number | null = 2500): DayRecord {
	return {
		date,
		intakeKcal: eaten,
		expenditureKcal: burned,
		expenditureSource: burned === null ? null : 'health',
		deficitKcal: eaten !== null && burned !== null ? burned - eaten : null,
		proteinG: null,
		fiberG: null,
		steps: null
	};
}

/** A year of days ending on `end`, every day logged. */
function year(end: IsoDate): DayRecord[] {
	return Array.from({ length: 400 }, (_, i) => day(addDays(end, i - 399), 2000));
}

describe('addMonths', () => {
	it('keeps the day and clamps to the end of a shorter month', () => {
		expect(addMonths('2026-12-16', -1)).toBe('2026-11-16');
		expect(addMonths('2026-03-31', -1)).toBe('2026-02-28');
		expect(addMonths('2028-03-31', -1)).toBe('2028-02-29');
		expect(addMonths('2026-01-15', -2)).toBe('2025-11-15');
		expect(addMonths('2026-11-30', 3)).toBe('2027-02-28');
	});
});

describe('periodStart', () => {
	const end = '2026-12-16';

	it('gives a week of 7 days', () => {
		expect(periodStart('1w', end)).toBe('2026-12-10');
	});

	it('goes back whole calendar months', () => {
		expect(periodStart('1m', end)).toBe('2026-11-17');
		expect(periodStart('3m', end)).toBe('2026-09-17');
		expect(periodStart('6m', end)).toBe('2026-06-17');
		expect(periodStart('1y', end)).toBe('2025-12-17');
	});
});

describe('energyWindow', () => {
	const asOf = '2026-12-16';
	const days = year(asOf);

	it('covers the right number of days for each period', () => {
		expect(energyWindow(days, '1w', asOf).summary.days).toBe(7);
		expect(energyWindow(days, '1m', asOf).summary.days).toBe(30);
		expect(energyWindow(days, '3m', asOf).summary.days).toBe(91);
		expect(energyWindow(days, '6m', asOf).summary.days).toBe(183);
		expect(energyWindow(days, '1y', asOf).summary.days).toBe(365);
	});

	it('shows days up to 3 months and weeks for 6 months and a year', () => {
		expect(energyWindow(days, '3m', asOf).points).toHaveLength(91);
		const half = energyWindow(days, '6m', asOf);
		expect(half.weekly).toBe(true);
		// 17 Jun (a Wednesday) to 16 Dec 2026 touches 27 Monday-to-Sunday weeks.
		expect(half.points).toHaveLength(27);
		expect(half.points[0].date).toBe('2026-06-17');
		expect(half.points[0].end).toBe('2026-06-21');
		expect(half.points.at(-1)?.end).toBe(asOf);
		expect(energyWindow(days, '1y', asOf).points).toHaveLength(53);
	});

	it('ends on the last counted day', () => {
		const w = energyWindow(days, '1m', asOf);
		expect(w.from).toBe('2026-11-17');
		expect(w.to).toBe(asOf);
		expect(w.points.at(-1)?.date).toBe(asOf);
	});

	it('does not start before the first tracked day', () => {
		const short = days.slice(-5);
		const w = energyWindow(short, '1y', asOf);
		expect(w.from).toBe('2026-12-12');
		expect(w.summary.days).toBe(5);
		expect(w.points[0].date).toBe('2026-12-12');
	});

	it('averages only days that have both numbers', () => {
		const sample = [
			day('2026-12-10', 1800, 2600),
			day('2026-12-11', null, 2400),
			day('2026-12-12', 2000, 2400),
			{ ...day('2026-12-13', 1600, 2500), expenditureSource: 'average' as const }
		];
		const w = energyWindow(sample, '1w', '2026-12-13');
		expect(w.summary.days).toBe(4);
		expect(w.summary.logged).toBe(3);
		expect(w.summary.eaten).toBe(1800);
		expect(w.summary.burned).toBe(2500);
		expect(w.summary.deficit).toBe(700);
		expect(w.hasEstimate).toBe(true);
		expect(w.points[3].burnedEstimated).toBe(true);
	});

	it('leaves days without a record empty', () => {
		const w = energyWindow([day('2026-12-10', 1800), day('2026-12-12', 1900)], '1w', '2026-12-12');
		expect(w.points.map((p) => p.eaten)).toEqual([1800, null, 1900]);
		expect(w.summary.eaten).toBe(1850);
	});
});

describe('byWeek', () => {
	it('averages each week over its logged days', () => {
		const sample = [
			day('2026-12-07', 1800, 2600),
			day('2026-12-08', null, 2000),
			day('2026-12-09', 2000, 2400),
			day('2026-12-14', null, 2500)
		];
		const daily = energyWindow(sample, '1w', '2026-12-14').points;
		const weeks = byWeek(daily, '2026-12-08', '2026-12-14');
		expect(weeks).toHaveLength(2);
		expect(weeks[0]).toMatchObject({
			date: '2026-12-08',
			end: '2026-12-13',
			eaten: 2000,
			burned: 2400,
			deficit: 400
		});
		expect(weeks[1]).toMatchObject({
			date: '2026-12-14',
			eaten: null,
			burned: 2500,
			deficit: null
		});
	});
});

describe('runs', () => {
	it('breaks lines at missing days', () => {
		expect(runs([1, 2, null, 3, null, null, 4, 5])).toEqual([
			{ start: 0, values: [1, 2] },
			{ start: 3, values: [3] },
			{ start: 6, values: [4, 5] }
		]);
	});
});

describe('deficitBands', () => {
	it('fills one band while burned stays above eaten', () => {
		const bands = deficitBands([
			{ eaten: 1800, burned: 2500 },
			{ eaten: 1900, burned: 2400 },
			{ eaten: 1700, burned: 2600 }
		]);
		expect(bands).toHaveLength(1);
		expect(bands[0].kind).toBe('deficit');
		expect(bands[0].points).toEqual([
			[0, 2500],
			[1, 2400],
			[2, 2600],
			[2, 1700],
			[1, 1900],
			[0, 1800]
		]);
	});

	it('splits where the lines cross', () => {
		const bands = deficitBands([
			{ eaten: 2000, burned: 2400 },
			{ eaten: 2400, burned: 2000 }
		]);
		expect(bands.map((b) => b.kind)).toEqual(['deficit', 'surplus']);
		expect(bands[0].points).toContainEqual([0.5, 2200]);
		expect(bands[1].points).toContainEqual([0.5, 2200]);
	});

	it('runs straight over a missing day', () => {
		const bands = deficitBands([
			{ eaten: 1800, burned: 2500 },
			{ eaten: null, burned: 2500 },
			{ eaten: 2000, burned: 2600 }
		]);
		expect(bands).toHaveLength(1);
		expect(bands[0].points).toEqual([
			[0, 2500],
			[2, 2600],
			[2, 2000],
			[0, 1800]
		]);
	});

	it('finds the crossing inside a gap', () => {
		const bands = deficitBands([
			{ eaten: 2000, burned: 2400 },
			{ eaten: null, burned: null },
			{ eaten: 2400, burned: 2000 }
		]);
		expect(bands[0].points).toContainEqual([1, 2200]);
	});
});

describe('known', () => {
	it('keeps known values with their positions', () => {
		expect(known([1, null, null, 4, 5])).toEqual([
			[0, 1],
			[3, 4],
			[4, 5]
		]);
	});
});

describe('kcalDomain', () => {
	it('rounds outward to whole steps', () => {
		expect(kcalDomain([1450, 2620])).toEqual({ min: 1000, max: 3000, step: 500 });
	});

	it('has a default for an empty window', () => {
		expect(kcalDomain([])).toEqual({ min: 1500, max: 3000, step: 500 });
	});
});

describe('dateTicks', () => {
	it('labels every day of a week when there is room', () => {
		expect(dateTicks('2026-12-10', '2026-12-16', 7)).toHaveLength(7);
	});

	it('marks Mondays for a month', () => {
		const ticks = dateTicks('2026-11-17', '2026-12-16', 10);
		expect(ticks.map((t) => t.date)).toEqual([
			'2026-11-23',
			'2026-11-30',
			'2026-12-07',
			'2026-12-14'
		]);
	});

	it('marks month starts for longer periods and thins them to fit', () => {
		const ticks = dateTicks('2025-12-17', '2026-12-16', 6);
		expect(ticks[0]).toEqual({ date: '2026-01-01', kind: 'month' });
		expect(ticks.length).toBeLessThanOrEqual(6);
	});
});

describe('deficitDomain', () => {
	it('always includes zero and the green-day line', () => {
		expect(deficitDomain([400, 900], 300)).toEqual({ min: -250, max: 1000, step: 250 });
		expect(deficitDomain([-600, 1200], 300)).toEqual({ min: -1000, max: 1500, step: 500 });
		expect(deficitDomain([], 300)).toEqual({ min: -250, max: 500, step: 250 });
	});
});

describe('greenDays', () => {
	it('counts days at or above the green line among known days', () => {
		const daily = [
			{ deficit: 300 },
			{ deficit: 299 },
			{ deficit: null },
			{ deficit: -50 },
			{ deficit: 800 }
		];
		expect(greenDays(daily, 300)).toEqual({ green: 2, known: 4 });
	});
});

describe('nearestIndex', () => {
	it('picks the closest point', () => {
		expect(nearestIndex([0, 10, 20], 14)).toBe(1);
		expect(nearestIndex([0, 10, 20], 16)).toBe(2);
		expect(nearestIndex([0, 10, 20], -5)).toBe(0);
	});
});
