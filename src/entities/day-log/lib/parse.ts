import { isIsoDate } from '#shared/lib/date';
import type { FoodDay, HealthDay } from '../model/types';

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

function optNum(o: Obj, ...keys: string[]): number | null {
	for (const key of keys) {
		const v = o[key];
		if (typeof v === 'number' && Number.isFinite(v)) return v;
	}
	return null;
}

/** The file name is the fallback date, so `{ "kcal": 1800 }` in `2026-12-15.json` is enough. */
function dateOf(o: Obj, fileName: string): string | null {
	if (isIsoDate(o.date)) return o.date;
	const fromName = fileName.slice(0, 10);
	return isIsoDate(fromName) ? fromName : null;
}

export function parseFoodDay(raw: unknown, fileName: string): FoodDay | null {
	if (!isObj(raw)) return null;
	const date = dateOf(raw, fileName);
	const kcal = optNum(raw, 'kcal', 'calories');
	if (!date || kcal === null) return null;
	return {
		date,
		kcal,
		proteinG: optNum(raw, 'proteinG', 'protein'),
		fiberG: optNum(raw, 'fiberG', 'fibreG', 'fiber', 'fibre')
	};
}

export function parseHealthDay(raw: unknown, fileName: string): HealthDay | null {
	if (!isObj(raw)) return null;
	const date = dateOf(raw, fileName);
	if (!date) return null;
	return {
		date,
		activeKcal: optNum(raw, 'activeKcal', 'active'),
		basalKcal: optNum(raw, 'basalKcal', 'restingKcal', 'basal', 'resting'),
		totalKcal: optNum(raw, 'totalKcal', 'total'),
		steps: optNum(raw, 'steps')
	};
}

export function healthTotal(day: HealthDay): number | null {
	if (day.totalKcal !== null) return day.totalKcal;
	if (day.activeKcal !== null && day.basalKcal !== null) return day.activeKcal + day.basalKcal;
	return null;
}
