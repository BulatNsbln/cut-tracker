<script lang="ts">
	import { DaySquare, STATUS_COLOR, type DeficitStatus } from '#entities/day-log';
	import { useI18n } from '#shared/lib/i18n';
	import { Card } from '#shared/ui/card';
	import { Legend } from '#shared/ui/legend';

	interface Month {
		key: string;
		firstWeekday: number;
		cells: { date: string; status: DeficitStatus; future: boolean; today: boolean }[];
		good: number;
		logged: number;
	}

	let { months, greenDayKcal }: { months: Month[]; greenDayKcal: number } = $props();
	const i18n = useI18n();
	const t = $derived(i18n());
	const n = $derived(t.num(greenDayKcal));
</script>

<Card title={t.m.calendar.title}>
	<Legend
		items={[
			{ label: t.m.calendar.good(n), color: STATUS_COLOR.good ?? undefined },
			{ label: t.m.calendar.near, color: STATUS_COLOR.near ?? undefined },
			{ label: t.m.calendar.over, color: STATUS_COLOR.over ?? undefined },
			{ label: t.m.calendar.none, empty: true }
		]}
	/>
	<div class="months">
		{#each months as month, i (month.key)}
			{@const first = month.cells[0].date}
			<div class="month">
				<h3 class:dim={month.logged === 0}>
					{i === 0 || first.slice(5, 7) === '01'
						? t.date(first, 'monthYear')
						: t.date(first, 'month')}
				</h3>
				<div class="grid">
					{#each month.cells as cell, k (cell.date)}
						<span style:grid-column-start={k === 0 ? month.firstWeekday + 1 : undefined}>
							<DaySquare
								status={cell.status}
								future={cell.future}
								today={cell.today}
								size="100%"
								title={t.date(cell.date)}
							/>
						</span>
					{/each}
				</div>
				{#if month.logged > 0}
					<p class="count">{t.m.calendar.monthCount(month.good, month.cells.length)}</p>
				{/if}
			</div>
		{/each}
	</div>
	<div class="notes faint">
		<p>{t.m.calendar.note1(n)}</p>
		<p>{t.m.calendar.note2(n)}</p>
	</div>
</Card>

<style>
	.months {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
		gap: 18px 22px;
		margin-top: 4px;
	}

	h3 {
		font-size: 12px;
		font-weight: 600;
		margin-bottom: 8px;
	}

	h3.dim {
		color: var(--ink-3);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 13px));
		gap: 2px;
	}

	.grid span {
		aspect-ratio: 1;
		display: flex;
	}

	.count {
		font-size: 11px;
		font-weight: 600;
		color: var(--ink-2);
		margin-top: 8px;
	}

	.notes {
		font-size: 11px;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
</style>
