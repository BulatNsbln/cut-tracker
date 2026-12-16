import {
	addDays,
	addMonths,
	diffDays,
	eachDay,
	maxDate,
	minDate,
	startOfWeek,
	type IsoDate
} from '#shared/lib/date';
import type { DayRecord } from '#entities/day-log';

export type Period = '1w' | '1m' | '3m' | '6m' | '1y';

export const PERIODS: readonly Period[] = ['1w', '1m', '3m', '6m', '1y'];

const PERIOD_MONTHS: Record<Exclude<Period, '1w'>, number> = {
	'1m': 1,
	'3m': 3,
	'6m': 6,
	'1y': 12
};

/** First day of a period that ends on `end`, inclusive: a week is 7 days, a month is a calendar month. */
export function periodStart(period: Period, end: IsoDate): IsoDate {
	if (period === '1w') return addDays(end, -6);
	return addDays(addMonths(end, -PERIOD_MONTHS[period]), 1);
}

/** Long periods show one point per week, the way stock charts thin out a year. */
export const WEEKLY_PERIODS: readonly Period[] = ['6m', '1y'];

export interface EnergyPoint {
	/** First day the point covers. */
	date: IsoDate;
	/** Last day the point covers: the same day, or the end of its week. */
	end: IsoDate;
	/** Where the point sits, in days from the window start (the middle of a week). */
	offset: number;
	eaten: number | null;
	burned: number | null;
	/** Burned comes from the 14-day average, not from Apple Health. */
	burnedEstimated: boolean;
	deficit: number | null;
}

export interface EnergySummary {
	/** Calendar days in the window. */
	days: number;
	/** Days with a food record. */
	logged: number;
	/** Averages over the days that have both numbers, so they compare like for like. */
	eaten: number | null;
	burned: number | null;
	deficit: number | null;
}

export interface EnergyWindow {
	from: IsoDate;
	to: IsoDate;
	points: EnergyPoint[];
	/** Every day of the window, also when `points` holds weeks. */
	daily: EnergyPoint[];
	summary: EnergySummary;
	hasEstimate: boolean;
	weekly: boolean;
}

function average(values: number[]): number | null {
	return values.length ? values.reduce((s, v) => s + v, 0) / values.length : null;
}

/**
 * The days a period shows, one point per calendar day ending on `asOf`.
 * The window never starts before the first tracked day, so a new goal fills the chart
 * instead of hugging its right edge.
 */
export function energyWindow(days: DayRecord[], period: Period, asOf: IsoDate): EnergyWindow {
	const byDate = new Map(days.map((d) => [d.date, d]));
	const first = days.reduce<IsoDate | null>(
		(min, d) => (min === null || d.date < min ? d.date : min),
		null
	);
	const from = first ? maxDate(periodStart(period, asOf), first) : periodStart(period, asOf);
	const to = maxDate(asOf, from);

	const daily: EnergyPoint[] = [];
	for (const date of eachDay(from, to)) {
		const d = byDate.get(date);
		daily.push({
			date,
			end: date,
			offset: diffDays(from, date),
			eaten: d?.intakeKcal ?? null,
			burned: d?.expenditureKcal ?? null,
			burnedEstimated: d?.expenditureSource === 'average',
			deficit: d?.deficitKcal ?? null
		});
	}

	const complete = daily.filter((p) => p.eaten !== null && p.burned !== null);
	const weekly = WEEKLY_PERIODS.includes(period);
	return {
		from,
		to,
		weekly,
		points: weekly ? byWeek(daily, from, to) : daily,
		daily,
		hasEstimate: daily.some((p) => p.burned !== null && p.burnedEstimated),
		summary: {
			days: daily.length,
			logged: daily.filter((p) => p.eaten !== null).length,
			eaten: average(complete.map((p) => p.eaten as number)),
			burned: average(complete.map((p) => p.burned as number)),
			deficit: average(complete.map((p) => (p.burned as number) - (p.eaten as number)))
		}
	};
}

/**
 * Daily averages per Monday-to-Sunday week. Burned is averaged over the days with food logged,
 * so eaten and burned describe the same days; a week with no food keeps its burned average.
 */
export function byWeek(daily: EnergyPoint[], from: IsoDate, to: IsoDate): EnergyPoint[] {
	const groups = new Map<IsoDate, EnergyPoint[]>();
	for (const p of daily) {
		const key = startOfWeek(p.date);
		const list = groups.get(key);
		if (list) list.push(p);
		else groups.set(key, [p]);
	}
	return [...groups.entries()].map(([week, days]) => {
		const date = maxDate(week, from);
		const end = minDate(addDays(week, 6), to);
		const complete = days.filter((d) => d.eaten !== null && d.burned !== null);
		const withBurned = days.filter((d) => d.burned !== null);
		const burnedFrom = complete.length ? complete : withBurned;
		const eaten = average(days.map((d) => d.eaten).filter((v): v is number => v !== null));
		const burned = average(burnedFrom.map((d) => d.burned as number));
		return {
			date,
			end,
			offset: (diffDays(from, date) + diffDays(from, end)) / 2,
			eaten: eaten === null ? null : Math.round(eaten),
			burned: burned === null ? null : Math.round(burned),
			burnedEstimated: burnedFrom.length > 0 && burnedFrom.every((d) => d.burnedEstimated),
			deficit: eaten !== null && burned !== null ? Math.round(burned - eaten) : null
		};
	});
}

/** Unbroken stretches of known values: a missing day breaks the line instead of bridging it. */
export function runs(values: (number | null)[]): { start: number; values: number[] }[] {
	const out: { start: number; values: number[] }[] = [];
	let current: { start: number; values: number[] } | null = null;
	values.forEach((v, i) => {
		if (v === null) {
			current = null;
			return;
		}
		if (!current) {
			current = { start: i, values: [] };
			out.push(current);
		}
		current.values.push(v);
	});
	return out;
}

/** Known values with their positions, so a line can run straight over days without data. */
export function known(values: (number | null)[]): [number, number][] {
	const out: [number, number][] = [];
	values.forEach((v, i) => {
		if (v !== null) out.push([i, v]);
	});
	return out;
}

export type BandKind = 'deficit' | 'surplus';

/** A shape between the two lines, in data coordinates: x is the day index, y is kcal. */
export interface Band {
	kind: BandKind;
	points: [number, number][];
}

/**
 * The area between burned and eaten, split where the lines cross: green where you burned
 * more than you ate, orange where you ate more. Days missing either number are skipped, so the
 * area runs straight from one known day to the next, like the lines.
 */
export function deficitBands(points: Pick<EnergyPoint, 'eaten' | 'burned'>[]): Band[] {
	const full = points.flatMap((p, i) =>
		p.eaten !== null && p.burned !== null ? [{ i, eaten: p.eaten, burned: p.burned }] : []
	);
	const bands: Band[] = [];
	let top: [number, number][] = [];
	let bottom: [number, number][] = [];
	let kind: BandKind | null = null;

	const close = () => {
		if (kind && top.length > 1) bands.push({ kind, points: [...top, ...bottom.reverse()] });
		top = [];
		bottom = [];
		kind = null;
	};

	for (let k = 0; k + 1 < full.length; k++) {
		const a = full[k];
		const b = full[k + 1];
		const d0 = a.burned - a.eaten;
		const d1 = b.burned - b.eaten;
		if (d0 * d1 < 0) {
			// The lines cross between the two days.
			const t = d0 / (d0 - d1);
			const cross: [number, number] = [a.i + t * (b.i - a.i), a.eaten + t * (b.eaten - a.eaten)];
			const firstKind: BandKind = d0 > 0 ? 'deficit' : 'surplus';
			if (kind !== firstKind) {
				close();
				kind = firstKind;
				top.push([a.i, a.burned]);
				bottom.push([a.i, a.eaten]);
			}
			top.push(cross);
			bottom.push(cross);
			close();
			kind = d1 > 0 ? 'deficit' : 'surplus';
			top.push(cross, [b.i, b.burned]);
			bottom.push(cross, [b.i, b.eaten]);
			continue;
		}
		const next: BandKind = d0 + d1 >= 0 ? 'deficit' : 'surplus';
		if (kind !== next) {
			close();
			kind = next;
			top.push([a.i, a.burned]);
			bottom.push([a.i, a.eaten]);
		}
		top.push([b.i, b.burned]);
		bottom.push([b.i, b.eaten]);
	}
	close();
	return bands;
}

/** Round kcal bounds with a little air, so the lines never touch the edges. */
export function kcalDomain(values: number[]): { min: number; max: number; step: number } {
	if (!values.length) return { min: 1500, max: 3000, step: 500 };
	const lo = Math.min(...values);
	const hi = Math.max(...values);
	const step = hi - lo > 2500 ? 1000 : 500;
	let min = Math.floor((lo - 150) / step) * step;
	let max = Math.ceil((hi + 150) / step) * step;
	if (max - min < step * 2) {
		min -= step / 2;
		max += step / 2;
	}
	return { min: Math.max(0, min), max, step };
}

export interface DateTick {
	date: IsoDate;
	kind: 'day' | 'month';
}

/** Date labels for the bottom axis: days for short windows, months for long ones, thinned to fit. */
export function dateTicks(from: IsoDate, to: IsoDate, maxLabels: number): DateTick[] {
	const span = diffDays(from, to) + 1;
	const all: DateTick[] = [];
	if (span <= 45) {
		const daily = span <= 8;
		for (const date of eachDay(from, to)) {
			// Weekly marks fall on Mondays.
			if (daily || new Date(`${date}T12:00:00Z`).getUTCDay() === 1) all.push({ date, kind: 'day' });
		}
	} else {
		const monthStart = `${from.slice(0, 7)}-01`;
		const firstMonth = from === monthStart ? from : addMonths(monthStart, 1);
		for (let m = firstMonth; m <= to; m = addMonths(m, 1)) {
			all.push({ date: m, kind: 'month' });
		}
	}
	const step = Math.max(1, Math.ceil(all.length / Math.max(1, maxLabels)));
	return all.filter((_, i) => i % step === 0);
}

/** Kcal bounds around signed values that always show zero and the green-day line. */
export function deficitDomain(
	values: number[],
	greenDayKcal: number
): { min: number; max: number; step: number } {
	const lo = Math.min(0, ...values);
	const hi = Math.max(greenDayKcal, ...values);
	const step = hi - lo > 1500 ? 500 : 250;
	return {
		min: Math.floor((lo - 100) / step) * step,
		max: Math.ceil((hi + 100) / step) * step,
		step
	};
}

/** Days with a deficit of at least `greenDayKcal`, out of days with a deficit known. */
export function greenDays(
	daily: Pick<EnergyPoint, 'deficit'>[],
	greenDayKcal: number
): { green: number; known: number } {
	const known = daily.filter((d) => d.deficit !== null);
	return {
		green: known.filter((d) => (d.deficit as number) >= greenDayKcal).length,
		known: known.length
	};
}

/** Index of the point whose x is closest to `x`. */
export function nearestIndex(xs: number[], x: number): number {
	let best = 0;
	xs.forEach((v, i) => {
		if (Math.abs(v - x) < Math.abs(xs[best] - x)) best = i;
	});
	return best;
}
