import { addDays, diffDays, type IsoDate } from '#shared/lib/date';
import type { DayRecord } from '../model/types';

export const SPARE_EVERY_DAYS = 7;

export interface Streak {
	current: number;
	best: number;
	/** Days that missed but were forgiven by the spare day. */
	forgiven: IsoDate[];
	spareAvailable: boolean;
	nextSpare: IsoDate | null;
}

/**
 * A forgiving streak: one missed day per 7 keeps the run alive instead of resetting it.
 * A day counts when its deficit reaches `greenDayKcal`. Days after `until` are ignored,
 * so today does not break the streak before its data arrives.
 */
export function computeStreak(days: DayRecord[], greenDayKcal: number, until: IsoDate): Streak {
	let current = 0;
	let best = 0;
	let lastSpare: IsoDate | null = null;
	const forgiven: IsoDate[] = [];

	for (const day of days) {
		if (day.date > until) break;
		const ok = day.deficitKcal !== null && day.deficitKcal >= greenDayKcal;
		if (ok) {
			current += 1;
		} else if (
			current > 0 &&
			(lastSpare === null || diffDays(lastSpare, day.date) >= SPARE_EVERY_DAYS)
		) {
			lastSpare = day.date;
			forgiven.push(day.date);
		} else {
			current = 0;
		}
		best = Math.max(best, current);
	}

	const spareAvailable = lastSpare === null || diffDays(lastSpare, until) >= SPARE_EVERY_DAYS;
	const nextSpare = !spareAvailable && lastSpare ? addDays(lastSpare, SPARE_EVERY_DAYS) : null;
	return { current, best, forgiven, spareAvailable, nextSpare };
}
