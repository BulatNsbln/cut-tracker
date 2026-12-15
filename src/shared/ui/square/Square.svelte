<script lang="ts">
	/** A day cell: filled with a colour, outlined when empty, dimmed when in the future. */
	interface Props {
		color?: string | null;
		kind?: 'filled' | 'empty' | 'future';
		size?: number | string;
		title?: string;
		marked?: boolean;
	}

	let { color = null, kind = 'filled', size = 12, title, marked = false }: Props = $props();
	const px = $derived(typeof size === 'number' ? `${size}px` : size);
</script>

<span
	class="square {kind}"
	class:marked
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
		background: var(--future);
	}

	.marked {
		outline: 1.5px solid var(--ink);
		outline-offset: 1.5px;
	}
</style>
