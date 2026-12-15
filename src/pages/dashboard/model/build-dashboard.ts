import {
	KCAL_PER_KG,
	NUTRIENT_WINDOW_DAYS,
	PACE_WINDOW_DAYS,
	RECENT_WEEKS,
	STREAK_STRIP_DAYS
} from '#shared/config';
import {
	addDays,
	daysInMonth,
	diffDays,
	maxDate,
	startOfWeek,
	weekday,
	type IsoDate
} from '#shared/lib/date';
import {
	buildDays,
	computeStreak,
	deficitStatus,
	nutrientStatus,
	type DayRecord,
	type DeficitStatus,
	type FoodDay,
	type HealthDay,
	type NutrientStatus,
	type Streak
} from '#entities/day-log';
import {
	currentGoal,
	firstGoal,
	planSegments,
	planWeightAt,
	resolveTargets,
	type PlanSegment,
	type ResolvedTargets,
	type Settings
} from '#entities/profile';
import { estimateWeights, type WeighIn, type WeightPoint } from '#entities/weigh-in';

export interface DashboardInput {
	settings: Settings;
	food: FoodDay[];
	health: HealthDay[];
	weighIns: WeighIn[];
	today: IsoDate;
}

export interface CalendarCell {
	date: IsoDate;
	status: DeficitStatus;
	future: boolean;
	today: boolean;
}

export interface CalendarMonth {
	key: string;
	firstWeekday: number;
	cells: CalendarCell[];
	good: number;
	logged: number;
}

export interface StripDay {
	date: IsoDate;
	status: DeficitStatus;
	forgiven: boolean;
}

export interface NutrientSeries {
	target: number;
	days: { date: IsoDate; value: number | null; status: NutrientStatus }[];
	latest: { date: IsoDate; value: number } | null;
	onTarget: number;
	average: number | null;
}

export interface WeekRow {
	start: IsoDate;
	days: { date: IsoDate; status: DeficitStatus; future: boolean }[];
	averageDeficit: number | null;
}

export interface Dashboard {
	today: IsoDate;
	/** Last day that counts: today once its food is in, yesterday otherwise. */
	asOf: IsoDate;
	hasData: boolean;
	targets: ResolvedTargets;
	/** Every counted day from the goal start to `asOf`, for the day tooltip and pinned day. */
	days: DayRecord[];
	progress: {
		startKg: number;
		goalKg: number;
		goalDate: IsoDate;
		currentKg: number;
		lostKg: number;
		totalKg: number;
		share: number;
		planKg: number;
		aheadKg: number;
		milestones: number[];
		nextMilestone: number | null;
		forecast: IsoDate | null;
	};
	streak: Streak & { strip: StripDay[] };
	weight: {
		from: IsoDate;
		to: IsoDate;
		minKg: number;
		maxKg: number;
		estimate: WeightPoint[];
		weighIns: WeighIn[];
		plan: PlanSegment[];
		forecast: { from: WeightPoint; to: WeightPoint } | null;
		lastWeighIn: WeighIn | null;
	};
	calendar: CalendarMonth[];
	protein: NutrientSeries;
	fiber: NutrientSeries;
	cumulative: {
		deficitKcal: number;
		fatKg: number;
		scale: { deltaKg: number; since: IsoDate } | null;
	};
	weeks: WeekRow[];
}

function average(values: number[]): number | null {
	return values.length ? values.reduce((s, v) => s + v, 0) / values.length : null;
}

function milestones(startKg: number, goalKg: number): number[] {
	const marks = [Math.round(startKg)];
	for (let kg = Math.round(startKg) - 5; kg > goalKg + 2; kg -= 5) marks.push(kg);
	marks.push(goalKg);
	return marks;
}

function nutrientSeries(
	window: DayRecord[],
	pick: (d: DayRecord) => number | null,
	target: number
): NutrientSeries {
	const days = window.map((d) => {
		const value = d.intakeKcal === null ? null : pick(d);
		return { date: d.date, value, status: nutrientStatus(value, target) };
	});
	const values = days.map((d) => d.value).filter((v): v is number => v !== null);
	const last = [...days].reverse().find((d) => d.value !== null);
	return {
		target,
		days,
		latest: last && last.value !== null ? { date: last.date, value: last.value } : null,
		onTarget: values.filter((v) => v >= target).length,
		average: average(values)
	};
}

export function buildDashboard({
	settings,
	food,
	health,
	weighIns,
	today
}: DashboardInput): Dashboard {
	const first = firstGoal(settings);
	const goal = currentGoal(settings);
	const start = first.from;
	const end = maxDate(today, start);
	const days = buildDays(food, health, start, end);
	const byDate = new Map(days.map((d) => [d.date, d]));

	const todayHasFood = byDate.get(today)?.intakeKcal != null;
	const asOf = todayHasFood || today <= start ? end : addDays(today, -1);
	const counted = days.filter((d) => d.date <= asOf);

	const recentIntake = counted
		.slice(-NUTRIENT_WINDOW_DAYS)
		.map((d) => d.intakeKcal)
		.filter((v): v is number => v !== null);
	const targets = resolveTargets(settings, average(recentIntake));
	const green = targets.greenDayKcal;

	// Weight: scale where there is one, deficit in between.
	const estimate = estimateWeights(counted, weighIns, {
		date: start,
		weightKg: first.startWeightKg
	});
	const currentKg = estimate.length ? estimate[estimate.length - 1].kg : first.startWeightKg;

	const paceWindow = counted
		.slice(-PACE_WINDOW_DAYS)
		.map((d) => d.deficitKcal)
		.filter((v): v is number => v !== null);
	const paceKgPerDay = paceWindow.length >= 7 ? (average(paceWindow) ?? 0) / KCAL_PER_KG : 0;
	const toGo = currentKg - goal.targetWeightKg;
	const forecast =
		toGo <= 0 ? null : paceKgPerDay > 0.005 ? addDays(asOf, Math.ceil(toGo / paceKgPerDay)) : null;

	const totalKg = first.startWeightKg - goal.targetWeightKg;
	const lostKg = first.startWeightKg - currentKg;
	const planKg = planWeightAt(settings.goals, asOf);
	const marks = milestones(first.startWeightKg, goal.targetWeightKg);

	// Streak
	const streak = computeStreak(counted, green, asOf);
	const forgiven = new Set(streak.forgiven);
	const strip: StripDay[] = [];
	for (let i = STREAK_STRIP_DAYS - 1; i >= 0; i--) {
		const date = addDays(asOf, -i);
		const d = byDate.get(date);
		strip.push({
			date,
			status: d && date >= start ? deficitStatus(d.deficitKcal, green) : 'none',
			forgiven: forgiven.has(date)
		});
	}

	// Calendar, one block per month
	const calendar: CalendarMonth[] = [];
	for (let key = start.slice(0, 7); key <= end.slice(0, 7);) {
		const [y, m] = key.split('-').map(Number);
		const firstDay = `${key}-01`;
		const cells: CalendarCell[] = [];
		let good = 0;
		let logged = 0;
		for (let i = 0; i < daysInMonth(y, m); i++) {
			const date = addDays(firstDay, i);
			const d = byDate.get(date);
			const future = date < start || date > asOf;
			const status = future || !d ? 'none' : deficitStatus(d.deficitKcal, green);
			if (!future && d?.deficitKcal != null) logged++;
			if (status === 'good') good++;
			cells.push({ date, status, future, today: date === today });
		}
		calendar.push({ key, firstWeekday: weekday(firstDay), cells, good, logged });
		const next = addDays(`${key}-01`, daysInMonth(y, m));
		key = next.slice(0, 7);
	}

	// Nutrients
	const nutrientWindow = counted.slice(-NUTRIENT_WINDOW_DAYS);

	// Recent weeks
	const weeks: WeekRow[] = [];
	const thisWeek = startOfWeek(asOf);
	for (let k = 0; k < RECENT_WEEKS; k++) {
		const ws = addDays(thisWeek, -7 * k);
		if (addDays(ws, 6) < start) break;
		const row = Array.from({ length: 7 }, (_, j) => {
			const date = addDays(ws, j);
			const d = byDate.get(date);
			const future = date > asOf || date < start;
			return {
				date,
				future,
				status: future || !d ? ('none' as const) : deficitStatus(d.deficitKcal, green),
				deficit: future ? null : (d?.deficitKcal ?? null)
			};
		});
		const logged = row.map((r) => r.deficit).filter((v): v is number => v !== null);
		weeks.push({
			start: ws,
			days: row.map(({ date, future, status }) => ({ date, future, status })),
			averageDeficit: average(logged)
		});
	}

	// Cumulative deficit
	const deficitKcal = counted.reduce((s, d) => s + (d.deficitKcal ?? 0), 0);
	const sortedWeighIns = weighIns.filter((w) => w.date >= start && w.date <= asOf);
	const scale =
		sortedWeighIns.length >= 2
			? {
					deltaKg: sortedWeighIns[sortedWeighIns.length - 1].weightKg - sortedWeighIns[0].weightKg,
					since: sortedWeighIns[0].date
				}
			: null;

	// Weight chart domain
	const chartTo = maxDate(goal.targetDate, asOf);
	const estKg = estimate.map((p) => p.kg);
	const allKg = [
		...estKg,
		...sortedWeighIns.map((w) => w.weightKg),
		first.startWeightKg,
		goal.targetWeightKg
	];
	const forecastLine =
		forecast && estimate.length
			? (() => {
					const from = estimate[estimate.length - 1];
					if (forecast <= chartTo) return { from, to: { date: forecast, kg: goal.targetWeightKg } };
					const kg = from.kg - paceKgPerDay * diffDays(from.date, chartTo);
					return { from, to: { date: chartTo, kg } };
				})()
			: null;

	return {
		today,
		asOf,
		hasData: food.some((f) => f.date >= start && f.date <= end),
		targets,
		days: counted,
		progress: {
			startKg: first.startWeightKg,
			goalKg: goal.targetWeightKg,
			goalDate: goal.targetDate,
			currentKg,
			lostKg,
			totalKg,
			share: totalKg > 0 ? Math.min(1, Math.max(0, lostKg / totalKg)) : 0,
			planKg,
			aheadKg: planKg - currentKg,
			milestones: marks,
			nextMilestone: marks.slice(1).find((kg) => kg < currentKg) ?? null,
			forecast
		},
		streak: { ...streak, strip },
		weight: {
			from: start,
			to: chartTo,
			minKg: Math.floor(Math.min(...allKg) - 1),
			maxKg: Math.ceil(Math.max(...allKg) + 1),
			estimate,
			weighIns: sortedWeighIns,
			plan: planSegments(settings.goals),
			forecast: forecastLine,
			lastWeighIn: sortedWeighIns.at(-1) ?? null
		},
		calendar,
		protein: nutrientSeries(nutrientWindow, (d) => d.proteinG, targets.proteinG),
		fiber: nutrientSeries(nutrientWindow, (d) => d.fiberG, targets.fiberG),
		cumulative: { deficitKcal, fatKg: deficitKcal / KCAL_PER_KG, scale },
		weeks
	};
}
