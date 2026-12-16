<script lang="ts">
	import { deficitStatus, STATUS_COLOR, useDaySelection, type DayRecord } from '#entities/day-log';
	import { diffDays } from '#shared/lib/date';
	import { useI18n } from '#shared/lib/i18n';
	import { Card } from '#shared/ui/card';
	import { Segmented } from '#shared/ui/segmented';
	import {
		dateTicks,
		deficitBands,
		energyWindow,
		kcalDomain,
		nearestIndex,
		PERIODS,
		known,
		runs,
		type Period
	} from '../model/energy';

	interface Props {
		days: DayRecord[];
		asOf: string;
		greenDayKcal: number;
	}

	let { days, asOf, greenDayKcal }: Props = $props();
	const i18n = useI18n();
	const t = $derived(i18n());
	const selection = useDaySelection();

	let period = $state<Period>('1m');
	const win = $derived(energyWindow(days, period, asOf));
	const points = $derived(win.points);

	let width = $state(358);
	const w = $derived(Math.max(260, width));
	const h = $derived(w > 600 ? 260 : 210);
	const pad = { l: 40, r: 12, t: 10, b: 24 };
	const plotW = $derived(w - pad.l - pad.r);

	const domain = $derived(
		kcalDomain(points.flatMap((p) => [p.eaten, p.burned]).filter((v): v is number => v !== null))
	);
	const span = $derived(diffDays(win.from, win.to));
	/** Horizontal position of a day offset from the window start. */
	const XD = (offset: number) => (span <= 0 ? pad.l + plotW / 2 : pad.l + (plotW * offset) / span);
	/** Horizontal position of a point index; fractions fall between two points. */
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
	/** Edge labels lean inwards so they are not cut off. */
	const anchor = (x: number) => (x < pad.l + 24 ? 'start' : x > w - pad.r - 24 ? 'end' : 'middle');

	const path = (start: number, values: number[]) =>
		values.map((v, j) => `${X(start + j).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');

	// Lines run straight over days without data; only the hover shows that a day is empty.
	const line = (pts: [number, number][]) =>
		pts.map(([i, v]) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
	const eatenLine = $derived(known(points.map((p) => p.eaten)));
	const burnedLine = $derived(known(points.map((p) => p.burned)));
	const burnedMeasured = $derived(runs(points.map((p) => (p.burnedEstimated ? null : p.burned))));
	const bands = $derived(
		deficitBands(points).map((b) => ({
			kind: b.kind,
			points: b.points.map(([i, v]) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')
		}))
	);

	// Crosshair: the day under the pointer, or the pinned day when the pointer is away.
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

	// A day without food shows no numbers at all, not even the estimated burn.
	const shown = $derived(
		point?.eaten === null
			? { eaten: null, burned: null, estimated: false, deficit: null }
			: point
				? {
						eaten: point.eaten,
						burned: point.burned,
						estimated: point.burnedEstimated,
						deficit: point.deficit
					}
				: {
						eaten: win.summary.eaten,
						burned: win.summary.burned,
						estimated: false,
						deficit: win.summary.deficit
					}
	);
	const deficitColor = $derived(
		shown.deficit === null
			? null
			: STATUS_COLOR[deficitStatus(Math.round(shown.deficit), greenDayKcal)]
	);
	const kcal = $derived(t.m.units.kcal);
</script>

<Card title={t.m.energy.title}>
	<div class="top">
		<dl class="readout" aria-live="polite">
			<div>
				<dt><span class="key eaten-key"></span>{t.m.energy.eaten}</dt>
				<dd>{shown.eaten === null ? '—' : t.num(shown.eaten)}</dd>
			</div>
			<div>
				<dt><span class="key burned-key"></span>{t.m.energy.burned}</dt>
				<dd>
					{shown.burned === null ? '—' : `${shown.estimated ? '≈ ' : ''}${t.num(shown.burned)}`}
				</dd>
			</div>
			<div>
				<dt>
					{shown.deficit !== null && shown.deficit < 0 ? t.m.energy.surplus : t.m.energy.deficit}
				</dt>
				<dd style:color={deficitColor}>
					{shown.deficit === null ? '—' : t.num(Math.abs(shown.deficit))}
					<small>{kcal}</small>
				</dd>
			</div>
		</dl>
		<Segmented
			name="energy-period"
			label={t.m.energy.period}
			size="small"
			options={PERIODS.map((value) => ({ value, label: t.m.energy.periods[value] }))}
			bind:value={period}
		/>
	</div>
	<p class="caption muted">
		{#if point && win.weekly}
			<span class="day">{t.m.energy.range(t.date(point.date), t.date(point.end))}</span>
			· {point.eaten === null ? t.m.energy.noFood : t.m.energy.weekAverage}
		{:else if point}
			<span class="day">{t.date(point.date, 'weekday')}</span>
			{#if point.eaten === null}· {t.m.energy.noFood}{/if}
		{:else}
			{t.m.energy.average} · {t.m.energy.range(t.date(win.from), t.date(win.to))} ·
			{t.m.energy.logged(win.summary.logged, win.summary.days)}
			{#if win.weekly}· {t.m.energy.weekly}{/if}
		{/if}
	</p>

	<div class="chart" bind:clientWidth={width}>
		<svg
			width={w}
			height={h}
			viewBox="0 0 {w} {h}"
			role="slider"
			aria-label="{t.m.energy.title}. {t.m.energy.hint}"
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

			{#if burnedLine.length > 1}
				<polyline points={line(burnedLine)} class="line burned estimated" />
			{/if}
			{#each burnedMeasured as run (run.start)}
				{#if run.values.length > 1}
					<polyline points={path(run.start, run.values)} class="line burned" />
				{:else}
					<circle cx={X(run.start)} cy={Y(run.values[0])} r="2.5" class="dot burned-dot" />
				{/if}
			{/each}
			{#if eatenLine.length > 1}
				<polyline points={line(eatenLine)} class="line eaten" />
			{:else if eatenLine.length === 1}
				<circle cx={X(eatenLine[0][0])} cy={Y(eatenLine[0][1])} r="2.5" class="dot eaten-dot" />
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
				{#if point.burned !== null && point.eaten !== null}
					<circle cx={X(active)} cy={Y(point.burned)} r="4.5" class="knob burned-knob" />
				{/if}
				{#if point.eaten !== null}
					<circle cx={X(active)} cy={Y(point.eaten)} r="4.5" class="knob eaten-knob" />
				{/if}
			{/if}

			{#if win.summary.logged === 0}
				<text x={pad.l + plotW / 2} y={(h - pad.b + pad.t) / 2} class="empty" text-anchor="middle">
					{t.m.energy.empty}
				</text>
			{/if}
		</svg>
	</div>

	<ul class="legend muted">
		<li><span class="sw eaten-sw"></span>{t.m.energy.eaten}</li>
		<li><span class="sw burned-sw"></span>{t.m.energy.burned}</li>
		{#if win.hasEstimate}
			<li><span class="sw estimate-sw"></span>{t.m.energy.estimate}</li>
		{/if}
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

	.readout {
		display: flex;
		gap: 22px;
		margin: 0;
	}

	.readout dt {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 11px;
		color: var(--ink-2);
	}

	.readout dd {
		margin: 2px 0 0;
		font-size: 22px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.readout small {
		font-size: 12px;
		font-weight: 500;
		color: var(--ink-3);
	}

	.key {
		display: inline-block;
		width: 8px;
		height: 8px;
		border-radius: 50%;
	}

	.eaten-key {
		background: var(--eaten);
	}

	.burned-key {
		background: var(--burned);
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

	.band {
		stroke: none;
	}

	.band.deficit {
		fill: var(--good);
		fill-opacity: 0.14;
	}

	.band.surplus {
		fill: var(--over);
		fill-opacity: 0.22;
	}

	.line {
		fill: none;
		stroke-width: 2;
		stroke-linejoin: round;
		stroke-linecap: round;
	}

	.eaten {
		stroke: var(--eaten);
	}

	.burned {
		stroke: var(--burned);
	}

	.estimated {
		stroke-width: 1.5;
		stroke-dasharray: 3 4;
		opacity: 0.75;
	}

	.eaten-dot {
		fill: var(--eaten);
	}

	.burned-dot {
		fill: var(--burned);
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
		stroke: var(--card);
		stroke-width: 2;
	}

	.eaten-knob {
		fill: var(--eaten);
	}

	.burned-knob {
		fill: var(--burned);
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

	.eaten-sw {
		border-top: 2px solid var(--eaten);
	}

	.burned-sw {
		border-top: 2px solid var(--burned);
	}

	.estimate-sw {
		border-top: 1.5px dashed var(--burned);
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
