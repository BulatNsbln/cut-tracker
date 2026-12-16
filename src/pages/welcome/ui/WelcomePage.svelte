<script lang="ts">
	import { enhance } from '$app/forms';
	import {
		DEFAULT_TARGETS,
		dateForPace,
		deficitForPace,
		paceForDate,
		paceZone,
		recommendedFiber,
		recommendedProtein,
		RECOMMENDED_GREEN_DAY_KCAL,
		type GoalMode
	} from '#entities/profile';
	import { defaultTargetDate } from '#features/set-goal';
	import { TargetRows } from '#features/set-targets';
	import { useI18n } from '#shared/lib/i18n';
	import { Button } from '#shared/ui/button';
	import { Field } from '#shared/ui/field';
	import { Segmented } from '#shared/ui/segmented';
	import type { WelcomeErrors } from '../model/validate';

	interface Props {
		today: string;
		dataDir: string;
		form?: { errors?: WelcomeErrors; step?: 1 | 2 | 3 } | null;
	}

	let { today, dataDir, form = null }: Props = $props();
	const i18n = useI18n();
	const t = $derived(i18n());

	let step = $state<1 | 2 | 3>(1);
	let weight = $state<string | number>('');
	let startDate = $state((() => today)());
	let target = $state<string | number>('');
	let mode = $state<GoalMode>('date');
	let date = $state(defaultTargetDate((() => today)()));
	let pace = $state<string | number>(0.5);
	let busy = $state(false);

	$effect(() => {
		if (form?.step) step = form.step;
	});

	const num = (v: string | number) => Number(String(v).replace(',', '.'));
	const startKg = $derived(num(weight));
	const targetKg = $derived(num(target));
	const goalOk = $derived(startKg > 0 && targetKg > 0 && targetKg < startKg);
	const livePace = $derived(
		mode === 'pace' ? num(pace) : paceForDate(startKg, targetKg, startDate, date)
	);
	const liveDate = $derived(
		mode === 'pace' ? dateForPace(startKg, targetKg, startDate, num(pace)) : date
	);
	const recommended = $derived({
		proteinG: recommendedProtein(targetKg > 0 ? targetKg : 73),
		fiberG: recommendedFiber(null),
		greenDayKcal: RECOMMENDED_GREEN_DAY_KCAL
	});
	const e = $derived(form?.errors ?? {});
	const msg = (code: keyof typeof t.m.errors | undefined) => (code ? t.m.errors[code] : null);
</script>

<svelte:head>
	<title>{t.m.welcome.title}</title>
</svelte:head>

<div class="page">
	<header>
		<h1>{t.m.welcome.title}</h1>
		<p class="muted">{t.m.welcome.intro(dataDir)}</p>
	</header>

	<form
		method="post"
		use:enhance={() => {
			busy = true;
			return async ({ update }) => {
				busy = false;
				await update({ reset: false });
			};
		}}
	>
		<section class="step" hidden={step !== 1}>
			{@render progress(1)}
			<h2>{t.m.welcome.s1}</h2>
			<div class="pair">
				<Field
					label={t.m.common.weight}
					name="startWeightKg"
					inputmode="decimal"
					unit={t.m.units.kg}
					bind:value={weight}
					error={msg(e.start?.weight)}
				/>
				<Field
					label={t.m.welcome.weighDate}
					name="startDate"
					type="date"
					max={today}
					bind:value={startDate}
					error={msg(e.start?.date)}
				/>
			</div>
			<div class="half">
				<Field
					label={t.m.common.waistOptional}
					name="waistCm"
					inputmode="decimal"
					unit={t.m.units.cm}
					error={msg(e.start?.waist)}
				/>
			</div>
			<p class="faint note">{t.m.welcome.noScales}</p>
			<Button disabled={!(startKg >= 30)} onclick={() => (step = 2)}>{t.m.welcome.next}</Button>
		</section>

		<section class="step" hidden={step !== 2}>
			{@render progress(2)}
			<h2>{t.m.welcome.s2}</h2>
			<div class="pair">
				<Field
					label={t.m.welcome.targetWeight}
					name="targetWeightKg"
					inputmode="decimal"
					unit={t.m.units.kg}
					bind:value={target}
					error={msg(e.goal?.targetWeightKg)}
				/>
				<div class="block">
					<span class="label">{t.m.welcome.deadline}</span>
					<Segmented
						name="mode"
						label={t.m.welcome.deadline}
						bind:value={mode}
						options={[
							{ value: 'date', label: t.m.settings.goal.byDate },
							{ value: 'pace', label: t.m.settings.goal.byPace }
						]}
					/>
				</div>
			</div>
			{#if mode === 'date'}
				<Field
					label={t.m.welcome.byWhen}
					name="targetDate"
					type="date"
					min={today}
					bind:value={date}
					error={msg(e.goal?.targetDate)}
				/>
			{:else}
				<Field
					label={t.m.welcome.pace}
					name="paceKgPerWeek"
					inputmode="decimal"
					unit={t.m.units.kgPerWeek}
					bind:value={pace}
					error={msg(e.goal?.paceKgPerWeek)}
				/>
			{/if}
			{#if goalOk && livePace > 0}
				{@const zone = paceZone(livePace, startKg)}
				<div class="summary {zone}">
					<strong>
						≈ {t.m.settings.goal.pace(t.num(livePace, 2))}, {t.m.settings.goal.zone[zone]}
					</strong>
					<span>{t.m.settings.goal.deficit(t.num(deficitForPace(livePace)))}</span>
					{#if mode === 'pace'}<span>
							{t.m.settings.goal.reachBy(t.date(liveDate, 'long'))}
						</span>{/if}
				</div>
			{/if}
			<div class="actions">
				<Button variant="secondary" onclick={() => (step = 1)}>{t.m.welcome.back}</Button>
				<Button disabled={!goalOk} onclick={() => (step = 3)}>{t.m.welcome.next}</Button>
			</div>
		</section>

		<section class="step" hidden={step !== 3}>
			{@render progress(3)}
			<h2>{t.m.welcome.s3}</h2>
			<TargetRows targets={DEFAULT_TARGETS} {recommended} errors={e.targets} />
			<div class="actions">
				<Button variant="secondary" onclick={() => (step = 2)}>{t.m.welcome.back}</Button>
				<Button type="submit" disabled={busy}>{t.m.welcome.finish}</Button>
			</div>
			<p class="faint note center">{t.m.welcome.finishNote}</p>
		</section>
	</form>
</div>

{#snippet progress(n: number)}
	<div class="progress">
		<span class="bars" aria-hidden="true">
			{#each [1, 2, 3] as k (k)}<i class:on={k <= n}></i>{/each}
		</span>
		<span class="faint">{t.m.welcome.step(n)}</span>
	</div>
{/snippet}

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--gap);
		max-width: 520px;
		margin: 0 auto;
		padding: 24px 0 40px;
	}

	header {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	h1 {
		font-size: 24px;
		font-weight: 700;
	}

	header p {
		font-size: 14px;
	}

	.step {
		display: flex;
		flex-direction: column;
		gap: 14px;
		background: var(--card);
		border-radius: var(--radius);
		padding: 16px;
	}

	.step[hidden] {
		display: none;
	}

	h2 {
		font-size: 19px;
		font-weight: 700;
	}

	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
		align-items: end;
	}

	.half {
		width: calc(50% - 5px);
	}

	.block {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.label {
		font-size: 13px;
		color: var(--ink-2);
	}

	.progress {
		display: flex;
		justify-content: space-between;
		font-size: 12px;
	}

	.bars {
		display: flex;
		gap: 6px;
	}

	.bars i {
		width: 16px;
		height: 4px;
		border-radius: 2px;
		background: var(--line);
	}

	.bars i.on {
		background: var(--good);
	}

	.summary {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 12px 14px;
		border-radius: 12px;
		background: var(--good-soft);
		font-size: 13px;
	}

	.summary strong {
		font-size: 15px;
		color: var(--good);
	}

	.summary.fast {
		background: var(--over-soft);
	}

	.summary.fast strong {
		color: var(--over);
	}

	.summary.slow strong {
		color: var(--ink);
	}

	.actions {
		display: flex;
		gap: 10px;
	}

	.note {
		font-size: 12px;
	}

	.center {
		text-align: center;
	}
</style>
