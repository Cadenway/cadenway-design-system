/*
 * Public API of @cadenway/ui/timeline (Timeline sheet of the Design System artifact).
 *
 * Explicit named exports only (.claude/rules/public-api.md).
 */

export { CwTimelineBarDef } from './timeline-bar/timeline-bar.directive';
export { CwTimelineBarLabelDef } from './timeline-bar-label/timeline-bar-label.directive';
export { CwTimelineNameDef } from './timeline-name/timeline-name.directive';
export { CwTimelineToolbar } from './timeline-toolbar/timeline-toolbar.directive';
export { CwTimeline } from './timeline.component';
export type {
  CwDependency,
  CwMilestone,
  CwTimelineAssignee,
  CwTimelineBarContext,
  CwTimelineBarLabelContext,
  CwTimelineConflict,
  CwTimelineGroup,
  CwTimelineItem,
  CwTimelineItemChange,
  CwTimelineLabels,
  CwTimelineMilestoneDisplay,
  CwTimelineNameContext,
  CwTimelineRange,
  CwTimelineScale,
  CwTimelineSchedule,
} from './timeline.types';

export { CW_TIMELINE_LABELS } from './timeline.constants';
export { provideCwTimelineLabels } from './timeline.providers';
