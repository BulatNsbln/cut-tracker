import { getContext, setContext } from 'svelte';
import type { DayRecord } from './types';

export interface DayTargets {
	proteinG: number;
	fiberG: number;
	greenDayKcal: number;
}

interface Source {
	days: DayRecord[];
	targets: DayTargets;
}

/**
 * Which day the pointer is on and which day is pinned. Every day square on the page shares it,
 * so a click in the calendar switches the protein and fibre rows to that day.
 */
export class DaySelection {
	hovered = $state<{ date: string; anchor: HTMLElement } | null>(null);
	selected = $state<string | null>(null);
	readonly #source: () => Source;

	constructor(source: () => Source) {
		this.#source = source;
	}

	#byDate = $derived.by((): Record<string, DayRecord> =>
		Object.fromEntries(this.#source().days.map((d) => [d.date, d]))
	);

	get targets(): DayTargets {
		return this.#source().targets;
	}

	record(date: string): DayRecord | null {
		return this.#byDate[date] ?? null;
	}

	hover(date: string, anchor: HTMLElement): void {
		this.hovered = { date, anchor };
	}

	leave(date: string): void {
		if (this.hovered?.date === date) this.hovered = null;
	}

	toggle(date: string): void {
		this.selected = this.selected === date ? null : date;
	}

	clear(): void {
		this.selected = null;
	}
}

const KEY = Symbol('day-selection');

export function provideDaySelection(selection: DaySelection): DaySelection {
	return setContext(KEY, selection);
}

/** `null` outside a page that provides one: squares then stay plain pictures. */
export function useDaySelection(): DaySelection | null {
	return getContext<DaySelection | undefined>(KEY) ?? null;
}
