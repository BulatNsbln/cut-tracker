<script lang="ts">
	import { useI18n } from '#shared/lib/i18n';
	import { Square } from '#shared/ui/square';
	import { STATUS_COLOR } from '../lib/status';
	import { useDaySelection, type DayFactsKind } from '../model/selection.svelte';
	import type { DeficitStatus, NutrientStatus } from '../model/types';

	interface Props {
		status: DeficitStatus | NutrientStatus;
		/** With a date, the square shows the day's numbers on hover and can be pinned with a click. */
		date?: string;
		future?: boolean;
		size?: number | string;
		today?: boolean;
		/** Which of the day's numbers the hover card shows. */
		facts?: DayFactsKind;
	}

	let { status, date, future = false, size = 12, today = false, facts = 'all' }: Props = $props();
	const selection = useDaySelection();
	const i18n = useI18n();
	const t = $derived(i18n());
	const kind = $derived(future ? 'future' : status === 'none' ? 'empty' : 'filled');
	const interactive = $derived(Boolean(selection && date && !future));
	const selected = $derived(Boolean(date && selection?.selected === date));
</script>

{#if interactive && selection && date}
	<button
		type="button"
		class="day"
		class:fill={size === '100%'}
		aria-label={t.date(date, 'weekday')}
		aria-pressed={selected}
		onmouseenter={(e) => selection.hover(date, e.currentTarget, facts)}
		onmouseleave={() => selection.leave(date)}
		onfocus={(e) => selection.hover(date, e.currentTarget, facts)}
		onblur={() => selection.leave(date)}
		onclick={() => selection.toggle(date)}
	>
		<Square color={STATUS_COLOR[status]} {kind} {size} marked={today} {selected} />
	</button>
{:else}
	<Square
		color={STATUS_COLOR[status]}
		{kind}
		{size}
		marked={today}
		title={date ? t.date(date) : undefined}
	/>
{/if}

<style>
	.day {
		display: inline-flex;
		padding: 0;
		margin: 0;
		border: 0;
		background: none;
		cursor: pointer;
		border-radius: 4px;
		flex: none;
	}

	.day.fill {
		width: 100%;
		height: 100%;
	}

	.day:hover :global(.square) {
		filter: brightness(1.2);
	}

	.day:focus-visible {
		outline: none;
	}

	.day:focus-visible :global(.square) {
		outline: 2px solid var(--spare);
		outline-offset: 2px;
	}
</style>
