import { loadWelcome, welcomeActions } from '#pages/welcome/server';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = () => loadWelcome();
export const actions: Actions = welcomeActions;
