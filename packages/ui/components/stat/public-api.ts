/*
 * Public API of @cadenway/ui/stat (Stat sheet of the Design System artifact).
 *
 * Explicit named exports only (.claude/rules/public-api.md).
 */

export { CwStat } from './stat.component';
export { CW_STAT_LABELS, CW_STAT_TREND_LABELS } from './stat.constants';
export { provideCwStatLabels } from './stat.providers';
export { CwStatGroup } from './stat-group/stat-group.component';
export { CwStatIconDef } from './stat-icon/stat-icon.directive';
export { CwStatSparkline } from './stat-sparkline/stat-sparkline.component';
export type {
  CwStatDeltaVariant,
  CwStatGoal,
  CwStatGroupLayout,
  CwStatLabels,
  CwStatSentiment,
  CwStatSize,
  CwStatSparklineType,
  CwStatTrend,
  CwStatTrendLabels,
  CwStatValueTone,
} from './stat.types';
