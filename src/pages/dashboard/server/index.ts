import { redirect } from '@sveltejs/kit';
import { localToday } from '#shared/lib/date';
import { displayPath } from '#shared/api/server';
import { readFood, readHealth } from '#entities/day-log/server';
import { readSettings } from '#entities/profile/server';
import { readWeighIns } from '#entities/weigh-in/server';
import { logWeighIn } from '#features/log-weigh-in/server';
import { buildDashboard } from '../model/build-dashboard';

export async function loadDashboard() {
	const settings = await readSettings();
	if (!settings) redirect(303, '/welcome');
	const [food, health, weighIns] = await Promise.all([readFood(), readHealth(), readWeighIns()]);
	return {
		dashboard: buildDashboard({
			settings,
			food: food.days,
			health: health.days,
			weighIns,
			today: localToday()
		}),
		dataDir: displayPath()
	};
}

export const dashboardActions = { logWeighIn };
