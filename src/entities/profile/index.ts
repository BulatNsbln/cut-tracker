export type {
	Goal,
	GoalMode,
	ResolvedTargets,
	Settings,
	TargetMode,
	TargetSetting,
	Targets
} from './model/types';
export {
	currentGoal,
	dateForPace,
	deficitForPace,
	firstGoal,
	greenZoneBounds,
	paceForDate,
	paceZone,
	planSegments,
	planWeightAt,
	type PaceZone,
	type PlanSegment
} from './lib/goal';
export {
	recommendedFiber,
	recommendedProtein,
	resolveTargets,
	RECOMMENDED_GREEN_DAY_KCAL
} from './lib/targets';
export { DEFAULT_TARGETS, parseSettings, SettingsError } from './lib/parse';
