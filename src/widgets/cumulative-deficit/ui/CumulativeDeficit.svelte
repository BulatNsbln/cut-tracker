<script lang="ts">
	import { useI18n } from '#shared/lib/i18n';
	import { Card } from '#shared/ui/card';

	interface Props {
		deficitKcal: number;
		fatKg: number;
		totalKg: number;
		scale: { deltaKg: number; since: string } | null;
	}

	let p: Props = $props();
	const i18n = useI18n();
	const t = $derived(i18n());
</script>

<Card title={t.m.cumulative.title}>
	<div class="row">
		<p class="fat">{t.m.cumulative.fat(t.num(p.fatKg, 1))}</p>
		<span class="muted">{t.num(p.deficitKcal)} {t.m.units.kcal}</span>
	</div>
	<div class="bar">
		<div
			class="fill"
			style:width="{p.totalKg > 0 ? Math.min(1, Math.max(0, p.fatKg / p.totalKg)) * 100 : 0}%"
		></div>
	</div>
	<p class="muted note">
		{#if p.scale}{t.m.cumulative.scale(t.signed(p.scale.deltaKg, 1), t.date(p.scale.since))}{/if}
		{t.m.cumulative.note}
	</p>
</Card>

<style>
	.row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 12px;
		font-size: 13px;
	}

	.fat {
		font-size: 26px;
		font-weight: 700;
	}

	.bar {
		height: 8px;
		border-radius: 4px;
		background: var(--line);
	}

	.fill {
		height: 100%;
		border-radius: 4px;
		background: var(--trend);
	}

	.note {
		font-size: 12px;
	}
</style>
