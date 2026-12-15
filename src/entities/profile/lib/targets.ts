import type { ResolvedTargets, Settings } from '../model/types';

export const RECOMMENDED_GREEN_DAY_KCAL = 300;
export const FALLBACK_INTAKE_KCAL = 1800;

/** 1.6 g of protein per kg of goal weight, rounded to 5 g. */
export function recommendedProtein(goalWeightKg: number): number {
	return Math.round((1.6 * goalWeightKg) / 5) * 5;
}

/** 14 g of fibre per 1000 kcal eaten. */
export function recommendedFiber(averageIntakeKcal: number | null): number {
	return Math.round((14 * (averageIntakeKcal ?? FALLBACK_INTAKE_KCAL)) / 1000);
}

export function resolveTargets(
	settings: Settings,
	averageIntakeKcal: number | null
): ResolvedTargets {
	const goal = settings.goals[settings.goals.length - 1];
	const recommended = {
		proteinG: recommendedProtein(goal.targetWeightKg),
		fiberG: recommendedFiber(averageIntakeKcal),
		greenDayKcal: RECOMMENDED_GREEN_DAY_KCAL
	};
	const pick = (key: keyof typeof recommended) => {
		const t = settings.targets[key];
		return t.mode === 'custom' ? t.value : recommended[key];
	};
	return {
		proteinG: pick('proteinG'),
		fiberG: pick('fiberG'),
		greenDayKcal: pick('greenDayKcal'),
		recommended
	};
}
