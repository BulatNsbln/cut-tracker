import { GREEN_ZONE_MAX, GREEN_ZONE_MIN, KCAL_PER_KG } from '#shared/config';
import { addDays, diffDays, type IsoDate } from '#shared/lib/date';
import type { Goal, Settings } from '../model/types';

export function firstGoal(settings: Settings): Goal {
	return settings.goals[0];
}

export function currentGoal(settings: Settings): Goal {
	return settings.goals[settings.goals.length - 1];
}

function goalAt(goals: Goal[], date: IsoDate): Goal {
	let active = goals[0];
	for (const goal of goals) if (goal.from <= date) active = goal;
	return active;
}

function lineValue(goal: Goal, date: IsoDate): number {
	const total = diffDays(goal.from, goal.targetDate);
	if (total <= 0) return goal.targetWeightKg;
	const k = Math.min(1, Math.max(0, diffDays(goal.from, date) / total));
	return goal.startWeightKg - k * (goal.startWeightKg - goal.targetWeightKg);
}

/** Where the plan says the weight should be on a date. */
export function planWeightAt(goals: Goal[], date: IsoDate): number {
	return lineValue(goalAt(goals, date), date);
}

export interface PlanSegment {
	from: IsoDate;
	to: IsoDate;
	fromKg: number;
	toKg: number;
}

/** Straight pieces of the plan line, one per goal, each ending where the next goal starts. */
export function planSegments(goals: Goal[]): PlanSegment[] {
	return goals.map((goal, i) => {
		const next = goals[i + 1];
		const to = next && next.from < goal.targetDate ? next.from : goal.targetDate;
		return { from: goal.from, to, fromKg: goal.startWeightKg, toKg: lineValue(goal, to) };
	});
}

/** kg per week needed to get from `currentKg` to `targetKg` by `targetDate`. */
export function paceForDate(
	currentKg: number,
	targetKg: number,
	today: IsoDate,
	targetDate: IsoDate
): number {
	const days = diffDays(today, targetDate);
	if (days <= 0) return 0;
	return ((currentKg - targetKg) / days) * 7;
}

export function dateForPace(
	currentKg: number,
	targetKg: number,
	today: IsoDate,
	paceKgPerWeek: number
): IsoDate {
	if (paceKgPerWeek <= 0) return today;
	return addDays(today, Math.ceil(((currentKg - targetKg) / paceKgPerWeek) * 7));
}

export function deficitForPace(paceKgPerWeek: number): number {
	return (paceKgPerWeek * KCAL_PER_KG) / 7;
}

export type PaceZone = 'slow' | 'green' | 'fast';

/** Green zone is 0.5–1% of body weight a week. */
export function paceZone(paceKgPerWeek: number, weightKg: number): PaceZone {
	const share = paceKgPerWeek / weightKg;
	if (share < GREEN_ZONE_MIN) return 'slow';
	if (share <= GREEN_ZONE_MAX) return 'green';
	return 'fast';
}

export function greenZoneBounds(weightKg: number): { min: number; max: number } {
	return { min: weightKg * GREEN_ZONE_MIN, max: weightKg * GREEN_ZONE_MAX };
}
