import { describe, expect, it } from 'vitest';
import { addDays, type IsoDate } from '#shared/lib/date';
import type { DayRecord } from '../model/types';
import { computeStreak } from './streak';

const START = '2026-12-01' as IsoDate;

/** `pattern`: `g` green day, `r` red day, `.` no record. */
function days(pattern: string): DayRecord[] {
	return [...pattern].map((c, i) => ({
		date: addDays(START, i),
		intakeKcal: c === '.' ? null : 2000,
		expenditureKcal: 2500,
		expenditureSource: 'health',
		deficitKcal: c === 'g' ? 500 : c === 'r' ? -100 : null,
		proteinG: null,
		fiberG: null,
		steps: null
	}));
}

describe('computeStreak', () => {
	it('counts green days in a row', () => {
		const s = computeStreak(days('ggggg'), 300, addDays(START, 4));
		expect(s.current).toBe(5);
		expect(s.best).toBe(5);
		expect(s.spareAvailable).toBe(true);
	});

	it('forgives one slip per week', () => {
		const s = computeStreak(days('gggrggg'), 300, addDays(START, 6));
		expect(s.current).toBe(6);
		expect(s.forgiven).toEqual([addDays(START, 3)]);
		expect(s.spareAvailable).toBe(false);
		expect(s.nextSpare).toBe(addDays(START, 10));
	});

	it('breaks on a second slip within a week', () => {
		const s = computeStreak(days('ggrgrgg'), 300, addDays(START, 6));
		expect(s.current).toBe(2);
		expect(s.best).toBe(3);
	});

	it('ignores days after the cut-off', () => {
		const s = computeStreak(days('gggrr'), 300, addDays(START, 2));
		expect(s.current).toBe(3);
	});
});
