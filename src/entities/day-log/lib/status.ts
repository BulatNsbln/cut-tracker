import type { DeficitStatus, NutrientStatus } from '../model/types';

export function deficitStatus(deficitKcal: number | null, greenDayKcal: number): DeficitStatus {
	if (deficitKcal === null) return 'none';
	if (deficitKcal >= greenDayKcal) return 'good';
	if (deficitKcal >= 0) return 'near';
	return 'over';
}

export function nutrientStatus(value: number | null, target: number): NutrientStatus {
	if (value === null) return 'none';
	if (value >= target) return 'met';
	if (value >= 0.75 * target) return 'close';
	return 'low';
}

export const STATUS_COLOR: Record<DeficitStatus | NutrientStatus, string | null> = {
	good: 'var(--good)',
	near: 'var(--near)',
	over: 'var(--over)',
	met: 'var(--good)',
	close: 'var(--near)',
	low: 'var(--over)',
	none: null
};
