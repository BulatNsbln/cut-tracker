<script lang="ts">
	import { useI18n } from '#shared/lib/i18n';
	import { useDaySelection } from '../model/selection.svelte';
	import DayFacts from './DayFacts.svelte';

	/** One floating card for the whole page, placed over the day square under the pointer or focus. */
	const selection = useDaySelection();
	const i18n = useI18n();
	const t = $derived(i18n());

	let box = $state<HTMLDivElement>();
	let pos = $state<{ left: number; top: number; below: boolean } | null>(null);

	$effect(() => {
		const hovered = selection?.hovered;
		if (!hovered || !box) {
			pos = null;
			return;
		}
		const r = hovered.anchor.getBoundingClientRect();
		const w = box.offsetWidth;
		const h = box.offsetHeight;
		const margin = 8;
		const left = Math.min(
			window.innerWidth - w - margin,
			Math.max(margin, r.left + r.width / 2 - w / 2)
		);
		const below = r.top - h - 10 < margin;
		pos = { left, top: below ? r.bottom + 10 : r.top - h - 10, below };
	});
</script>

{#if selection?.hovered}
	{@const date = selection.hovered.date}
	<div
		bind:this={box}
		class="tooltip"
		role="tooltip"
		style:left="{pos?.left ?? -9999}px"
		style:top="{pos?.top ?? -9999}px"
	>
		<p class="date">{t.date(date, 'weekday')}</p>
		<DayFacts
			record={selection.record(date)}
			targets={selection.targets}
			show={selection.hovered.facts}
		/>
	</div>
{/if}

<style>
	.tooltip {
		position: fixed;
		z-index: 50;
		width: max-content;
		min-width: 200px;
		max-width: min(280px, calc(100vw - 16px));
		padding: 12px 14px;
		border-radius: 12px;
		background: var(--field);
		border: 1px solid var(--line);
		box-shadow: 0 10px 30px rgb(0 0 0 / 45%);
		pointer-events: none;
	}

	.date {
		font-size: 13px;
		font-weight: 600;
		margin-bottom: 8px;
	}

	.date::first-letter {
		text-transform: uppercase;
	}
</style>
