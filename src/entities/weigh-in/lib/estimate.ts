import { KCAL_PER_KG } from '#shared/config';
import type { IsoDate } from '#shared/lib/date';
import type { WeighIn, WeightPoint } from '../model/types';

interface DeficitDay {
	date: IsoDate;
	deficitKcal: number | null;
}

/**
 * Daily weight estimate for rare weigh-ins. Each weigh-in resets the line to the scale;
 * between weigh-ins the line moves by the logged deficit (7700 kcal per kg).
 * Days without a food record move it by nothing.
 */
export function estimateWeights(
	days: DeficitDay[],
	weighIns: WeighIn[],
	start: { date: IsoDate; weightKg: number }
): WeightPoint[] {
	const byDate = new Map(weighIns.map((w) => [w.date, w.weightKg]));
	const earlier = weighIns.filter((w) => w.date <= (days[0]?.date ?? start.date));
	let kg = earlier.length ? earlier[earlier.length - 1].weightKg : start.weightKg;
	const points: WeightPoint[] = [];
	for (const day of days) {
		const scale = byDate.get(day.date);
		if (scale !== undefined) kg = scale;
		else if (day.deficitKcal !== null) kg -= day.deficitKcal / KCAL_PER_KG;
		points.push({ date: day.date, kg: Math.round(kg * 100) / 100 });
	}
	return points;
}
