<script lang="ts">
	import { SettingsPage } from '#pages/settings';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<SettingsPage {...data} {form} />
