import { eachDay, type IsoDate } from '#shared/lib/date';
import type { DayRecord, FoodDay, HealthDay } from '../model/types';
import { healthTotal } from './parse';

const FALLBACK_WINDOW = 14;

/**
 * Joins food and health files into one record per day.
 * When Apple Health has nothing for a day, the average of the last two weeks of known
 * expenditure stands in, so a missed export does not turn a good day grey.
 */
export function buildDays(
	food: FoodDay[],
	health: HealthDay[],
	from: IsoDate,
	to: IsoDate
): DayRecord[] {
	const foodBy = new Map(food.map((d) => [d.date, d]));
	const healthBy = new Map(health.map((d) => [d.date, d]));
	const firstKnown = [...health]
		.sort((a, b) => a.date.localeCompare(b.date))
		.map(healthTotal)
		.filter((v): v is number => v !== null)
		.slice(0, FALLBACK_WINDOW);
	const recent: number[] = [...firstKnown];

	const days: DayRecord[] = [];
	for (const date of eachDay(from, to)) {
		const f = foodBy.get(date);
		const h = healthBy.get(date);
		const known = h ? healthTotal(h) : null;
		let expenditure: number | null = known;
		let source: DayRecord['expenditureSource'] = known !== null ? 'health' : null;
		if (known !== null) {
			recent.push(known);
			if (recent.length > FALLBACK_WINDOW) recent.shift();
		} else if (recent.length > 0) {
			expenditure = recent.reduce((s, v) => s + v, 0) / recent.length;
			source = 'average';
		}
		const intake = f ? f.kcal : null;
		days.push({
			date,
			intakeKcal: intake,
			expenditureKcal: expenditure === null ? null : Math.round(expenditure),
			expenditureSource: source,
			deficitKcal:
				intake !== null && expenditure !== null ? Math.round(expenditure - intake) : null,
			proteinG: f?.proteinG ?? null,
			fiberG: f?.fiberG ?? null,
			steps: h?.steps ?? null
		});
	}
	return days;
}
