<script lang="ts">
	import { DaySquare, STATUS_COLOR } from '#entities/day-log';
	import { useI18n } from '#shared/lib/i18n';
	import type { Series } from '../model/types';

	let { name, series }: { name: string; series: Series } = $props();
	const i18n = useI18n();
	const t = $derived(i18n());
	const latestStatus = $derived(
		series.latest
			? (series.days.find((d) => d.date === series.latest?.date)?.status ?? 'none')
			: 'none'
	);
</script>

<div class="row">
	<div class="head">
		<h3>{name}</h3>
		{#if series.latest}
			<span class="muted">
				{t.m.nutrients.ofTarget(
					t.num(series.latest.value),
					t.num(series.target),
					t.date(series.latest.date)
				)}
			</span>
		{/if}
	</div>
	<div class="bar">
		<div
			class="fill"
			style:width="{series.latest ? Math.min(1, series.latest.value / series.target) * 100 : 0}%"
			style:background={STATUS_COLOR[latestStatus]}
		></div>
	</div>
	<ol class="days">
		{#each series.days as day (day.date)}
			<li>
				<DaySquare
					status={day.status}
					size="100%"
					title={`${t.date(day.date)}${day.value === null ? '' : `: ${t.num(day.value)} ${t.m.units.g}`}`}
				/>
			</li>
		{/each}
	</ol>
	{#if series.average !== null}
		<p class="muted summary">
			{t.m.nutrients.summary(series.onTarget, series.days.length, t.num(series.average))}
		</p>
	{/if}
</div>

<style>
	.row {
		display: flex;
		flex-direction: column;
		gap: 10px;
		min-width: 0;
	}

	.head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 8px;
		font-size: 13px;
	}

	h3 {
		font-size: 14px;
		font-weight: 600;
	}

	.bar {
		height: 8px;
		border-radius: 4px;
		background: var(--line);
	}

	.fill {
		height: 100%;
		border-radius: 4px;
	}

	.days {
		display: grid;
		grid-template-columns: repeat(28, minmax(0, 1fr));
		gap: 2.6px;
		margin: 0;
		padding: 0;
		list-style: none;
		max-width: calc(28 * 40px);
	}

	.days li {
		aspect-ratio: 1;
		display: flex;
		max-height: 40px;
	}

	.summary {
		font-size: 12px;
	}
</style>
