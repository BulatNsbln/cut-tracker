<script lang="ts" generics="T extends string">
	interface Option {
		value: T;
		label: string;
	}

	interface Props {
		name: string;
		options: Option[];
		value: T;
		label?: string;
	}

	let { name, options, value = $bindable(), label }: Props = $props();
</script>

<fieldset class="segmented">
	{#if label}<legend class="visually-hidden">{label}</legend>{/if}
	{#each options as option (option.value)}
		<label class:selected={value === option.value}>
			<input type="radio" {name} value={option.value} bind:group={value} />
			{option.label}
		</label>
	{/each}
</fieldset>

<style>
	.segmented {
		display: flex;
		gap: 4px;
		margin: 0;
		padding: 4px;
		border: 0;
		border-radius: 12px;
		background: var(--field);
	}

	label {
		flex: 1;
		text-align: center;
		padding: 8px 10px;
		border-radius: 9px;
		font-size: 14px;
		font-weight: 600;
		color: var(--ink-2);
		cursor: pointer;
	}

	label.selected {
		background: #2c313b;
		color: var(--ink);
	}

	label:has(input:focus-visible) {
		outline: 2px solid var(--good);
	}

	input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
</style>
