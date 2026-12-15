import { isIsoDate } from '#shared/lib/date';
import type { WeighIn } from '../model/types';

export const CSV_HEADER = 'date,weight_kg,waist_cm';

function toNumber(cell: string | undefined): number | null {
	if (cell === undefined || cell.trim() === '') return null;
	const n = Number(cell.trim().replace(',', '.'));
	return Number.isFinite(n) ? n : null;
}

/** Reads `date,weight_kg,waist_cm`. A header row is optional; `;` and decimal commas are fine. */
export function parseWeighInsCsv(text: string): WeighIn[] {
	const byDate = new Map<string, WeighIn>();
	for (const line of text.split(/\r?\n/)) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) continue;
		const cells = trimmed.includes(';') ? trimmed.split(';') : trimmed.split(',');
		const date = cells[0]?.trim();
		const weightKg = toNumber(cells[1]);
		if (!isIsoDate(date) || weightKg === null) continue;
		byDate.set(date, { date, weightKg, waistCm: toNumber(cells[2]) });
	}
	return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export function serializeWeighInsCsv(rows: WeighIn[]): string {
	const lines = [...rows]
		.sort((a, b) => a.date.localeCompare(b.date))
		.map((r) => `${r.date},${r.weightKg},${r.waistCm ?? ''}`);
	return `${[CSV_HEADER, ...lines].join('\n')}\n`;
}

/** Adds a weigh-in, replacing one on the same date. */
export function upsertWeighIn(rows: WeighIn[], entry: WeighIn): WeighIn[] {
	return [...rows.filter((r) => r.date !== entry.date), entry].sort((a, b) =>
		a.date.localeCompare(b.date)
	);
}
