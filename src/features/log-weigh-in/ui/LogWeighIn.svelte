<script lang="ts">
	import { enhance } from '$app/forms';
	import { useI18n } from '#shared/lib/i18n';
	import { Button } from '#shared/ui/button';
	import { Field } from '#shared/ui/field';
	import type { WeighInErrors } from '../model/validate';

	interface Props {
		today: string;
		/** The action result for this form, if any. */
		result?: { errors?: WeighInErrors; saved?: string } | null;
	}

	let { today, result = null }: Props = $props();
	const i18n = useI18n();
	const t = $derived(i18n());

	let open = $state(false);
	let busy = $state(false);
	const errors = $derived(result?.errors ?? {});
	const err = (key: keyof WeighInErrors) => {
		const code = errors[key];
		return code ? t.m.errors[code] : null;
	};
</script>

{#if open}
	<form
		method="post"
		action="?/logWeighIn"
		use:enhance={() => {
			busy = true;
			return async ({ result: r, update }) => {
				busy = false;
				await update({ reset: false });
				if (r.type === 'success') open = false;
			};
		}}
	>
		<div class="grid">
			<Field
				label={t.m.common.date}
				name="date"
				type="date"
				value={today}
				max={today}
				error={err('date')}
			/>
			<Field
				label={t.m.common.weight}
				name="weightKg"
				inputmode="decimal"
				unit={t.m.units.kg}
				error={err('weight')}
				required
			/>
			<Field
				label={t.m.common.waistOptional}
				name="waistCm"
				inputmode="decimal"
				unit={t.m.units.cm}
				error={err('waist')}
			/>
		</div>
		<div class="actions">
			<Button variant="secondary" onclick={() => (open = false)}>{t.m.common.cancel}</Button>
			<Button type="submit" disabled={busy}>{t.m.common.save}</Button>
		</div>
	</form>
{:else}
	<div class="closed">
		<button class="link" type="button" onclick={() => (open = true)}>+ {t.m.weight.log}</button>
		{#if result?.saved}<span class="saved">{t.m.weight.saved}</span>{/if}
	</div>
{/if}

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding-top: 4px;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
		gap: 10px;
	}

	.actions {
		display: flex;
		gap: 10px;
	}

	.closed {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.link {
		font: inherit;
		font-size: 14px;
		font-weight: 600;
		color: var(--good);
		background: none;
		border: 0;
		padding: 0;
		cursor: pointer;
	}

	.saved {
		font-size: 12px;
		color: var(--ink-2);
	}
</style>
