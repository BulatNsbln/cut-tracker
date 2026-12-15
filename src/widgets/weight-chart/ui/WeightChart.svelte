<script lang="ts">
	import type { PlanSegment } from '#entities/profile';
	import type { WeighIn, WeightPoint } from '#entities/weigh-in';
	import { LogWeighIn, type WeighInErrors } from '#features/log-weigh-in';
	import { diffDays } from '#shared/lib/date';
	import { useI18n } from '#shared/lib/i18n';
	import { Card } from '#shared/ui/card';

	interface Props {
		from: string;
		to: string;
		minKg: number;
		maxKg: number;
		estimate: WeightPoint[];
		weighIns: WeighIn[];
		plan: PlanSegment[];
		forecast: { from: WeightPoint; to: WeightPoint } | null;
		lastWeighIn: WeighIn | null;
		goalKg: number;
		goalDate: string;
		today: string;
		formResult?: { errors?: WeighInErrors; saved?: string } | null;
	}

	let p: Props = $props();
	const i18n = useI18n();
	const t = $derived(i18n());

	let width = $state(358);
	const w = $derived(Math.max(260, width));
	const h = $derived(w > 600 ? 300 : 220);
	const pad = { l: 30, r: 14, t: 12, b: 24 };
	const span = $derived(Math.max(1, diffDays(p.from, p.to)));
	const X = (date: string) => pad.l + ((w - pad.l - pad.r) * diffDays(p.from, date)) / span;
	const Y = (kg: number) => pad.t + ((h - pad.t - pad.b) * (p.maxKg - kg)) / (p.maxKg - p.minKg);

	const ticks = $derived.by(() => {
		const step = p.maxKg - p.minKg > 20 ? 5 : 2;
		const out: number[] = [];
		for (let kg = Math.ceil(p.minKg / step) * step; kg <= p.maxKg; kg += step) out.push(kg);
		return out;
	});

	const months = $derived.by(() => {
		const out: string[] = [];
		const [y0, m0] = p.from.split('-').map(Number);
		for (let i = 1; ; i++) {
			const y = y0 + Math.floor((m0 - 1 + i) / 12);
			const m = ((m0 - 1 + i) % 12) + 1;
			const iso = `${y}-${String(m).padStart(2, '0')}-01`;
			if (iso > p.to) break;
			out.push(iso);
		}
		const every = w < 500 ? 2 : 1;
		return out.filter((_, i) => i % every === 0);
	});

	const line = $derived(
		p.estimate.map((pt) => `${X(pt.date).toFixed(1)},${Y(pt.kg).toFixed(1)}`).join(' ')
	);
	const last = $derived(p.estimate.at(-1) ?? null);
</script>

<Card title={t.m.weight.title}>
	<p class="sub muted">{t.m.weight.subtitle}</p>
	<div class="chart" bind:clientWidth={width}>
		<svg width={w} height={h} viewBox="0 0 {w} {h}" role="img" aria-label={t.m.weight.title}>
			{#each ticks as kg (kg)}
				<line x1={pad.l} x2={w - pad.r} y1={Y(kg)} y2={Y(kg)} class="grid" />
				<text x={pad.l - 6} y={Y(kg) + 4} class="axis" text-anchor="end">{kg}</text>
			{/each}
			{#each months as m (m)}
				<text x={X(m)} y={h - 6} class="axis" text-anchor="middle">{t.date(m, 'monthShort')}</text>
			{/each}
			{#each p.plan as seg (seg.from)}
				<line x1={X(seg.from)} y1={Y(seg.fromKg)} x2={X(seg.to)} y2={Y(seg.toKg)} class="plan" />
			{/each}
			<polyline points={line} class="trend" />
			{#each p.weighIns as wi (wi.date)}
				<circle cx={X(wi.date)} cy={Y(wi.weightKg)} r="4" class="weigh">
					<title>{t.date(wi.date, 'medium')}: {t.num(wi.weightKg, 1)} {t.m.units.kg}</title>
				</circle>
			{/each}
			{#if p.forecast}
				<line
					x1={X(p.forecast.from.date)}
					y1={Y(p.forecast.from.kg)}
					x2={X(p.forecast.to.date)}
					y2={Y(p.forecast.to.kg)}
					class="forecast"
				/>
				{#if p.forecast.to.kg <= p.goalKg + 0.01}
					<circle cx={X(p.forecast.to.date)} cy={Y(p.goalKg)} r="5" class="goal" />
					<text
						x={X(p.forecast.to.date) - 10}
						y={Y(p.goalKg) - 10}
						class="goal-label"
						text-anchor="end"
					>
						≈ {t.date(p.forecast.to.date)}
					</text>
				{/if}
			{/if}
			{#if last}
				<circle cx={X(last.date)} cy={Y(last.kg)} r="5" class="now" />
				<text x={X(last.date) + 8} y={Y(last.kg) - 8} class="now-label">{t.num(last.kg, 1)}</text>
			{/if}
		</svg>
	</div>
	<ul class="legend muted">
		<li><span class="sw trend-sw"></span>{t.m.weight.estimate}</li>
		<li><span class="sw dot-sw"></span>{t.m.weight.weighIns}</li>
		<li><span class="sw plan-sw"></span>{t.m.weight.planTo(t.date(p.goalDate, 'medium'))}</li>
	</ul>
	<p class="note muted">
		{p.lastWeighIn
			? t.m.weight.lastWeighIn(
					t.date(p.lastWeighIn.date, 'medium'),
					t.num(p.lastWeighIn.weightKg, 1)
				)
			: t.m.weight.noWeighIn}
	</p>
	<LogWeighIn today={p.today} result={p.formResult} />
</Card>

<style>
	.sub {
		font-size: 12px;
		margin-top: -6px;
	}

	.chart {
		width: 100%;
		overflow: hidden;
	}

	svg {
		display: block;
	}

	.grid {
		stroke: var(--line);
	}

	.axis {
		font-size: 11px;
		fill: var(--ink-3);
	}

	.plan {
		stroke: var(--plan);
		stroke-width: 1.5;
		stroke-dasharray: 5 5;
	}

	.trend {
		fill: none;
		stroke: var(--trend);
		stroke-width: 3;
		stroke-linejoin: round;
		stroke-linecap: round;
	}

	.weigh {
		fill: var(--bg);
		stroke: var(--dot);
		stroke-width: 2;
	}

	.forecast {
		stroke: var(--trend);
		stroke-width: 2;
		stroke-dasharray: 2 5;
		stroke-linecap: round;
	}

	.goal {
		fill: var(--bg);
		stroke: var(--trend);
		stroke-width: 2;
	}

	.goal-label {
		font-size: 11px;
		font-weight: 600;
		fill: var(--trend);
	}

	.now {
		fill: var(--trend);
	}

	.now-label {
		font-size: 12px;
		font-weight: 700;
		fill: var(--ink);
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

	.trend-sw {
		border-top: 3px solid var(--trend);
		border-radius: 2px;
	}

	.plan-sw {
		border-top: 1.5px dashed var(--plan);
	}

	.dot-sw {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		border: 2px solid var(--dot);
	}

	.note {
		font-size: 12px;
	}
</style>
