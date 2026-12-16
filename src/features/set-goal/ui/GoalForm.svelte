<script lang="ts">
	import { enhance } from '$app/forms';
	import {
		dateForPace,
		deficitForPace,
		greenZoneBounds,
		paceForDate,
		paceZone,
		type Goal,
		type GoalMode
	} from '#entities/profile';
	import { useI18n } from '#shared/lib/i18n';
	import { Button } from '#shared/ui/button';
	import { Field } from '#shared/ui/field';
	import { Segmented } from '#shared/ui/segmented';
	import { PACE_MAX, PACE_MIN, defaultTargetDate, type GoalErrors } from '../model/validate';

	interface Props {
		today: string;
		currentKg: number;
		goal: Goal;
		result?: { errors?: GoalErrors; saved?: boolean } | null;
	}

	let { today, currentKg, goal, result = null }: Props = $props();
	const i18n = useI18n();
	const t = $derived(i18n());

	// Starts from the saved goal; the fields are then the user's own.
	const init = (() => ({ goal, today, currentKg }))();
	const initialPace =
		init.goal.paceKgPerWeek ??
		paceForDate(init.currentKg, init.goal.targetWeightKg, init.today, init.goal.targetDate);
	let target = $state<number | string>(init.goal.targetWeightKg);
	let mode = $state<GoalMode>(init.goal.mode);
	let date = $state(
		init.goal.targetDate > init.today ? init.goal.targetDate : defaultTargetDate(init.today)
	);
	let pace = $state(Math.min(PACE_MAX, Math.max(PACE_MIN, initialPace)));
	let busy = $state(false);

	const targetKg = $derived(Number(String(target).replace(',', '.')));
	const valid = $derived(Number.isFinite(targetKg) && targetKg > 0 && targetKg < currentKg);
	const livePace = $derived(mode === 'pace' ? pace : paceForDate(currentKg, targetKg, today, date));
	const liveDate = $derived(mode === 'pace' ? dateForPace(currentKg, targetKg, today, pace) : date);
	const zone = $derived(paceZone(livePace, currentKg));
	const bounds = $derived(greenZoneBounds(currentKg));
	const pct = (v: number) => ((v - PACE_MIN) / (PACE_MAX - PACE_MIN)) * 100;
	const errors = $derived(result?.errors ?? {});
	const err = (key: keyof GoalErrors) => {
		const code = errors[key];
		return code ? t.m.errors[code] : null;
	};
</script>

<form
	method="post"
	action="?/saveGoal"
	use:enhance={() => {
		busy = true;
		return async ({ update }) => {
			busy = false;
			await update({ reset: false });
		};
	}}
>
	<div class="pair">
		<Field
			label={t.m.settings.goal.current}
			value={t.num(currentKg, 1)}
			unit={t.m.units.kg}
			readonly
			tabindex={-1}
		/>
		<Field
			label={t.m.settings.goal.target}
			name="targetWeightKg"
			inputmode="decimal"
			unit={t.m.units.kg}
			bind:value={target}
			error={err('targetWeightKg')}
		/>
	</div>

	<div class="block">
		<span class="label">{t.m.settings.goal.mode}</span>
		<Segmented
			name="mode"
			label={t.m.settings.goal.mode}
			bind:value={mode}
			options={[
				{ value: 'date', label: t.m.settings.goal.byDate },
				{ value: 'pace', label: t.m.settings.goal.byPace }
			]}
		/>
	</div>

	{#if mode === 'date'}
		<Field
			label={t.m.settings.goal.date}
			name="targetDate"
			type="date"
			min={today}
			bind:value={date}
			error={err('targetDate')}
		/>
	{:else}
		<input type="hidden" name="paceKgPerWeek" value={pace} />
	{/if}

	{#if valid}
		<div class="pace">
			<div class="pace-head">
				<strong>{t.m.settings.goal.pace(t.num(livePace, 2))}</strong>
				<span class="zone {zone}">{t.m.settings.goal.zone[zone]}</span>
			</div>
			<div class="slider" style:--g0="{pct(bounds.min)}%" style:--g1="{pct(bounds.max)}%">
				<input
					type="range"
					min={PACE_MIN}
					max={PACE_MAX}
					step="0.01"
					aria-label={t.m.settings.goal.pace(t.num(livePace, 2))}
					value={Math.min(PACE_MAX, Math.max(PACE_MIN, livePace))}
					oninput={(e) => {
						mode = 'pace';
						pace = Number(e.currentTarget.value);
					}}
				/>
				<div class="ticks faint">
					<span style:left="{pct(bounds.min)}%">{t.num(bounds.min, 2)}</span>
					<span style:left="{pct(bounds.max)}%">{t.num(bounds.max, 2)}</span>
					<span class="unit">{t.m.units.kgPerWeek}</span>
				</div>
			</div>
			<p class="muted">{t.m.settings.goal.deficit(t.num(deficitForPace(livePace)))}</p>
			{#if mode === 'pace'}
				<p class="muted">{t.m.settings.goal.reachBy(t.date(liveDate, 'long'))}</p>
			{/if}
		</div>
	{/if}
	{#if err('paceKgPerWeek')}<p class="error">{err('paceKgPerWeek')}</p>{/if}

	<p class="faint note">{t.m.settings.goal.zoneNote}</p>
	<Button type="submit" disabled={busy || !valid}>{t.m.settings.goal.save}</Button>
	{#if result?.saved}<p class="saved">{t.m.settings.goal.saved}</p>{/if}
</form>

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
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

	.pace {
		display: flex;
		flex-direction: column;
		gap: 8px;
		font-size: 14px;
	}

	.pace-head {
		display: flex;
		justify-content: space-between;
		gap: 8px;
	}

	.zone {
		font-weight: 600;
	}

	.zone.green {
		color: var(--good);
	}

	.zone.slow {
		color: var(--ink-2);
	}

	.zone.fast {
		color: var(--over);
	}

	.slider {
		position: relative;
		padding-bottom: 22px;
		margin-bottom: 8px;
	}

	input[type='range'] {
		width: 100%;
		appearance: none;
		height: 8px;
		border-radius: 4px;
		background: linear-gradient(
			to right,
			var(--track) 0 var(--g0),
			var(--range-good) var(--g0) var(--g1),
			var(--range-over) var(--g1) 100%
		);
		margin: 10px 0;
	}

	input[type='range']::-webkit-slider-thumb {
		appearance: none;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 1px 3px var(--shadow);
		cursor: pointer;
	}

	input[type='range']::-moz-range-thumb {
		width: 22px;
		height: 22px;
		border: 0;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 1px 3px var(--shadow);
	}

	.ticks {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		font-size: 11px;
	}

	.ticks span {
		position: absolute;
		transform: translateX(-50%);
	}

	.ticks .unit {
		right: 0;
		transform: none;
	}

	.note {
		font-size: 12px;
	}

	.error {
		font-size: 12px;
		color: var(--over);
	}

	.saved {
		font-size: 13px;
		color: var(--good);
		text-align: center;
	}
</style>
