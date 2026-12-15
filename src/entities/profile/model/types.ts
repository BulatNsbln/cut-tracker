import type { IsoDate } from '#shared/lib/date';
import type { LocalePreference } from '#shared/lib/i18n';

export type GoalMode = 'date' | 'pace';

/**
 * One goal in the history. The plan line follows a goal from `from` until the next goal starts,
 * so saving a new goal never rewrites the past.
 */
export interface Goal {
	from: IsoDate;
	startWeightKg: number;
	targetWeightKg: number;
	targetDate: IsoDate;
	mode: GoalMode;
	/** Set when the goal was defined by pace instead of a date. */
	paceKgPerWeek?: number;
}

export type TargetMode = 'recommended' | 'custom';

export interface TargetSetting {
	mode: TargetMode;
	/** Used only when `mode` is `custom`. */
	value: number;
}

export interface Targets {
	proteinG: TargetSetting;
	fiberG: TargetSetting;
	/** A day counts as green from this deficit. */
	greenDayKcal: TargetSetting;
}

/** Contents of `settings.json`. */
export interface Settings {
	version: 1;
	goals: Goal[];
	targets: Targets;
	locale: LocalePreference;
}

/** Targets with every value worked out. */
export interface ResolvedTargets {
	proteinG: number;
	fiberG: number;
	greenDayKcal: number;
	recommended: { proteinG: number; fiberG: number; greenDayKcal: number };
}
