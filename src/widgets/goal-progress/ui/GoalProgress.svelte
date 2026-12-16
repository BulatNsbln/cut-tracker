<script lang="ts">
	import { useI18n } from '#shared/lib/i18n';

	interface Props {
		asOf: string;
		startKg: number;
		goalKg: number;
		currentKg: number;
		lostKg: number;
		totalKg: number;
		share: number;
		planKg: number;
		aheadKg: number;
		milestones: number[];
		nextMilestone: number | null;
		forecast: string | null;
	}

	let p: Props = $props();
	const i18n = useI18n();
	const t = $derived(i18n());

	const pos = (kg: number) =>
		p.totalKg > 0 ? Math.min(1, Math.max(0, (p.startKg - kg) / p.totalKg)) * 100 : 0;
	const planPos = $derived(pos(p.planKg));
	const reached = $derived(p.currentKg <= p.goalKg);
	const chip = $derived(
		Math.abs(p.aheadKg) < 0.05
			? t.m.progress.onPlan
			: p.aheadKg > 0
				? t.m.progress.ahead(t.num(p.aheadKg, 1))
				: t.m.progress.behind(t.num(-p.aheadKg, 1))
	);
</script>

<header class="progress">
	<div class="top">
		<h1>{t.m.appTitle(t.num(p.goalKg))}</h1>
		<span class="faint as-of">{t.m.progress.asOf(t.date(p.asOf, 'medium'))}</span>
	</div>

	<div class="numbers">
		<p class="lost">{t.num(-p.lostKg, 1)} {t.m.units.kg}</p>
		<div class="side">
			<span class="muted">{t.m.progress.ofTotal(t.num(p.totalKg, 0), t.num(p.share * 100))}</span>
			<span class="chip" class:behind={p.aheadKg <= -0.05}>{chip}</span>
		</div>
	</div>

	<div class="bar" aria-hidden="true">
		<div class="fill" style:width="{p.share * 100}%"></div>
		<div class="plan" style:left="{planPos}%"><span>{t.m.progress.plan}</span></div>
	</div>
	<div class="marks" aria-hidden="true">
		{#each p.milestones as kg (kg)}
			<span style:left="{pos(kg)}%" class:passed={kg >= p.currentKg}>{t.num(kg)}</span>
		{/each}
	</div>

	<div class="lines muted">
		{#if reached}
			<p>{t.m.progress.reached}</p>
		{:else}
			{#if p.nextMilestone !== null}
				<p>
					{t.m.progress.nextMilestone(
						t.num(p.nextMilestone),
						t.num(p.currentKg - p.nextMilestone, 1)
					)}
				</p>
			{/if}
			<p>
				{p.forecast
					? t.m.progress.forecast(t.num(p.goalKg), t.date(p.forecast, 'medium'))
					: t.m.progress.noForecast}
			</p>
		{/if}
	</div>
</header>

<style>
	.progress {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: 18px 0 6px;
	}

	.top {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 12px;
	}

	h1 {
		font-size: 24px;
		font-weight: 700;
	}

	.as-of {
		font-size: 12px;
	}

	.numbers {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		gap: 12px;
		margin-top: 6px;
	}

	.lost {
		font-size: 40px;
		font-weight: 700;
		line-height: 1;
		white-space: nowrap;
	}

	.side {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 4px;
		font-size: 13px;
		text-align: right;
	}

	.chip {
		font-weight: 600;
		color: var(--trend);
	}

	.chip.behind {
		color: var(--behind);
	}

	.bar {
		position: relative;
		height: 10px;
		border-radius: 5px;
		background: var(--line);
		margin-top: 16px;
	}

	.fill {
		height: 100%;
		border-radius: 5px;
		background: var(--trend);
	}

	.plan {
		position: absolute;
		top: -4px;
		width: 2px;
		height: 18px;
		background: var(--ink);
		transform: translateX(-1px);
	}

	.plan span {
		position: absolute;
		bottom: 20px;
		left: 50%;
		transform: translateX(-50%);
		font-size: 10px;
		color: var(--ink-2);
	}

	.marks {
		position: relative;
		height: 16px;
		font-size: 11px;
		font-weight: 500;
		color: var(--ink-3);
	}

	.marks span {
		position: absolute;
		transform: translateX(-50%);
	}

	.marks span:first-child {
		transform: none;
	}

	.marks span:last-child {
		transform: translateX(-100%);
	}

	.marks .passed {
		color: var(--ink-2);
	}

	.lines {
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-size: 13px;
		margin-top: 6px;
	}

	@media (min-width: 900px) {
		h1 {
			font-size: 30px;
		}

		.lost {
			font-size: 50px;
		}

		.side,
		.lines {
			font-size: 15px;
		}

		.lines {
			flex-direction: row;
			justify-content: space-between;
		}
	}
</style>
