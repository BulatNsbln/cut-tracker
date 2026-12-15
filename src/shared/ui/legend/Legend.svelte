<script lang="ts">
	import { Square } from '../square';

	interface Item {
		label: string;
		color?: string;
		empty?: boolean;
	}

	let { items }: { items: Item[] } = $props();
</script>

<ul class="legend">
	{#each items as item (item.label)}
		<li>
			<Square color={item.color} kind={item.empty ? 'empty' : 'filled'} />
			{item.label}
		</li>
	{/each}
</ul>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 14px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 12px;
	}

	li {
		display: flex;
		align-items: center;
		gap: 5px;
	}
</style>
