import { fail, redirect, type RequestEvent } from '@sveltejs/kit';
import { displayPath } from '#shared/api/server';
import { localToday } from '#shared/lib/date';
import { readSettings, saveSettings } from '#entities/profile/server';
import { saveWeighIn } from '#entities/weigh-in/server';
import { validateWelcome } from '../model/validate';

export async function loadWelcome() {
	if (await readSettings()) redirect(303, '/');
	return { today: localToday(), dataDir: displayPath() };
}

async function createProfile({ request }: RequestEvent) {
	if (await readSettings()) redirect(303, '/');
	const result = validateWelcome(await request.formData(), localToday());
	if (!result.ok) return fail(400, { errors: result.errors, step: result.step });
	await saveWeighIn(result.start);
	await saveSettings(result.settings);
	redirect(303, '/');
}

export const welcomeActions = { default: createProfile };
