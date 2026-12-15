import { dashboardActions, loadDashboard } from '#pages/dashboard/server';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = () => loadDashboard();
export const actions: Actions = dashboardActions;
