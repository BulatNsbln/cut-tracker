import { error, fail, type RequestEvent } from '@sveltejs/kit';
import { readSettings, saveSettings } from '#entities/profile/server';
import { parseTargets } from '../model/parse';

/** Form action: saves protein, fibre and green-day targets. */
export async function saveTargets({ request }: RequestEvent) {
	const settings = await readSettings();
	if (!settings) error(409, 'settings.json is missing');
	const result = parseTargets(await request.formData(), settings.targets);
	if (!result.ok) return fail(400, { targets: { errors: result.errors } });
	await saveSettings({ ...settings, targets: result.value });
	return { targets: { saved: true } };
}
