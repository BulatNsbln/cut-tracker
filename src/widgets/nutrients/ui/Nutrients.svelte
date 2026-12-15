<script lang="ts">
	import { STATUS_COLOR } from '#entities/day-log';
	import { useI18n } from '#shared/lib/i18n';
	import { Card } from '#shared/ui/card';
	import { Legend } from '#shared/ui/legend';
	import type { Series } from '../model/types';
	import NutrientRow from './NutrientRow.svelte';

	let { protein, fiber }: { protein: Series; fiber: Series } = $props();
	const i18n = useI18n();
	const t = $derived(i18n());
	const empty = $derived(protein.average === null && fiber.average === null);
</script>

<Card title={t.m.nutrients.title} aside={t.m.nutrients.window}>
	<Legend
		items={[
			{ label: t.m.nutrients.met, color: STATUS_COLOR.met ?? undefined },
			{ label: t.m.nutrients.close, color: STATUS_COLOR.close ?? undefined },
			{ label: t.m.nutrients.low, color: STATUS_COLOR.low ?? undefined }
		]}
	/>
	{#if empty}
		<p class="muted">{t.m.nutrients.empty}</p>
	{:else}
		<div class="rows">
			<NutrientRow name={t.m.nutrients.protein} series={protein} field="proteinG" />
			<NutrientRow name={t.m.nutrients.fiber} series={fiber} field="fiberG" />
		</div>
	{/if}
	<p class="faint note">{t.m.nutrients.note(t.num(protein.target), t.num(fiber.target))}</p>
</Card>

<style>
	.rows {
		display: grid;
		gap: 22px 40px;
		margin-top: 8px;
	}

	.note {
		font-size: 11px;
	}

	@media (min-width: 900px) {
		.rows {
			grid-template-columns: 1fr 1fr;
		}
	}
</style>
