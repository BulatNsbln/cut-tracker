<script lang="ts">
	interface Props {
		checked: boolean;
		name?: string;
		label: string;
	}

	let { checked = $bindable(), name, label }: Props = $props();
</script>

<label class="toggle">
	<input type="checkbox" role="switch" {name} bind:checked />
	<span class="track" aria-hidden="true"></span>
	<span class="visually-hidden">{label}</span>
</label>

<style>
	.toggle {
		position: relative;
		display: inline-flex;
		cursor: pointer;
	}

	input {
		position: absolute;
		opacity: 0;
	}

	.track {
		width: 44px;
		height: 26px;
		border-radius: 13px;
		background: var(--track);
		position: relative;
		transition: background 0.15s;
	}

	.track::after {
		content: '';
		position: absolute;
		top: 3px;
		left: 3px;
		width: 20px;
		height: 20px;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 1px 3px var(--shadow);
		transition: transform 0.15s;
	}

	input:checked + .track {
		background: var(--good);
	}

	input:checked + .track::after {
		transform: translateX(18px);
	}

	input:focus-visible + .track {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}
</style>
