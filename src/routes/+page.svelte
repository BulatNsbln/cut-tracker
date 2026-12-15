<script lang="ts">
	import { DashboardPage } from '#pages/dashboard';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<DashboardPage dashboard={data.dashboard} dataDir={data.dataDir} weighInResult={form?.weighIn} />
