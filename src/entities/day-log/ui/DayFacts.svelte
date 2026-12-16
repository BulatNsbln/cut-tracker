<script lang="ts">
	import { useI18n } from '#shared/lib/i18n';
	import { deficitStatus, nutrientStatus, STATUS_COLOR } from '../lib/status';
	import type { DayFactsKind, DayTargets } from '../model/selection.svelte';
	import type { DayRecord } from '../model/types';

	interface Props {
		record: DayRecord | null;
		targets: DayTargets;
		/** `energy` keeps eaten, burned and deficit, `nutrients` keeps protein and fibre. */
		show?: DayFactsKind;
	}

	/** The numbers behind one day square: what went in, what went out, protein and fibre. */
	let { record, targets, show = 'all' }: Props = $props();
	const energy = $derived(show !== 'nutrients');
	const nutrients = $derived(show !== 'energy');
	const i18n = useI18n();
	const t = $derived(i18n());
	const kcal = $derived(t.m.units.kcal);
</script>

{#if !record}
	<p class="empty">{t.m.day.noData}</p>
{:else if record.intakeKcal === null || (!energy && record.proteinG === null && record.fiberG === null)}
	<p class="empty">{t.m.day.noFood}</p>
	{#if energy && record.expenditureKcal !== null && record.expenditureSource === 'health'}
		<dl>
			<dt>{t.m.day.burned}</dt>
			<dd>{t.num(record.expenditureKcal)} {kcal}</dd>
		</dl>
	{/if}
{:else}
	<dl>
		{#if energy}
			<dt>{t.m.day.eaten}</dt>
			<dd>{t.num(record.intakeKcal)} {kcal}</dd>
			{#if record.expenditureKcal !== null}
				<dt>{t.m.day.burned}</dt>
				<dd>
					{t.num(record.expenditureKcal)}
					{kcal}
					{#if record.expenditureSource === 'average'}
						<small>{t.m.day.estimated}</small>
					{/if}
				</dd>
			{/if}
			{#if record.deficitKcal !== null}
				<dt>{record.deficitKcal >= 0 ? t.m.day.deficit : t.m.day.surplus}</dt>
				<dd
					class="strong"
					style:color={STATUS_COLOR[deficitStatus(record.deficitKcal, targets.greenDayKcal)]}
				>
					{t.num(Math.abs(record.deficitKcal))}
					{kcal}
				</dd>
			{/if}
		{/if}
		{#if nutrients}
			{#each [{ label: t.m.day.protein, value: record.proteinG, target: targets.proteinG }, { label: t.m.day.fiber, value: record.fiberG, target: targets.fiberG }] as row (row.label)}
				{#if row.value !== null}
					<dt>{row.label}</dt>
					<dd style:color={STATUS_COLOR[nutrientStatus(row.value, row.target)]}>
						{t.m.day.ofTarget(t.num(row.value), t.num(row.target), t.m.units.g)}
					</dd>
				{/if}
			{/each}
		{/if}
	</dl>
{/if}

<style>
	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 4px 14px;
		margin: 0;
		font-size: 13px;
	}

	dt {
		color: var(--ink-2);
	}

	dd {
		margin: 0;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}

	small {
		display: block;
		font-size: 11px;
		color: var(--ink-3);
	}

	.strong {
		font-weight: 700;
	}

	.empty {
		font-size: 13px;
		color: var(--ink-2);
	}

	.empty + dl {
		margin-top: 6px;
	}
</style>
