import { isIsoDate, type IsoDate } from '#shared/lib/date';
import type { WeighIn } from '#entities/weigh-in';

export type WeighInErrors = Partial<
	Record<'date' | 'weight' | 'waist', 'date' | 'dateNotFuture' | 'weight' | 'waist'>
>;

export function readNumber(raw: FormDataEntryValue | null): number | null {
	if (typeof raw !== 'string' || raw.trim() === '') return null;
	const n = Number(raw.trim().replace(',', '.'));
	return Number.isFinite(n) ? n : NaN;
}

export function validateWeighIn(
	form: FormData,
	today: IsoDate
): { ok: true; value: WeighIn } | { ok: false; errors: WeighInErrors } {
	const errors: WeighInErrors = {};
	const date = form.get('date');
	const weight = readNumber(form.get('weightKg'));
	const waist = readNumber(form.get('waistCm'));
	if (!isIsoDate(date)) errors.date = 'date';
	else if (date > today) errors.date = 'dateNotFuture';
	if (weight === null || Number.isNaN(weight) || weight < 30 || weight > 300)
		errors.weight = 'weight';
	if (waist !== null && (Number.isNaN(waist) || waist < 40 || waist > 200)) errors.waist = 'waist';
	if (Object.keys(errors).length > 0) return { ok: false, errors };
	return {
		ok: true,
		value: {
			date: date as string,
			weightKg: Math.round((weight as number) * 10) / 10,
			waistCm: waist === null ? null : Math.round(waist)
		}
	};
}
