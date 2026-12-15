<script lang="ts">
	import { enhance } from '$app/forms';
	import type { Targets } from '#entities/profile';
	import { useI18n } from '#shared/lib/i18n';
	import { Button } from '#shared/ui/button';
	import type { TargetErrors, TargetKey } from '../model/parse';
	import TargetRows from './TargetRows.svelte';

	interface Props {
		targets: Targets;
		recommended: Record<TargetKey, number>;
		result?: { errors?: TargetErrors; saved?: boolean } | null;
	}

	let { targets, recommended, result = null }: Props = $props();
	const i18n = useI18n();
	const t = $derived(i18n());
	let busy = $state(false);
</script>

<form
	method="post"
	action="?/saveTargets"
	use:enhance={() => {
		busy = true;
		return async ({ update }) => {
			busy = false;
			await update({ reset: false });
		};
	}}
>
	<TargetRows {targets} {recommended} errors={result?.errors} />
	{#if result?.errors}<p class="error">{t.m.errors.target}</p>{/if}
	<Button type="submit" variant="secondary" disabled={busy}>{t.m.settings.targets.save}</Button>
	{#if result?.saved}<p class="saved">{t.m.settings.targets.saved}</p>{/if}
</form>

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: 16px;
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
