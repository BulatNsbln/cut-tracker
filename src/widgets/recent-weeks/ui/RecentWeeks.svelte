<script lang="ts">
	import { DaySquare, type DeficitStatus } from '#entities/day-log';
	import { useI18n } from '#shared/lib/i18n';
	import { Card } from '#shared/ui/card';

	interface Week {
		start: string;
		days: { date: string; status: DeficitStatus; future: boolean }[];
		averageDeficit: number | null;
	}

	let { weeks, greenDayKcal }: { weeks: Week[]; greenDayKcal: number } = $props();
	const i18n = useI18n();
	const t = $derived(i18n());
</script>

<Card title={t.m.weeks.title} aside={t.m.weeks.perDay}>
	<table>
		<tbody>
			{#each weeks as week (week.start)}
				<tr>
					<th scope="row" class="muted">{t.date(week.start)}</th>
					<td class="days">
						{#each week.days as day (day.date)}
							<DaySquare
								status={day.status}
								future={day.future}
								size={13}
								date={day.date}
								facts="energy"
							/>
						{/each}
					</td>
					<td class="avg" class:good={(week.averageDeficit ?? 0) >= greenDayKcal}>
						{week.averageDeficit === null ? '—' : `${t.num(week.averageDeficit)} ${t.m.units.kcal}`}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</Card>

<style>
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 13px;
	}

	th {
		text-align: left;
		font-weight: 400;
		white-space: nowrap;
		padding: 8px 12px 8px 0;
	}

	.days {
		display: flex;
		gap: 4px;
		padding: 8px 0;
	}

	.avg {
		text-align: right;
		font-weight: 600;
		color: var(--ink-2);
		white-space: nowrap;
	}

	.avg.good {
		color: var(--ink);
	}
</style>
