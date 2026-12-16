<script lang="ts">
	import { DayDetails, DaySquare, STATUS_COLOR, type DeficitStatus } from '#entities/day-log';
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
					{#each t.weekdays as label, w (w)}
						<span class="wd" aria-hidden="true">{label}</span>
					{/each}
					{#each month.cells as cell, k (cell.date)}
						<span
							class="cell"
							style:grid-column-start={k === 0 ? month.firstWeekday + 1 : undefined}
						>
							<DaySquare
								status={cell.status}
								date={cell.date}
								future={cell.future}
								today={cell.today}
								size="100%"
								facts="energy"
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
	<DayDetails />
	<div class="notes faint">
		<p>{t.m.calendar.note1(n)}</p>
		<p>{t.m.calendar.note2(n)}</p>
	</div>
</Card>

<style>
	.months {
		--cell: 16px;
		--cell-gap: 4px;
		display: grid;
		grid-template-columns: repeat(auto-fill, calc(7 * var(--cell) + 6 * var(--cell-gap)));
		gap: 20px 28px;
		margin: 4px 0 16px;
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
		grid-template-columns: repeat(7, var(--cell));
		grid-auto-rows: var(--cell);
		gap: var(--cell-gap);
	}

	.wd {
		font-size: 9px;
		line-height: var(--cell);
		text-align: center;
		color: var(--ink-3);
	}

	.cell {
		display: flex;
	}

	.count {
		font-size: 11px;
		font-weight: 600;
		color: var(--ink-2);
		margin-top: 8px;
	}

	.notes {
		margin-top: 12px;
		font-size: 11px;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
</style>
