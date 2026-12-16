<script lang="ts">
	import { deficitStatus, STATUS_COLOR, useDaySelection, type DayRecord } from '#entities/day-log';
	import { diffDays } from '#shared/lib/date';
	import { useI18n } from '#shared/lib/i18n';
	import { Card } from '#shared/ui/card';
	import { Segmented } from '#shared/ui/segmented';
	import {
		dateTicks,
		deficitBands,
		deficitDomain,
		energyWindow,
		greenDays,
		nearestIndex,
		PERIODS,
		known,
		type Period
	} from '../model/energy';

	interface Props {
		days: DayRecord[];
		asOf: string;
		greenDayKcal: number;
	}

	/** One line: burned minus eaten per day, around zero, with the green-day line for reference. */
	let { days, asOf, greenDayKcal }: Props = $props();
	const i18n = useI18n();
	const t = $derived(i18n());
	const selection = useDaySelection();

	let period = $state<Period>('1m');
	const win = $derived(energyWindow(days, period, asOf));
	const points = $derived(win.points);
	const count = $derived(greenDays(win.daily, greenDayKcal));

	let width = $state(358);
	const w = $derived(Math.max(260, width));
	const h = $derived(w > 600 ? 220 : 180);
	const pad = { l: 44, r: 12, t: 10, b: 24 };
	const plotW = $derived(w - pad.l - pad.r);

	const domain = $derived(
		deficitDomain(
			points.map((p) => p.deficit).filter((v): v is number => v !== null),
			greenDayKcal
		)
	);
	const span = $derived(diffDays(win.from, win.to));
	const XD = (offset: number) => (span <= 0 ? pad.l + plotW / 2 : pad.l + (plotW * offset) / span);
	const X = (i: number) => {
		const a = points[Math.floor(i)];
		const b = points[Math.ceil(i)] ?? a;
		if (!a) return pad.l;
		return XD(a.offset + (i - Math.floor(i)) * (b.offset - a.offset));
	};
	const Y = (kcal: number) =>
		pad.t + ((h - pad.t - pad.b) * (domain.max - kcal)) / (domain.max - domain.min);

	const yTicks = $derived.by(() => {
		const out: number[] = [];
		for (let v = domain.min; v <= domain.max; v += domain.step) out.push(v);
		return out;
	});
	const xTicks = $derived(dateTicks(win.from, win.to, Math.floor(plotW / 58)));
	const tickX = (date: string) => XD(diffDays(win.from, date));
	const anchor = (x: number) => (x < pad.l + 24 ? 'start' : x > w - pad.r - 24 ? 'end' : 'middle');

	// The line runs straight over days without data; only the hover shows that a day is empty.
	const deficitLine = $derived(known(points.map((p) => p.deficit)));
	// The area between the line and zero: green above, orange below.
	const bands = $derived(
		deficitBands(
			points.map((p) => ({ burned: p.deficit, eaten: p.deficit === null ? null : 0 }))
		).map((b) => ({
			kind: b.kind,
			points: b.points.map(([i, v]) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')
		}))
	);

	let hover = $state<number | null>(null);
	const pinned = $derived.by(() => {
		const sel = selection?.selected;
		return sel ? points.findIndex((p) => p.date <= sel && sel <= p.end) : -1;
	});
	const active = $derived(
		hover !== null && hover < points.length ? hover : pinned >= 0 ? pinned : null
	);
	const point = $derived(active === null ? null : points[active]);

	function indexAt(e: PointerEvent | MouseEvent): number {
		const rect = (e.currentTarget as Element).getBoundingClientRect();
		const x = ((e.clientX - rect.left) * w) / rect.width;
		return nearestIndex(
			points.map((p) => XD(p.offset)),
			x
		);
	}

	function onKey(e: KeyboardEvent) {
		const last = points.length - 1;
		const current = active ?? last;
		if (e.key === 'ArrowLeft') hover = Math.max(0, current - 1);
		else if (e.key === 'ArrowRight') hover = Math.min(last, current + 1);
		else if (e.key === 'Enter' || e.key === ' ') {
			if (point && !win.weekly) selection?.toggle(point.date);
		} else return;
		e.preventDefault();
	}

	const value = $derived(point ? point.deficit : win.summary.deficit);
	const valueColor = $derived(
		value === null ? null : STATUS_COLOR[deficitStatus(Math.round(value), greenDayKcal)]
	);
</script>

<Card title={t.m.deficitLevel.title}>
	<div class="top">
		<div class="readout" aria-live="polite">
			<p class="label">
				{value !== null && value < 0 ? t.m.energy.surplus : t.m.energy.deficit}
			</p>
			<p class="value" style:color={valueColor}>
				{value === null ? '—' : t.num(Math.abs(value))}
				<small>{t.m.units.kcal}</small>
			</p>
		</div>
		<Segmented
			name="deficit-period"
			label={t.m.energy.period}
			size="small"
			options={PERIODS.map((p) => ({ value: p, label: t.m.energy.periods[p] }))}
			bind:value={period}
		/>
	</div>
	<p class="caption muted">
		{#if point && win.weekly}
			<span class="day">{t.m.energy.range(t.date(point.date), t.date(point.end))}</span>
			· {point.deficit === null ? t.m.energy.noFood : t.m.energy.weekAverage}
		{:else if point}
			<span class="day">{t.date(point.date, 'weekday')}</span>
			{#if point.deficit === null}· {t.m.energy.noFood}{/if}
		{:else}
			{t.m.energy.average} · {t.m.energy.range(t.date(win.from), t.date(win.to))} ·
			{t.m.deficitLevel.greenDays(count.green, count.known, t.num(greenDayKcal))}
			{#if win.weekly}· {t.m.energy.weekly}{/if}
		{/if}
	</p>

	<div class="chart" bind:clientWidth={width}>
		<svg
			width={w}
			height={h}
			viewBox="0 0 {w} {h}"
			role="slider"
			aria-label="{t.m.deficitLevel.title}. {t.m.energy.hint}"
			aria-valuemin={0}
			aria-valuemax={Math.max(0, points.length - 1)}
			aria-valuenow={active ?? Math.max(0, points.length - 1)}
			aria-valuetext={point
				? win.weekly
					? t.m.energy.range(t.date(point.date), t.date(point.end))
					: t.date(point.date, 'weekday')
				: t.date(win.to, 'weekday')}
			tabindex="0"
			onpointermove={(e) => (hover = indexAt(e))}
			onpointerdown={(e) => (hover = indexAt(e))}
			onpointerleave={() => (hover = null)}
			onclick={(e) => {
				const p = points[indexAt(e)];
				if (p && !win.weekly) selection?.toggle(p.date);
			}}
			onkeydown={onKey}
			onblur={() => (hover = null)}
		>
			{#each yTicks as v (v)}
				<line x1={pad.l} x2={w - pad.r} y1={Y(v)} y2={Y(v)} class="grid" />
				<text x={pad.l - 6} y={Y(v) + 4} class="axis" text-anchor="end">{t.num(v)}</text>
			{/each}
			{#each xTicks as tick (tick.date)}
				<line
					x1={tickX(tick.date)}
					x2={tickX(tick.date)}
					y1={pad.t}
					y2={h - pad.b}
					class="grid faint-grid"
				/>
				<text x={tickX(tick.date)} y={h - 6} class="axis" text-anchor={anchor(tickX(tick.date))}>
					{t.date(tick.date, tick.kind === 'month' ? 'monthShort' : 'short')}
				</text>
			{/each}

			{#each bands as band, i (i)}
				<polygon points={band.points} class="band {band.kind}" />
			{/each}
			<line x1={pad.l} x2={w - pad.r} y1={Y(0)} y2={Y(0)} class="zero" />
			<line x1={pad.l} x2={w - pad.r} y1={Y(greenDayKcal)} y2={Y(greenDayKcal)} class="target" />

			{#if deficitLine.length > 1}
				<polyline
					points={deficitLine.map(([i, v]) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}
					class="line"
				/>
			{:else if deficitLine.length === 1}
				<circle cx={X(deficitLine[0][0])} cy={Y(deficitLine[0][1])} r="2.5" class="dot" />
			{/if}

			{#if active !== null && point}
				<line
					x1={X(active)}
					x2={X(active)}
					y1={pad.t}
					y2={h - pad.b}
					class="cursor"
					class:pinned={hover === null}
				/>
				{#if point.deficit !== null}
					<circle cx={X(active)} cy={Y(point.deficit)} r="4.5" class="knob" />
				{/if}
			{/if}

			{#if count.known === 0}
				<text x={pad.l + plotW / 2} y={(h - pad.b + pad.t) / 2} class="empty" text-anchor="middle">
					{t.m.energy.empty}
				</text>
			{/if}
		</svg>
	</div>

	<ul class="legend muted">
		<li><span class="sw line-sw"></span>{t.m.deficitLevel.line}</li>
		<li><span class="sw target-sw"></span>{t.m.deficitLevel.target(t.num(greenDayKcal))}</li>
		<li><span class="sw area deficit-sw"></span>{t.m.energy.deficit}</li>
		<li><span class="sw area surplus-sw"></span>{t.m.energy.surplus}</li>
	</ul>
</Card>

<style>
	.top {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px 20px;
	}

	.label {
		font-size: 11px;
		color: var(--ink-2);
	}

	.value {
		margin-top: 2px;
		font-size: 22px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.value small {
		font-size: 12px;
		font-weight: 500;
		color: var(--ink-3);
	}

	.top :global(.segmented) {
		flex: 0 1 340px;
	}

	.caption {
		font-size: 12px;
		margin-top: -4px;
		min-height: 1.3em;
	}

	.day {
		color: var(--ink);
		font-weight: 600;
	}

	.chart {
		width: 100%;
		overflow: hidden;
	}

	svg {
		display: block;
		cursor: crosshair;
		touch-action: pan-y;
		border-radius: 8px;
	}

	svg:focus-visible {
		outline: 2px solid var(--spare);
		outline-offset: 2px;
	}

	.grid {
		stroke: var(--line);
	}

	.faint-grid {
		stroke-dasharray: 2 4;
	}

	.axis {
		font-size: 11px;
		fill: var(--ink-3);
	}

	.zero {
		stroke: var(--ink-3);
		stroke-width: 1;
	}

	.target {
		stroke: var(--good);
		stroke-width: 1.5;
		stroke-dasharray: 5 5;
		opacity: 0.8;
	}

	.band {
		stroke: none;
	}

	.band.deficit {
		fill: var(--good);
		fill-opacity: 0.14;
	}

	.band.surplus {
		fill: var(--over);
		fill-opacity: 0.25;
	}

	.line {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
		stroke-linejoin: round;
		stroke-linecap: round;
	}

	.dot {
		fill: var(--ink);
	}

	.cursor {
		stroke: var(--ink-2);
		stroke-width: 1;
	}

	.cursor.pinned {
		stroke: var(--spare);
		stroke-dasharray: 3 3;
	}

	.knob {
		fill: var(--ink);
		stroke: var(--card);
		stroke-width: 2;
	}

	.empty {
		font-size: 13px;
		fill: var(--ink-3);
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 16px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 11px;
	}

	.legend li {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.sw {
		display: inline-block;
		width: 16px;
		height: 0;
	}

	.line-sw {
		border-top: 2px solid var(--ink);
	}

	.target-sw {
		border-top: 1.5px dashed var(--good);
	}

	.area {
		height: 10px;
		width: 12px;
		border-radius: 3px;
	}

	.deficit-sw {
		background: color-mix(in srgb, var(--good) 30%, transparent);
	}

	.surplus-sw {
		background: color-mix(in srgb, var(--over) 38%, transparent);
	}
</style>
