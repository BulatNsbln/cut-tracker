<script lang="ts">
	import type { Goal, ResolvedTargets, Settings } from '#entities/profile';
	import { GoalForm, type GoalErrors } from '#features/set-goal';
	import { TargetsForm, type TargetErrors } from '#features/set-targets';
	import { LocaleForm } from '#features/switch-locale';
	import { ThemeForm } from '#features/switch-theme';
	import { useI18n } from '#shared/lib/i18n';
	import { Card } from '#shared/ui/card';
	import type { Theme } from '#shared/lib/theme';

	interface FolderInfo {
		count: number;
		last: string | null;
	}

	interface Props {
		settings: Settings;
		theme: Theme;
		goal: Goal;
		currentKg: number;
		today: string;
		targets: ResolvedTargets;
		data: {
			folder: string;
			settingsFile: string;
			food: FolderInfo;
			health: FolderInfo;
			weighIns: FolderInfo;
		};
		form?: {
			goal?: { errors?: GoalErrors; saved?: boolean };
			targets?: { errors?: TargetErrors; saved?: boolean };
		} | null;
	}

	let p: Props = $props();
	const i18n = useI18n();
	const t = $derived(i18n());
	const history = $derived([...p.settings.goals].reverse());
	const rows = $derived([
		{ name: t.m.settings.data.food, dir: 'food/', info: p.data.food, unit: t.m.plural.file },
		{ name: t.m.settings.data.health, dir: 'health/', info: p.data.health, unit: t.m.plural.file },
		{
			name: t.m.settings.data.weighIns,
			dir: 'weights.csv',
			info: p.data.weighIns,
			unit: t.m.plural.entry
		}
	]);
</script>

<svelte:head>
	<title>{t.m.settings.title}</title>
</svelte:head>

<div class="page">
	<header>
		<h1>{t.m.settings.title}</h1>
		<p class="faint">{t.m.settings.savedIn(p.data.settingsFile)}</p>
	</header>

	<Card title={t.m.settings.goal.title}>
		{#key p.goal.from}
			<GoalForm today={p.today} currentKg={p.currentKg} goal={p.goal} result={p.form?.goal} />
		{/key}
	</Card>

	<Card title={t.m.settings.history.title}>
		<ul class="history">
			{#each history as goal, i (goal.from)}
				<li>
					<div>
						<span class="faint">{t.m.settings.history.since(t.date(goal.from, 'medium'))}</span>
						<strong>
							{t.m.settings.history.line(
								t.num(goal.startWeightKg, 1),
								t.num(goal.targetWeightKg, 1),
								t.date(goal.targetDate, 'medium')
							)}
						</strong>
					</div>
					{#if i === 0}<span class="current">{t.m.settings.history.current}</span>{/if}
				</li>
			{/each}
		</ul>
		<p class="faint note">{t.m.settings.history.note}</p>
	</Card>

	<Card title={t.m.settings.targets.title}>
		<TargetsForm
			targets={p.settings.targets}
			recommended={p.targets.recommended}
			result={p.form?.targets}
		/>
	</Card>

	<Card title={t.m.settings.data.title}>
		<dl class="data">
			<dt>{t.m.settings.data.folder}</dt>
			<dd><code>{p.data.folder}</code></dd>
			{#each rows as row (row.dir)}
				<dt>{row.name} <code class="faint">{row.dir}</code></dt>
				<dd>
					{#if row.info.count}
						{row.info.count}
						{t.plural(row.info.count, row.unit)} · {t.m.settings.data.last(
							t.date(row.info.last ?? '', 'medium')
						)}
					{:else}
						<span class="faint">{t.m.settings.data.none}</span>
					{/if}
				</dd>
			{/each}
		</dl>
		<p class="faint note">{t.m.settings.data.handEdit}</p>
	</Card>

	<Card title={t.m.settings.language.title}>
		<LocaleForm value={p.settings.locale} />
	</Card>

	<Card title={t.m.settings.theme.title}>
		<ThemeForm value={p.theme} />
	</Card>
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--gap);
		max-width: 560px;
		margin: 0 auto;
		padding: 18px 0 40px;
	}

	header {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	h1 {
		font-size: 24px;
		font-weight: 700;
	}

	header p,
	.note {
		font-size: 12px;
	}

	.history {
		display: flex;
		flex-direction: column;
		gap: 14px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.history li {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		gap: 12px;
	}

	.history div {
		display: flex;
		flex-direction: column;
		gap: 2px;
		font-size: 13px;
	}

	.history strong {
		font-size: 16px;
	}

	.current {
		font-size: 13px;
		font-weight: 600;
		color: var(--good);
	}

	.data {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 10px 16px;
		margin: 0;
		font-size: 13px;
	}

	dt {
		color: var(--ink-2);
	}

	dd {
		margin: 0;
		text-align: right;
		overflow-wrap: anywhere;
	}

	code {
		font-size: 12px;
	}
</style>
