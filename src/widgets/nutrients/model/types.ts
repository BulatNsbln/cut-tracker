import type { NutrientStatus } from '#entities/day-log';

export interface Series {
	target: number;
	days: { date: string; value: number | null; status: NutrientStatus }[];
	latest: { date: string; value: number } | null;
	onTarget: number;
	average: number | null;
}
