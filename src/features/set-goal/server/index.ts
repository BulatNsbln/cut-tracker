import { error, fail, type RequestEvent } from '@sveltejs/kit';
import { localToday } from '#shared/lib/date';
import { buildDays } from '#entities/day-log';
import { readFood, readHealth } from '#entities/day-log/server';
import { firstGoal, type Settings } from '#entities/profile';
import { readSettings, saveSettings } from '#entities/profile/server';
import { estimateWeights } from '#entities/weigh-in';
import { readWeighIns } from '#entities/weigh-in/server';
import { appendGoal, validateGoal } from '../model/validate';

/** Today's weight: last weigh-in minus the deficit logged since then. */
export async function currentWeight(settings: Settings, today = localToday()): Promise<number> {
	const start = firstGoal(settings);
	if (today < start.from) return start.startWeightKg;
	const [food, health, weighIns] = await Promise.all([readFood(), readHealth(), readWeighIns()]);
	const days = buildDays(food.days, health.days, start.from, today);
	const points = estimateWeights(days, weighIns, {
		date: start.from,
		weightKg: start.startWeightKg
	});
	return points.at(-1)?.kg ?? start.startWeightKg;
}

/** Form action: saves a new goal that starts today. */
export async function saveGoal({ request }: RequestEvent) {
	const settings = await readSettings();
	if (!settings) error(409, 'settings.json is missing');
	const today = localToday();
	const result = validateGoal(await request.formData(), {
		today,
		currentKg: await currentWeight(settings, today)
	});
	if (!result.ok) return fail(400, { goal: { errors: result.errors } });
	await saveSettings({ ...settings, goals: appendGoal(settings.goals, result.value) });
	return { goal: { saved: true } };
}
