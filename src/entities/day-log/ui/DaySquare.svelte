<script lang="ts">
	import { Square } from '#shared/ui/square';
	import { STATUS_COLOR } from '../lib/status';
	import type { DeficitStatus, NutrientStatus } from '../model/types';

	interface Props {
		status: DeficitStatus | NutrientStatus;
		future?: boolean;
		size?: number | string;
		title?: string;
		today?: boolean;
	}

	let { status, future = false, size = 12, title, today = false }: Props = $props();
</script>

<Square
	color={STATUS_COLOR[status]}
	kind={future ? 'future' : status === 'none' ? 'empty' : 'filled'}
	{size}
	{title}
	marked={today}
/>
