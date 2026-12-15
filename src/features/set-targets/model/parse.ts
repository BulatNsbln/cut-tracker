import type { TargetSetting, Targets } from '#entities/profile';

export const TARGET_KEYS = ['proteinG', 'fiberG', 'greenDayKcal'] as const;
export type TargetKey = (typeof TARGET_KEYS)[number];
export type TargetErrors = Partial<Record<TargetKey, 'target'>>;

/**
 * Reads `<key>.custom` (checkbox for "own value") and `<key>.value` for each target.
 * A recommended target keeps its last own value, so switching back restores it.
 */
export function parseTargets(
	form: FormData,
	previous: Targets
): { ok: true; value: Targets } | { ok: false; errors: TargetErrors } {
	const errors: TargetErrors = {};
	const next = { ...previous };
	for (const key of TARGET_KEYS) {
		const custom = form.get(`${key}.custom`) === 'on';
		const raw = form.get(`${key}.value`);
		const value =
			typeof raw === 'string' && raw.trim() !== '' ? Number(raw.replace(',', '.')) : NaN;
		if (custom && (!Number.isFinite(value) || value <= 0)) {
			errors[key] = 'target';
			continue;
		}
		const setting: TargetSetting = {
			mode: custom ? 'custom' : 'recommended',
			value: Number.isFinite(value) && value > 0 ? Math.round(value) : previous[key].value
		};
		next[key] = setting;
	}
	return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value: next };
}
