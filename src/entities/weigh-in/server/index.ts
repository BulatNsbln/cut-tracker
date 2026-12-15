import { dataPath, readText, writeAtomic } from '#shared/api/server';
import { parseWeighInsCsv, serializeWeighInsCsv, upsertWeighIn } from '../lib/csv';
import type { WeighIn } from '../model/types';

export const WEIGHTS_FILE = 'weights.csv';

export async function readWeighIns(): Promise<WeighIn[]> {
	const text = await readText(dataPath(WEIGHTS_FILE));
	return text === null ? [] : parseWeighInsCsv(text);
}

export async function saveWeighIn(entry: WeighIn): Promise<void> {
	const rows = upsertWeighIn(await readWeighIns(), entry);
	await writeAtomic(dataPath(WEIGHTS_FILE), serializeWeighInsCsv(rows));
}
