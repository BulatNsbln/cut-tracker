import { redirect } from '@sveltejs/kit';
import { displayPath } from '#shared/api/server';
import { localToday } from '#shared/lib/date';
import { readFood, readHealth } from '#entities/day-log/server';
import { currentGoal, resolveTargets } from '#entities/profile';
import { readSettings } from '#entities/profile/server';
import { readWeighIns } from '#entities/weigh-in/server';
import { currentWeight, saveGoal } from '#features/set-goal/server';
import { saveTargets } from '#features/set-targets/server';
import { setLocale } from '#features/switch-locale/server';
import { setTheme } from '#features/switch-theme/server';

export async function loadSettings() {
	const settings = await readSettings();
	if (!settings) redirect(303, '/welcome');
	const today = localToday();
	const [food, health, weighIns, currentKg] = await Promise.all([
		readFood(),
		readHealth(),
		readWeighIns(),
		currentWeight(settings, today)
	]);
	const recent = food.days.slice(-28).map((d) => d.kcal);
	const avg = recent.length ? recent.reduce((s, v) => s + v, 0) / recent.length : null;
	return {
		settings,
		goal: currentGoal(settings),
		currentKg,
		today,
		targets: resolveTargets(settings, avg),
		data: {
			folder: displayPath(),
			settingsFile: displayPath('settings.json'),
			food: {
				count: food.days.length,
				last: food.days.at(-1)?.date ?? null,
				skipped: food.skipped
			},
			health: {
				count: health.days.length,
				last: health.days.at(-1)?.date ?? null,
				skipped: health.skipped
			},
			weighIns: { count: weighIns.length, last: weighIns.at(-1)?.date ?? null }
		}
	};
}

export const settingsActions = { saveGoal, saveTargets, setLocale, setTheme };
