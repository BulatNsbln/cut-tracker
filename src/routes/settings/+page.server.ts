import { loadSettings, settingsActions } from '#pages/settings/server';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = () => loadSettings();
export const actions: Actions = settingsActions;
