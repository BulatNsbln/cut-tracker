<script lang="ts">
	import { DaySelection, DayTooltip, provideDaySelection } from '#entities/day-log';
	import type { WeighInErrors } from '#features/log-weigh-in';
	import { CumulativeDeficit } from '#widgets/cumulative-deficit';
	import { DeficitCalendar } from '#widgets/deficit-calendar';
	import { DeficitStreak } from '#widgets/deficit-streak';
	import { DeficitChart, EnergyChart } from '#widgets/energy-chart';
	import { GoalProgress } from '#widgets/goal-progress';
	import { Nutrients } from '#widgets/nutrients';
	import { RecentWeeks } from '#widgets/recent-weeks';
	import { WeightChart } from '#widgets/weight-chart';
	import { useI18n } from '#shared/lib/i18n';
	import { Card } from '#shared/ui/card';
	import type { Dashboard } from '../model/build-dashboard';

	interface Props {
		dashboard: Dashboard;
		dataDir: string;
		weighInResult?: { errors?: WeighInErrors; saved?: string } | null;
	}

	let { dashboard: d, dataDir, weighInResult = null }: Props = $props();
	const i18n = useI18n();
	const t = $derived(i18n());
	const selection = provideDaySelection(
		new DaySelection(() => ({ days: d.days, targets: d.targets }))
	);
</script>

<svelte:window
	onkeydown={(e: KeyboardEvent) => {
		if (e.key === 'Escape') selection.clear();
	}}
/>

<svelte:head>
	<title>{t.m.appTitle(t.num(d.progress.goalKg))}</title>
</svelte:head>

<DayTooltip />

<div class="dashboard">
	<div class="area-progress">
		<GoalProgress asOf={d.asOf} {...d.progress} />
		{#if !d.hasData}
			<Card title={t.m.empty.title}>
				<p class="muted">{t.m.empty.body(dataDir)}</p>
			</Card>
		{/if}
	</div>

	<div class="area-streak"><DeficitStreak {...d.streak} /></div>
	<div class="area-nutrients"><Nutrients protein={d.protein} fiber={d.fiber} /></div>
	<div class="area-weight">
		<WeightChart
			{...d.weight}
			goalKg={d.progress.goalKg}
			goalDate={d.progress.goalDate}
			today={d.today}
			formResult={weighInResult}
		/>
	</div>
	<div class="area-energy">
		<EnergyChart days={d.days} asOf={d.asOf} greenDayKcal={d.targets.greenDayKcal} />
	</div>
	<div class="area-deficit">
		<DeficitChart days={d.days} asOf={d.asOf} greenDayKcal={d.targets.greenDayKcal} />
	</div>
	<div class="area-calendar">
		<DeficitCalendar months={d.calendar} greenDayKcal={d.targets.greenDayKcal} />
	</div>
	<div class="area-fat">
		<CumulativeDeficit {...d.cumulative} totalKg={d.progress.totalKg} />
	</div>
	<div class="area-weeks">
		<RecentWeeks weeks={d.weeks} greenDayKcal={d.targets.greenDayKcal} />
	</div>
</div>

<style>
	.dashboard {
		display: grid;
		gap: var(--gap);
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas:
			'progress'
			'streak'
			'nutrients'
			'weight'
			'energy'
			'deficit'
			'calendar'
			'fat'
			'weeks';
		padding-bottom: 32px;
	}

	.area-progress {
		grid-area: progress;
	}
	.area-streak {
		grid-area: streak;
	}
	.area-nutrients {
		grid-area: nutrients;
	}
	.area-weight {
		grid-area: weight;
	}
	.area-energy {
		grid-area: energy;
	}
	.area-deficit {
		grid-area: deficit;
	}
	.area-calendar {
		grid-area: calendar;
	}
	.area-fat {
		grid-area: fat;
	}
	.area-weeks {
		grid-area: weeks;
	}

	.dashboard > div {
		display: flex;
		flex-direction: column;
		gap: var(--gap);
	}

	.dashboard > div > :global(.card) {
		flex: 1;
	}

	@media (min-width: 900px) {
		.dashboard {
			grid-template-columns: minmax(0, 1fr) 400px;
			grid-template-areas:
				'progress progress'
				'weight streak'
				'weight fat'
				'energy energy'
				'deficit deficit'
				'calendar weeks'
				'nutrients nutrients';
		}
	}
</style>
