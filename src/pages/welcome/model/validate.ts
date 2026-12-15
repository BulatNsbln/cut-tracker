import { isIsoDate, type IsoDate } from '#shared/lib/date';
import { DEFAULT_TARGETS, type Settings } from '#entities/profile';
import type { WeighIn } from '#entities/weigh-in';
import { validateGoal, type GoalErrors } from '#features/set-goal';
import { parseTargets, type TargetErrors } from '#features/set-targets';
import { readNumber, type WeighInErrors } from '#features/log-weigh-in';

export interface WelcomeErrors {
	start?: WeighInErrors;
	goal?: GoalErrors;
	targets?: TargetErrors;
}

/** First launch: starting weigh-in, first goal and targets, all from one form. */
export function validateWelcome(
	form: FormData,
	today: IsoDate
):
	| { ok: true; settings: Settings; start: WeighIn }
	| { ok: false; errors: WelcomeErrors; step: 1 | 2 | 3 } {
	const start: WeighInErrors = {};
	const date = form.get('startDate');
	const weight = readNumber(form.get('startWeightKg'));
	const waist = readNumber(form.get('waistCm'));
	if (!isIsoDate(date)) start.date = 'date';
	else if (date > today) start.date = 'dateNotFuture';
	if (weight === null || Number.isNaN(weight) || weight < 30 || weight > 300)
		start.weight = 'weight';
	if (waist !== null && (Number.isNaN(waist) || waist < 40 || waist > 200)) start.waist = 'waist';
	if (Object.keys(start).length) return { ok: false, errors: { start }, step: 1 };

	const startDate = date as IsoDate;
	const startKg = Math.round((weight as number) * 10) / 10;
	const goal = validateGoal(form, { today: startDate, currentKg: startKg });
	if (!goal.ok) return { ok: false, errors: { goal: goal.errors }, step: 2 };
	if (goal.value.targetDate <= today) {
		return { ok: false, errors: { goal: { targetDate: 'goalDateFuture' } }, step: 2 };
	}

	const targets = parseTargets(form, DEFAULT_TARGETS);
	if (!targets.ok) return { ok: false, errors: { targets: targets.errors }, step: 3 };

	return {
		ok: true,
		settings: { version: 1, goals: [goal.value], targets: targets.value, locale: 'auto' },
		start: {
			date: startDate,
			weightKg: startKg,
			waistCm: waist === null ? null : Math.round(waist)
		}
	};
}
