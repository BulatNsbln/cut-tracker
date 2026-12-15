import { addDays, isIsoDate, type IsoDate } from '#shared/lib/date';
import { dateForPace, type Goal, type GoalMode } from '#entities/profile';

export type GoalErrorCode = 'weight' | 'goalBelowCurrent' | 'goalDateFuture' | 'pace';
export type GoalErrors = Partial<
	Record<'targetWeightKg' | 'targetDate' | 'paceKgPerWeek', GoalErrorCode>
>;

export const PACE_MIN = 0.1;
export const PACE_MAX = 1.5;

function num(raw: FormDataEntryValue | null): number {
	if (typeof raw !== 'string' || raw.trim() === '') return NaN;
	return Number(raw.trim().replace(',', '.'));
}

/**
 * Builds a goal from the form. The new goal starts today from the current weight,
 * so the plan line changes from today on.
 */
export function validateGoal(
	form: FormData,
	ctx: { today: IsoDate; currentKg: number }
): { ok: true; value: Goal } | { ok: false; errors: GoalErrors } {
	const errors: GoalErrors = {};
	const mode: GoalMode = form.get('mode') === 'pace' ? 'pace' : 'date';
	const target = num(form.get('targetWeightKg'));
	const startKg = Math.round(ctx.currentKg * 10) / 10;

	if (!Number.isFinite(target) || target < 30 || target > 300) errors.targetWeightKg = 'weight';
	else if (target >= startKg) errors.targetWeightKg = 'goalBelowCurrent';

	let targetDate: IsoDate | null = null;
	let pace: number | undefined;
	if (mode === 'date') {
		const raw = form.get('targetDate');
		if (!isIsoDate(raw) || raw <= ctx.today) errors.targetDate = 'goalDateFuture';
		else targetDate = raw;
	} else {
		pace = num(form.get('paceKgPerWeek'));
		if (!Number.isFinite(pace) || pace < PACE_MIN || pace > PACE_MAX) errors.paceKgPerWeek = 'pace';
		else if (!errors.targetWeightKg) targetDate = dateForPace(startKg, target, ctx.today, pace);
	}

	if (Object.keys(errors).length > 0 || !targetDate) return { ok: false, errors };
	const goal: Goal = {
		from: ctx.today,
		startWeightKg: startKg,
		targetWeightKg: Math.round(target * 10) / 10,
		targetDate,
		mode
	};
	if (mode === 'pace' && pace !== undefined) goal.paceKgPerWeek = Math.round(pace * 100) / 100;
	return { ok: true, value: goal };
}

/** Adds a goal to the history; a second goal on the same day replaces the first. */
export function appendGoal(goals: Goal[], goal: Goal): Goal[] {
	return [...goals.filter((g) => g.from !== goal.from), goal].sort((a, b) =>
		a.from.localeCompare(b.from)
	);
}

export function defaultTargetDate(today: IsoDate): IsoDate {
	return addDays(today, 365);
}
