<script lang="ts">
	import { DaySquare, type DeficitStatus } from '#entities/day-log';
	import { useI18n } from '#shared/lib/i18n';
	import { Card } from '#shared/ui/card';

	interface Props {
		current: number;
		best: number;
		spareAvailable: boolean;
		nextSpare: string | null;
		strip: { date: string; status: DeficitStatus; forgiven: boolean }[];
	}

	let p: Props = $props();
	const i18n = useI18n();
	const t = $derived(i18n());
</script>

<Card title={t.m.streak.title}>
	<div class="row">
		<p class="count">
			<strong>{p.current}</strong>
			<span>{t.plural(p.current, t.m.streak.inARow)}</span>
		</p>
		<p class="best">
			<span class="faint">{t.m.streak.best}</span>
			<strong>{p.best} {t.plural(p.best, t.m.plural.day)}</strong>
		</p>
	</div>

	<ol class="strip">
		{#each p.strip as day (day.date)}
			<li>
				<DaySquare status={day.status} size="100%" date={day.date} facts="energy" />
				{#if day.forgiven}<span class="dot" aria-hidden="true"></span>{/if}
			</li>
		{/each}
	</ol>

	<div class="rules muted">
		<p>{t.m.streak.rule1} {t.m.streak.rule2}</p>
		<p class="spare">
			{p.spareAvailable || !p.nextSpare
				? t.m.streak.spareReady
				: t.m.streak.spareFrom(t.date(p.nextSpare))}
		</p>
	</div>
</Card>

<style>
	.row {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
	}

	.count {
		display: flex;
		align-items: baseline;
		gap: 8px;
	}

	.count strong {
		font-size: 44px;
		line-height: 1;
		color: var(--good);
	}

	.count span {
		font-size: 15px;
		font-weight: 600;
	}

	.best {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		font-size: 11px;
	}

	.best strong {
		font-size: 16px;
	}

	.strip {
		display: grid;
		grid-template-columns: repeat(21, minmax(0, 16px));
		gap: 2.6px;
		margin: 0;
		padding: 0 0 8px;
		list-style: none;
	}

	.strip li {
		position: relative;
		aspect-ratio: 1;
		display: flex;
	}

	.dot {
		position: absolute;
		left: 50%;
		bottom: -8px;
		width: 5px;
		height: 5px;
		border-radius: 50%;
		background: var(--spare);
		transform: translateX(-50%);
	}

	.rules {
		font-size: 12px;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.spare {
		color: var(--ink);
		font-weight: 600;
	}
</style>
