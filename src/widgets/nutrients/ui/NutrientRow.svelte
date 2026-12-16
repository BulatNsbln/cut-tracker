<script lang="ts">
	import {
		DaySquare,
		nutrientStatus,
		STATUS_COLOR,
		useDaySelection,
		type DayRecord
	} from '#entities/day-log';
	import { useI18n } from '#shared/lib/i18n';
	import type { Series } from '../model/types';

	interface Props {
		name: string;
		series: Series;
		/** Which field of the day record this row shows when a day is pinned. */
		field: 'proteinG' | 'fiberG';
	}

	let { name, series, field }: Props = $props();
	const i18n = useI18n();
	const t = $derived(i18n());
	const selection = useDaySelection();

	function valueOf(record: DayRecord | null): number | null {
		return record && record.intakeKcal !== null ? record[field] : null;
	}

	/** The pinned day when there is one, otherwise the latest logged day. */
	const shown = $derived.by(() => {
		const pinned = selection?.selected;
		if (pinned) return { date: pinned, value: valueOf(selection.record(pinned)) };
		return series.latest;
	});
	const status = $derived(shown ? nutrientStatus(shown.value, series.target) : 'none');
</script>

<div class="row">
	<div class="head">
		<h3>{name}</h3>
		{#if shown}
			<span class="muted" class:pinned={Boolean(selection?.selected)}>
				{shown.value === null
					? t.m.nutrients.noRecordOn(t.date(shown.date))
					: t.m.nutrients.ofTarget(t.num(shown.value), t.num(series.target), t.date(shown.date))}
			</span>
		{/if}
	</div>
	<div class="bar">
		<div
			class="fill"
			style:width="{shown?.value ? Math.min(1, shown.value / series.target) * 100 : 0}%"
			style:background={STATUS_COLOR[status]}
		></div>
	</div>
	<ol class="days">
		{#each series.days as day (day.date)}
			<li>
				<DaySquare status={day.status} size="100%" date={day.date} facts="nutrients" />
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

	.pinned {
		color: var(--ink);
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
		transition: width 0.2s;
	}

	.days {
		display: grid;
		grid-template-columns: repeat(28, minmax(0, 1fr));
		gap: 3px;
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
