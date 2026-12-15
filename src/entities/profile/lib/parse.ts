import { isIsoDate } from '#shared/lib/date';
import type { LocalePreference } from '#shared/lib/i18n';
import type { Goal, Settings, TargetSetting, Targets } from '../model/types';

export class SettingsError extends Error {
	override name = 'SettingsError';
}

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

function num(o: Obj, key: string, where: string): number {
	const v = o[key];
	if (typeof v !== 'number' || !Number.isFinite(v)) {
		throw new SettingsError(`${where}.${key} must be a number`);
	}
	return v;
}

function date(o: Obj, key: string, where: string): string {
	const v = o[key];
	if (!isIsoDate(v)) throw new SettingsError(`${where}.${key} must be a YYYY-MM-DD date`);
	return v;
}

function parseGoal(raw: unknown, i: number): Goal {
	const where = `goals[${i}]`;
	if (!isObj(raw)) throw new SettingsError(`${where} must be an object`);
	const goal: Goal = {
		from: date(raw, 'from', where),
		startWeightKg: num(raw, 'startWeightKg', where),
		targetWeightKg: num(raw, 'targetWeightKg', where),
		targetDate: date(raw, 'targetDate', where),
		mode: raw.mode === 'pace' ? 'pace' : 'date'
	};
	if (typeof raw.paceKgPerWeek === 'number') goal.paceKgPerWeek = raw.paceKgPerWeek;
	return goal;
}

function parseTarget(raw: unknown, fallback: TargetSetting): TargetSetting {
	if (!isObj(raw)) return fallback;
	const value = typeof raw.value === 'number' && raw.value > 0 ? raw.value : fallback.value;
	return { mode: raw.mode === 'custom' ? 'custom' : 'recommended', value };
}

export const DEFAULT_TARGETS: Targets = {
	proteinG: { mode: 'recommended', value: 115 },
	fiberG: { mode: 'recommended', value: 25 },
	greenDayKcal: { mode: 'recommended', value: 300 }
};

/** Checks `settings.json`. Unknown fields are dropped, missing targets fall back to defaults. */
export function parseSettings(raw: unknown): Settings {
	if (!isObj(raw)) throw new SettingsError('settings.json must hold an object');
	if (!Array.isArray(raw.goals) || raw.goals.length === 0) {
		throw new SettingsError('settings.json needs at least one goal in "goals"');
	}
	const goals = raw.goals.map(parseGoal).sort((a, b) => a.from.localeCompare(b.from));
	const t = isObj(raw.targets) ? raw.targets : {};
	const locale: LocalePreference = raw.locale === 'en' || raw.locale === 'ru' ? raw.locale : 'auto';
	return {
		version: 1,
		goals,
		targets: {
			proteinG: parseTarget(t.proteinG, DEFAULT_TARGETS.proteinG),
			fiberG: parseTarget(t.fiberG, DEFAULT_TARGETS.fiberG),
			greenDayKcal: parseTarget(t.greenDayKcal, DEFAULT_TARGETS.greenDayKcal)
		},
		locale
	};
}
