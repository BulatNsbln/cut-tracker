<script lang="ts">
	import type { Targets } from '#entities/profile';
	import { useI18n } from '#shared/lib/i18n';
	import { Toggle } from '#shared/ui/toggle';
	import { TARGET_KEYS, type TargetErrors, type TargetKey } from '../model/parse';

	/** The three target rows; used inside the settings form and the first-launch wizard. */
	interface Props {
		targets: Targets;
		recommended: Record<TargetKey, number>;
		errors?: TargetErrors;
	}

	let { targets, recommended, errors = {} }: Props = $props();
	const i18n = useI18n();
	const t = $derived(i18n());

	const initial = (() => targets)();
	const state = $state(
		Object.fromEntries(
			TARGET_KEYS.map((k) => [
				k,
				{
					recommended: initial[k].mode === 'recommended',
					value: initial[k].value
				}
			])
		) as Record<TargetKey, { recommended: boolean; value: number | string }>
	);

	const meta = $derived({
		proteinG: {
			name: t.m.settings.targets.protein,
			hint: t.m.settings.targets.proteinHint,
			unit: t.m.units.g
		},
		fiberG: {
			name: t.m.settings.targets.fiber,
			hint: t.m.settings.targets.fiberHint,
			unit: t.m.units.g
		},
		greenDayKcal: {
			name: t.m.settings.targets.greenDay,
			hint: t.m.settings.targets.greenDayHint,
			unit: t.m.units.kcal
		}
	});
</script>

<ul class="rows">
	{#each TARGET_KEYS as key (key)}
		{@const row = state[key]}
		<li>
			<div class="text">
				<span class="name">{meta[key].name}</span>
				<span class="hint faint">{meta[key].hint}</span>
				<span class="mode" class:own={!row.recommended}>
					{row.recommended
						? t.m.settings.targets.recommended(t.num(recommended[key]))
						: t.m.settings.targets.own}
				</span>
			</div>
			<label class="value" class:invalid={!!errors[key]}>
				<input
					name="{key}.value"
					inputmode="numeric"
					aria-label={meta[key].name}
					value={row.recommended ? recommended[key] : row.value}
					readonly={row.recommended}
					oninput={(e) => (row.value = e.currentTarget.value)}
				/>
				<span class="faint">{meta[key].unit}</span>
			</label>
			<Toggle bind:checked={row.recommended} label={t.m.settings.targets.useRecommended} />
			{#if !row.recommended}<input type="hidden" name="{key}.custom" value="on" />{/if}
		</li>
	{/each}
</ul>

<style>
	.rows {
		display: flex;
		flex-direction: column;
		gap: 16px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 1fr auto auto;
		align-items: center;
		gap: 12px;
	}

	.text {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	.name {
		font-weight: 600;
		font-size: 15px;
	}

	.hint,
	.mode {
		font-size: 12px;
	}

	.mode {
		color: var(--good);
	}

	.mode.own {
		color: var(--own);
	}

	.value {
		display: flex;
		align-items: baseline;
		gap: 4px;
		background: var(--field);
		border: 1px solid var(--border);
		border-radius: 10px;
		padding: 8px 10px;
		font-size: 12px;
	}

	.value.invalid {
		border-color: var(--over);
	}

	.value input {
		width: 4ch;
		font: inherit;
		font-size: 16px;
		font-weight: 600;
		color: var(--ink);
		background: transparent;
		border: 0;
		outline: 0;
		text-align: right;
	}

	.value input:read-only {
		color: var(--ink-2);
	}
</style>
