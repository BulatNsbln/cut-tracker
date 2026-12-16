/**
 * Calendar dates are plain `YYYY-MM-DD` strings. All arithmetic runs at UTC noon,
 * so daylight-saving shifts never move a day.
 */
export type IsoDate = string;

const DAY_MS = 86_400_000;
const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: unknown): value is IsoDate {
	if (typeof value !== 'string' || !ISO_RE.test(value)) return false;
	return toIso(fromIso(value)) === value;
}

export function fromIso(iso: IsoDate): Date {
	return new Date(`${iso}T12:00:00Z`);
}

export function toIso(date: Date): IsoDate {
	return date.toISOString().slice(0, 10);
}

export function addDays(iso: IsoDate, days: number): IsoDate {
	const d = fromIso(iso);
	d.setUTCDate(d.getUTCDate() + days);
	return toIso(d);
}

/** Same day `months` later or earlier; the 31st of a shorter month becomes its last day. */
export function addMonths(iso: IsoDate, months: number): IsoDate {
	const [y, m, d] = iso.split('-').map(Number);
	const index = y * 12 + (m - 1) + months;
	const year = Math.floor(index / 12);
	const month = (index % 12) + 1;
	const day = Math.min(d, daysInMonth(year, month));
	return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function diffDays(from: IsoDate, to: IsoDate): number {
	return Math.round((fromIso(to).getTime() - fromIso(from).getTime()) / DAY_MS);
}

/** 0 = Monday … 6 = Sunday. */
export function weekday(iso: IsoDate): number {
	return (fromIso(iso).getUTCDay() + 6) % 7;
}

export function startOfWeek(iso: IsoDate): IsoDate {
	return addDays(iso, -weekday(iso));
}

export function monthKey(iso: IsoDate): string {
	return iso.slice(0, 7);
}

export function daysInMonth(year: number, month: number): number {
	return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Today on the machine running the server, in its own time zone. */
export function localToday(now: Date = new Date()): IsoDate {
	const y = now.getFullYear();
	const m = String(now.getMonth() + 1).padStart(2, '0');
	const d = String(now.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
}

export function* eachDay(from: IsoDate, to: IsoDate): Generator<IsoDate> {
	for (let d = from; d <= to; d = addDays(d, 1)) yield d;
}

export function minDate(a: IsoDate, b: IsoDate): IsoDate {
	return a < b ? a : b;
}

export function maxDate(a: IsoDate, b: IsoDate): IsoDate {
	return a > b ? a : b;
}
