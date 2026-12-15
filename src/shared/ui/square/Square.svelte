<script lang="ts">
	/** A day cell: filled with a colour, outlined when empty, dimmed when in the future. */
	interface Props {
		color?: string | null;
		kind?: 'filled' | 'empty' | 'future';
		size?: number | string;
		title?: string;
		/** Today: a thin ring. */
		marked?: boolean;
		/** Picked by the user: a bold ring. */
		selected?: boolean;
	}

	let {
		color = null,
		kind = 'filled',
		size = 12,
		title,
		marked = false,
		selected = false
	}: Props = $props();
	const px = $derived(typeof size === 'number' ? `${size}px` : size);
</script>

<span
	class="square {kind}"
	class:marked
	class:selected
	style:--size={px}
	style:--fill={color ?? 'transparent'}
	{title}
	role={title ? 'img' : undefined}
	aria-label={title}
></span>

<style>
	.square {
		display: inline-block;
		width: var(--size);
		height: var(--size);
		border-radius: 3px;
		flex: none;
	}

	.filled {
		background: var(--fill);
	}

	.empty {
		box-shadow: inset 0 0 0 1.2px var(--ink-3);
	}

	.future {
		background: var(--line);
		opacity: 0.45;
	}

	.marked {
		box-shadow: inset 0 0 0 1.5px var(--ink);
	}

	.selected {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}
</style>
