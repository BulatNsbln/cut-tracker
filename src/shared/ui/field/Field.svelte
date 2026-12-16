<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLInputAttributes, 'value'> {
		label: string;
		unit?: string;
		error?: string | null;
		value?: string | number | null;
	}

	let { label, unit, error = null, value = $bindable(), ...rest }: Props = $props();
	const id = $props.id();
</script>

<div class="field" class:invalid={!!error}>
	<label for={id}>{label}</label>
	<div class="box">
		<input {id} bind:value aria-invalid={!!error} {...rest} />
		{#if unit}<span class="unit">{unit}</span>{/if}
	</div>
	{#if error}<p class="error">{error}</p>{/if}
</div>

<style>
	.field {
		display: flex;
		flex-direction: column;
		gap: 6px;
		min-width: 0;
	}

	label {
		font-size: 13px;
		color: var(--ink-2);
	}

	.box {
		display: flex;
		align-items: center;
		background: var(--field);
		border: 1px solid var(--border);
		border-radius: 12px;
		padding: 0 14px;
	}

	.box:focus-within {
		border-color: var(--good);
	}

	.invalid .box {
		border-color: var(--over);
	}

	input {
		flex: 1;
		min-width: 0;
		font: inherit;
		font-size: 17px;
		font-weight: 600;
		color: var(--ink);
		background: transparent;
		border: 0;
		outline: 0;
		padding: 12px 0;
		color-scheme: dark;
	}

	.unit {
		font-size: 13px;
		color: var(--ink-3);
		margin-left: 8px;
	}

	.error {
		font-size: 12px;
		color: var(--over);
	}
</style>
