import type { IsoDate } from '#shared/lib/date';

/** `food/YYYY-MM-DD.json`: the day's totals from the food diary. */
export interface FoodDay {
	date: IsoDate;
	kcal: number;
	proteinG: number | null;
	fiberG: number | null;
}

/** `health/YYYY-MM-DD.json`: energy burned and steps from Apple Health. */
export interface HealthDay {
	date: IsoDate;
	activeKcal: number | null;
	basalKcal: number | null;
	/** Optional total; when absent it is active + basal. */
	totalKcal: number | null;
	steps: number | null;
}

export type ExpenditureSource = 'health' | 'average';

/** One calendar day with everything known about it. */
export interface DayRecord {
	date: IsoDate;
	intakeKcal: number | null;
	expenditureKcal: number | null;
	expenditureSource: ExpenditureSource | null;
	/** Burned minus eaten; `null` when there is no food record. */
	deficitKcal: number | null;
	proteinG: number | null;
	fiberG: number | null;
	steps: number | null;
}

export type DeficitStatus = 'good' | 'near' | 'over' | 'none';
export type NutrientStatus = 'met' | 'close' | 'low' | 'none';
