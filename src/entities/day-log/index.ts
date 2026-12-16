export type {
	DayRecord,
	DeficitStatus,
	ExpenditureSource,
	FoodDay,
	HealthDay,
	NutrientStatus
} from './model/types';
export { buildDays } from './lib/build-days';
export { healthTotal, parseFoodDay, parseHealthDay } from './lib/parse';
export { deficitStatus, nutrientStatus, STATUS_COLOR } from './lib/status';
export { computeStreak, SPARE_EVERY_DAYS, type Streak } from './lib/streak';
export { default as DaySquare } from './ui/DaySquare.svelte';
export {
	DaySelection,
	provideDaySelection,
	useDaySelection,
	type DayFactsKind,
	type DayTargets
} from './model/selection.svelte';
export { default as DayDetails } from './ui/DayDetails.svelte';
export { default as DayTooltip } from './ui/DayTooltip.svelte';
