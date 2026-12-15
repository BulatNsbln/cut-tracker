import { dataPath, readJsonFolder } from '#shared/api/server';
import { parseFoodDay, parseHealthDay } from '../lib/parse';
import type { FoodDay, HealthDay } from '../model/types';

export const FOOD_DIR = 'food';
export const HEALTH_DIR = 'health';

export interface FolderRead<T> {
	days: T[];
	/** Files that could not be read or had no usable numbers. */
	skipped: string[];
}

async function readFolder<T extends { date: string }>(
	dir: string,
	parse: (raw: unknown, file: string) => T | null
): Promise<FolderRead<T>> {
	const { items, broken } = await readJsonFolder(dataPath(dir));
	const byDate = new Map<string, T>();
	const skipped = [...broken];
	for (const { file, data } of items) {
		const day = parse(data, file);
		if (day) byDate.set(day.date, day);
		else skipped.push(file);
	}
	const days = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
	return { days, skipped };
}

export function readFood(): Promise<FolderRead<FoodDay>> {
	return readFolder(FOOD_DIR, parseFoodDay);
}

export function readHealth(): Promise<FolderRead<HealthDay>> {
	return readFolder(HEALTH_DIR, parseHealthDay);
}
