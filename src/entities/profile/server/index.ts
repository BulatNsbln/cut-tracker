import { dataPath, readJson, writeAtomic } from '#shared/api/server';
import { parseSettings } from '../lib/parse';
import type { Settings } from '../model/types';

export const SETTINGS_FILE = 'settings.json';

/** `null` when the file does not exist yet, which means first launch. */
export async function readSettings(): Promise<Settings | null> {
	const raw = await readJson(dataPath(SETTINGS_FILE));
	return raw === null ? null : parseSettings(raw);
}

export async function saveSettings(settings: Settings): Promise<void> {
	await writeAtomic(dataPath(SETTINGS_FILE), `${JSON.stringify(settings, null, '\t')}\n`);
}
