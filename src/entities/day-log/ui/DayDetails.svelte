<script lang="ts">
	import { useI18n } from '#shared/lib/i18n';
	import { useDaySelection } from '../model/selection.svelte';
	import DayFacts from './DayFacts.svelte';

	/** The pinned day in full, with a way back to today. Works on touch screens without hover. */
	const selection = useDaySelection();
	const i18n = useI18n();
	const t = $derived(i18n());
</script>

{#if selection}
	<section class="details" aria-live="polite">
		{#if selection.selected}
			{@const date = selection.selected}
			<header>
				<div>
					<p class="label">{t.m.day.pinned}</p>
					<p class="date">{t.date(date, 'weekday')}</p>
				</div>
				<button type="button" onclick={() => selection.clear()} title={t.m.day.backHint}>
					{t.m.day.back}
				</button>
			</header>
			<DayFacts record={selection.record(date)} targets={selection.targets} />
		{:else}
			<p class="hint">{t.m.day.hint}</p>
		{/if}
	</section>
{/if}

<style>
	.details {
		max-width: 440px;
		padding: 12px 14px;
		border-radius: 12px;
		background: var(--field);
	}

	header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 12px;
		margin-bottom: 10px;
	}

	.label {
		font-size: 11px;
		color: var(--ink-3);
	}

	.date {
		font-size: 14px;
		font-weight: 600;
	}

	.date::first-letter {
		text-transform: uppercase;
	}

	button {
		font: inherit;
		font-size: 12px;
		color: var(--ink);
		background: var(--line);
		border: 0;
		border-radius: 8px;
		padding: 6px 10px;
		cursor: pointer;
	}

	button:hover {
		background: var(--ink-3);
	}

	.hint {
		font-size: 12px;
		color: var(--ink-2);
	}
</style>
