<script lang="ts">
	import { WelcomePage } from '#pages/welcome';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<WelcomePage today={data.today} dataDir={data.dataDir} {form} />
