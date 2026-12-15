import type { IsoDate } from '#shared/lib/date';

/** A row of `weights.csv`. Weigh-ins can be months apart. */
export interface WeighIn {
	date: IsoDate;
	weightKg: number;
	waistCm: number | null;
}

/** Weight on a day: the last weigh-in minus the deficit logged since then. */
export interface WeightPoint {
	date: IsoDate;
	kg: number;
}
