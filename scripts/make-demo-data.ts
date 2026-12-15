/**
 * Writes made-up data to ./demo-data (or the folder given as the first argument):
 * about six months of food and Apple Health days ending yesterday, three rare weigh-ins
 * and a settings.json. Runs with plain Node 22.18+, no dependencies.
 */
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const out = path.resolve(process.argv[2] ?? 'demo-data');
const DAYS = 187;
const START_KG = 99;
const GOAL_KG = 73;

function mulberry32(seed: number) {
	return () => {
		seed |= 0;
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
const rand = mulberry32(7);
const gauss = (mean: number, sd: number) => {
	const u = 1 - rand();
	const v = rand();
	return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (s: string, n: number) => {
	const d = new Date(`${s}T12:00:00Z`);
	d.setUTCDate(d.getUTCDate() + n);
	return iso(d);
};
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const start = addDays(today, -DAYS);
const goalDate = addDays(start, 397);

await rm(out, { recursive: true, force: true });
await mkdir(path.join(out, 'food'), { recursive: true });
await mkdir(path.join(out, 'health'), { recursive: true });

let trueKg = START_KG;
const weighDays = new Set([start, addDays(start, 63), addDays(start, 126)]);
const weighIns: string[] = ['date,weight_kg,waist_cm'];

for (let i = 0; i < DAYS; i++) {
	const date = addDays(start, i);
	const wd = (new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7;
	const holiday = i >= 50 && i <= 60;
	const travel = i >= 120 && i <= 128;

	const basal = Math.round(10 * trueKg + 6.25 * 177 - 5 * 31 + 5 + gauss(0, 30));
	const steps = Math.max(1500, Math.round(gauss(wd >= 5 ? 9000 : 6500, 2200)));
	const active = Math.max(120, Math.round(steps * 0.04 + gauss(180, 80)));
	const burned = basal + active;

	let kcal = gauss((holiday ? 2900 : travel ? 2300 : 1650) + (wd >= 5 ? 250 : 0), 260);
	if (rand() < 0.06) kcal += 700 + rand() * 600;
	if (i > DAYS - 14) kcal = Math.min(kcal, burned - 380 - rand() * 300);
	kcal = Math.round(kcal);
	trueKg -= (burned - kcal) / 7700;

	if (weighDays.has(date)) {
		const kg = Math.round((trueKg + gauss(0.3, 0.4)) * 10) / 10;
		const waist = Math.round(104 - (START_KG - kg) * 0.9);
		weighIns.push(`${date},${kg},${waist}`);
	}

	const missedFood = rand() < (holiday ? 0.4 : travel ? 0.3 : 0.05);
	const missedHealth = rand() < 0.04;
	if (!missedHealth) {
		await writeFile(
			path.join(out, 'health', `${date}.json`),
			`${JSON.stringify({ date, activeKcal: active, basalKcal: basal, steps }, null, '\t')}\n`
		);
	}
	if (!missedFood) {
		const early = i < 80;
		const protein = Math.max(40, Math.round(gauss(early ? 88 : 108, 18) - (holiday ? 25 : 0)));
		const fiber = Math.max(5, Math.round(gauss(early ? 17 : 24, 5) - (holiday ? 6 : 0)));
		await writeFile(
			path.join(out, 'food', `${date}.json`),
			`${JSON.stringify({ date, kcal, proteinG: protein, fiberG: fiber }, null, '\t')}\n`
		);
	}
}

const settings = {
	version: 1,
	goals: [
		{
			from: start,
			startWeightKg: START_KG,
			targetWeightKg: GOAL_KG,
			targetDate: goalDate,
			mode: 'date'
		}
	],
	targets: {
		proteinG: { mode: 'recommended', value: 115 },
		fiberG: { mode: 'recommended', value: 25 },
		greenDayKcal: { mode: 'recommended', value: 300 }
	},
	locale: 'auto'
};
await writeFile(path.join(out, 'settings.json'), `${JSON.stringify(settings, null, '\t')}\n`);
await writeFile(path.join(out, 'weights.csv'), `${weighIns.join('\n')}\n`);
console.log(`Demo data: ${out} (${start} … ${addDays(today, -1)})`);
