import type { CwStatusKey } from '@cadenway/ui/components/status-icon';

/**
 * Type CwTimelineScale
 *
 * @description
 * Unit of the time axis: one column per day, week or month.
 *
 * @type {'day' | 'week' | 'month'}
 */
export type CwTimelineScale = 'day' | 'week' | 'month';

/**
 * Interface CwTimelineRange
 *
 * @description
 * The period shown, both days included.
 */
export interface CwTimelineRange {
  // #region Properties
  /**
   * Property start
   * @readonly
   *
   * @description
   * First included day of the displayed period.
   *
   * @type {Date}
   */
  readonly start: Date;

  /**
   * Property end
   * @readonly
   *
   * @description
   * Last included day of the displayed period.
   *
   * @type {Date}
   */
  readonly end: Date;
  // #endregion
}

/**
 * Interface CwTimelineAssignee
 *
 * @description
 * The person shown next to an item in the name column.
 */
export interface CwTimelineAssignee {
  // #region Properties
  /**
   * Property name
   * @readonly
   *
   * @description
   * Name shown next to the item.
   *
   * @type {string}
   */
  readonly name: string;

  /**
   * Property src
   * @readonly
   *
   * @description
   * Optional avatar image URL.
   *
   * @type {string | null | undefined}
   */
  readonly src?: string | null;
  // #endregion
}

/**
 * Interface CwTimelineItem
 *
 * @description
 * One bar of the timeline, given by the consumer: the component knows nothing about what it plans.
 *
 * `start` and `end` are days, both included (time of day ignored). One of them alone gives a
 * one-day item, neither makes it undated (« Sans date », « Planifier »). `progress` (0 to 100)
 * draws the thin progress line and the percentage. `status` uses the display contract of
 * `cw-status-icon`: it draws the icon and tints the bar (En cours, Terminé, Bloqué), the other
 * statuses stay neutral. `group` is the `id` of a `CwTimelineGroup`. `late` overrides the late
 * rule (end before today with a progress under 100 %). `milestone` places a diamond on its end date
 * (with start as a fallback). `depth` nests a row under the previous ones (a subtask), indenting
 * its name cell and raising its `aria-level`.
 */
export interface CwTimelineItem {
  // #region Properties
  /**
   * Property id
   * @readonly
   *
   * @description
   * Stable identifier of the timeline item.
   *
   * @type {string}
   */
  readonly id: string;

  /**
   * Property name
   * @readonly
   *
   * @description
   * Label displayed on the item bar.
   *
   * @type {string}
   */
  readonly name: string;

  /**
   * Property start
   * @readonly
   *
   * @description
   * Optional first day of the item.
   *
   * @type {Date | null | undefined}
   */
  readonly start?: Date | null;

  /**
   * Property end
   * @readonly
   *
   * @description
   * Optional last day of the item.
   *
   * @type {Date | null | undefined}
   */
  readonly end?: Date | null;

  /**
   * Property progress
   * @readonly
   *
   * @description
   * Optional completion percentage from zero to one hundred.
   *
   * @type {number | undefined}
   */
  readonly progress?: number;

  /**
   * Property status
   * @readonly
   *
   * @description
   * Optional status controlling the icon and bar tone.
   *
   * @type {CwStatusKey | undefined}
   */
  readonly status?: CwStatusKey;

  /**
   * Property previousStatus
   * @readonly
   *
   * @description
   * Status to animate from when a change moves this item to a new group and remounts its icons.
   *
   * @type {CwStatusKey | undefined}
   */
  readonly previousStatus?: CwStatusKey;

  /**
   * Property group
   * @readonly
   *
   * @description
   * Optional identifier of the containing group.
   *
   * @type {string | null | undefined}
   */
  readonly group?: string | null;

  /**
   * Property assignee
   * @readonly
   *
   * @description
   * Optional person displayed alongside the item.
   *
   * @type {CwTimelineAssignee | null | undefined}
   */
  readonly assignee?: CwTimelineAssignee | null;

  /**
   * Property late
   * @readonly
   *
   * @description
   * Optional override for the calculated lateness.
   *
   * @type {boolean | undefined}
   */
  readonly late?: boolean;

  /**
   * Property milestone
   * @readonly
   *
   * @description
   * Draws a milestone as a diamond on a single date. Moving it updates that date without resize
   * handles. The duration column shows the label `milestoneDuration` (« Jalon »).
   *
   * @type {boolean | undefined}
   */
  readonly milestone?: boolean;

  /**
   * Property depth
   * @readonly
   *
   * @description
   * Optional nesting depth of the row below its level, 0 by default: 1 for a subtask, 2 for its
   * subtask. Each step indents the name cell by 20 px and adds one to the row's `aria-level`. The
   * order of `items` places the row; the consumer folds subtasks by leaving them out.
   *
   * @type {number | undefined}
   */
  readonly depth?: number;
  // #endregion
}

/**
 * Interface CwTimelineGroup
 *
 * @description
 * A group row with a label, an optional status icon, and an optional period and progress for the
 * group bar. Without a period the bar spans the dated items of the group; without a progress it
 * averages theirs.
 */
export interface CwTimelineGroup {
  // #region Properties
  /**
   * Property id
   * @readonly
   *
   * @description
   * Stable identifier of the group.
   *
   * @type {string}
   */
  readonly id: string;

  /**
   * Property label
   * @readonly
   *
   * @description
   * Label displayed in the group row.
   *
   * @type {string}
   */
  readonly label: string;

  /**
   * Property status
   * @readonly
   *
   * @description
   * Draws the matching decorative icon next to a label that names a status.
   *
   * @type {CwStatusKey | undefined}
   */
  readonly status?: CwStatusKey;

  /**
   * Property start
   * @readonly
   *
   * @description
   * Optional first day of the group bar.
   *
   * @type {Date | null | undefined}
   */
  readonly start?: Date | null;

  /**
   * Property end
   * @readonly
   *
   * @description
   * Optional last day of the group bar.
   *
   * @type {Date | null | undefined}
   */
  readonly end?: Date | null;

  /**
   * Property progress
   * @readonly
   *
   * @description
   * Optional completion percentage for the group bar.
   *
   * @type {number | undefined}
   */
  readonly progress?: number;
  // #endregion
}

/**
 * Interface CwDependency
 *
 * @description
 * A finish-to-start link: `to` should start after `from` ends. Item ids.
 */
export interface CwDependency {
  // #region Properties
  /**
   * Property from
   * @readonly
   *
   * @description
   * Identifier of the predecessor item.
   *
   * @type {string}
   */
  readonly from: string;

  /**
   * Property to
   * @readonly
   *
   * @description
   * Identifier of the successor item.
   *
   * @type {string}
   */
  readonly to: string;

  /**
   * Property checkOverlap
   * @readonly
   *
   * @description
   * Enables overlap warnings for this link by default. Setting it to false retains the connector
   * and suppresses warnings.
   *
   * @type {boolean | undefined}
   */
  readonly checkOverlap?: boolean;
  // #endregion
}

/**
 * Interface CwMilestone
 *
 * @description
 * A milestone: a diamond on its day, with its own row in its group. With a `status`, the diamond
 * is the `cw-status-icon` milestone of that status.
 */
export interface CwMilestone {
  // #region Properties
  /**
   * Property id
   * @readonly
   *
   * @description
   * Stable identifier of the milestone.
   *
   * @type {string}
   */
  readonly id: string;

  /**
   * Property label
   * @readonly
   *
   * @description
   * Label displayed beside the milestone.
   *
   * @type {string}
   */
  readonly label: string;

  /**
   * Property date
   * @readonly
   *
   * @description
   * Day on which the milestone appears.
   *
   * @type {Date}
   */
  readonly date: Date;

  /**
   * Property group
   * @readonly
   *
   * @description
   * Optional identifier of the containing group.
   *
   * @type {string | null | undefined}
   */
  readonly group?: string | null;

  /**
   * Property status
   * @readonly
   *
   * @description
   * Optional status used for the milestone icon.
   *
   * @type {CwStatusKey | undefined}
   */
  readonly status?: CwStatusKey;
  // #endregion
}

/**
 * Interface CwTimelineItemChange
 *
 * @description
 * Emitted at the end of a move or a resize, by the pointer or the keyboard.
 */
export interface CwTimelineItemChange {
  // #region Properties
  /**
   * Property item
   * @readonly
   *
   * @description
   * Item moved or resized.
   *
   * @type {CwTimelineItem}
   */
  readonly item: CwTimelineItem;

  /**
   * Property start
   * @readonly
   *
   * @description
   * First day after the change.
   *
   * @type {Date}
   */
  readonly start: Date;

  /**
   * Property end
   * @readonly
   *
   * @description
   * Last day after the change.
   *
   * @type {Date}
   */
  readonly end: Date;

  /**
   * Property previous
   * @readonly
   *
   * @description
   * Date range before the change.
   *
   * @type {CwTimelineRange}
   */
  readonly previous: CwTimelineRange;
  // #endregion
}

/**
 * Interface CwTimelineSchedule
 *
 * @description
 * Emitted when « Planifier » gives dates to an undated item.
 */
export interface CwTimelineSchedule {
  // #region Properties
  /**
   * Property item
   * @readonly
   *
   * @description
   * Previously undated item.
   *
   * @type {CwTimelineItem}
   */
  readonly item: CwTimelineItem;

  /**
   * Property start
   * @readonly
   *
   * @description
   * First scheduled day.
   *
   * @type {Date}
   */
  readonly start: Date;

  /**
   * Property end
   * @readonly
   *
   * @description
   * Last scheduled day.
   *
   * @type {Date}
   */
  readonly end: Date;
  // #endregion
}

/**
 * Interface CwTimelineConflict
 *
 * @description
 * Emitted when a change makes a successor start before its predecessor ends.
 */
export interface CwTimelineConflict {
  // #region Properties
  /**
   * Property dependency
   * @readonly
   *
   * @description
   * Dependency whose dates now overlap.
   *
   * @type {CwDependency}
   */
  readonly dependency: CwDependency;

  /**
   * Property overlapDays
   * @readonly
   *
   * @description
   * Number of days of overlap.
   *
   * @type {number}
   */
  readonly overlapDays: number;
  // #endregion
}

/**
 * Interface CwTimelineBarContext
 *
 * @description
 * Context of a custom bar template, including templates beside milestone markers.
 */
export interface CwTimelineBarContext {
  // #region Properties
  /**
   * Property $implicit
   * @readonly
   *
   * @description
   * Item represented by the custom bar.
   *
   * @type {CwTimelineItem}
   */
  readonly $implicit: CwTimelineItem;

  /**
   * Property width
   * @readonly
   *
   * @description
   * Drawn bar or milestone marker width in pixels.
   *
   * @type {number}
   */
  readonly width: number;
  // #endregion
}

/**
 * Type CwTimelineMilestoneDisplay
 *
 * @description
 * How milestones are drawn: `rows`, one row per milestone in its group (the default), or `lines`,
 * a dashed line across the whole grid at its date with a marker in the ruler (mockup
 * `App.dc.html`, Gantt).
 *
 * @type {'rows' | 'lines'}
 */
export type CwTimelineMilestoneDisplay = 'rows' | 'lines';

/**
 * Interface CwTimelineNameContext
 *
 * @description
 * Context of the `ng-template[cwTimelineName]` that draws the content of an item's name cell.
 */
export interface CwTimelineNameContext {
  // #region Properties
  /**
   * Property $implicit
   *
   * @description
   * The item of the row.
   *
   * @type {CwTimelineItem}
   * @readonly
   */
  readonly $implicit: CwTimelineItem;

  /**
   * Property dates
   *
   * @description
   * The item's dates as drawn (a drag preview included), or null when it is undated.
   *
   * @type {CwTimelineRange | null}
   * @readonly
   */
  readonly dates: CwTimelineRange | null;

  /**
   * Property level
   *
   * @description
   * Nesting level of the row: 1 at the top, 2 inside a group.
   *
   * @type {1 | 2}
   * @readonly
   */
  readonly level: 1 | 2;

  /**
   * Property depth
   *
   * @description
   * Nesting depth of the row below its level (`CwTimelineItem.depth`, 0 by default).
   *
   * @type {number | undefined}
   * @readonly
   */
  readonly depth?: number;
  // #endregion
}

/**
 * Interface CwTimelineBarLabelContext
 *
 * @description
 * Context of the `ng-template[cwTimelineBarLabel]` drawn beside a bar: the item and its dates as
 * drawn (a drag preview included).
 */
export interface CwTimelineBarLabelContext {
  // #region Properties
  /**
   * Property $implicit
   *
   * @description
   * The item of the bar.
   *
   * @type {CwTimelineItem}
   * @readonly
   */
  readonly $implicit: CwTimelineItem;

  /**
   * Property dates
   *
   * @description
   * The item's dates as drawn.
   *
   * @type {CwTimelineRange}
   * @readonly
   */
  readonly dates: CwTimelineRange;
  // #endregion
}

/**
 * Interface CwTimelineLabels
 *
 * @description
 * Texts used by the timeline, including accessible announcements.
 */
export interface CwTimelineLabels {
  // #region Properties
  /**
   * Property range
   *
   * @description
   * Formats an inclusive date range for accessible names and announcements. `locale` is the
   * locale given by `provideCwLocale` (`fr-FR` by default), for the dates of the sentence.
   *
   * @type {(start: Date, end: Date, locale: string) => string}
   * @readonly
   */
  readonly range: (start: Date, end: Date, locale: string) => string;

  /**
   * Property move
   *
   * @description
   * Formats the date range and day count shown while moving a bar. `locale` is the locale given
   * by `provideCwLocale` (`fr-FR` by default), for the dates of the text.
   *
   * @type {(start: Date, end: Date, locale: string) => string}
   * @readonly
   */
  readonly move: (start: Date, end: Date, locale: string) => string;

  /**
   * Property nameHeader
   *
   * @description
   * Name column header.
   *
   * @type {string}
   * @readonly
   */
  readonly nameHeader: string;

  /**
   * Property undatedLabel
   *
   * @description
   * Label for an undated item.
   *
   * @type {string}
   * @readonly
   */
  readonly undatedLabel: string;

  /**
   * Property scheduleLabel
   *
   * @description
   * Scheduling button label.
   *
   * @type {string}
   * @readonly
   */
  readonly scheduleLabel: string;

  /**
   * Property week
   *
   * @description
   * Text for week in the timeline.
   *
   * @type {(week: number) => string}
   * @readonly
   */
  readonly week: (week: number) => string;

  /**
   * Property weekShort
   *
   * @description
   * Text for weekShort in the timeline.
   *
   * @type {(week: number) => string}
   * @readonly
   */
  readonly weekShort: (week: number) => string;

  /**
   * Property late
   *
   * @description
   * Text for late in the timeline.
   *
   * @type {(count: number) => string}
   * @readonly
   */
  readonly late: (count: number) => string;

  /**
   * Property lateLong
   *
   * @description
   * Text for lateLong in the timeline.
   *
   * @type {(count: number) => string}
   * @readonly
   */
  readonly lateLong: (count: number) => string;

  /**
   * Property conflict
   *
   * @description
   * Text for conflict in the timeline.
   *
   * @type {(predecessor: string) => string}
   * @readonly
   */
  readonly conflict: (predecessor: string) => string;

  /**
   * Property conflictAnnounce
   *
   * @description
   * Text for conflictAnnounce in the timeline.
   *
   * @type {(successor: string, predecessor: string) => string}
   * @readonly
   */
  readonly conflictAnnounce: (successor: string, predecessor: string) => string;

  /**
   * Property milestone
   *
   * @description
   * Text for milestone in the timeline.
   *
   * @type {(label: string, date: string) => string}
   * @readonly
   */
  readonly milestone: (label: string, date: string) => string;

  /**
   * Property moved
   *
   * @description
   * Text for moved in the timeline.
   *
   * @type {(name: string, range: string) => string}
   * @readonly
   */
  readonly moved: (name: string, range: string) => string;

  /**
   * Property scale
   *
   * @description
   * Text for scale in the timeline.
   *
   * @type {(scale: CwTimelineScale) => string}
   * @readonly
   */
  readonly scale: (scale: CwTimelineScale) => string;

  /**
   * Property zoom
   *
   * @description
   * Text for zoom in the timeline.
   *
   * @type {(percent: number) => string}
   * @readonly
   */
  readonly zoom: (percent: number) => string;

  /**
   * Property percent
   *
   * @description
   * Text for percent in the timeline.
   *
   * @type {(value: number) => string}
   * @readonly
   */
  readonly percent: (value: number) => string;

  /**
   * Property durationHeader
   *
   * @description
   * Header of the duration column (`showDuration`). Optional, like every text added after 0.8.0,
   * so that existing label objects stay valid; the timeline falls back to the default.
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly durationHeader?: string;

  /**
   * Property duration
   *
   * @description
   * Duration of a dated item in calendar days, start and end included (`showDuration`).
   *
   * @type {((days: number) => string) | undefined}
   * @readonly
   */
  readonly duration?: (days: number) => string;

  /**
   * Property milestoneDuration
   *
   * @description
   * Duration column of a milestone item (`CwTimelineItem.milestone`, `showDuration`).
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly milestoneDuration?: string;

  /**
   * Property undatedDuration
   *
   * @description
   * Duration column of an undated item (`showDuration`).
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly undatedDuration?: string;

  /**
   * Property reveal
   *
   * @description
   * Accessible name of the chip of an item outside the window (`showOffWindow`): the item's name
   * and its range (`range`).
   *
   * @type {((name: string, range: string) => string) | undefined}
   * @readonly
   */
  readonly reveal?: (name: string, range: string) => string;

  /**
   * Property fitted
   *
   * @description
   * Announced after `fit()`, with the number of dated items the window now covers.
   *
   * @type {((count: number) => string) | undefined}
   * @readonly
   */
  readonly fitted?: (count: number) => string;

  /**
   * Property loading
   *
   * @description
   * Accessible name of the loading skeleton (`loading`).
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly loading?: string;

  /**
   * Property empty
   *
   * @description
   * Text drawn when there is no row to show (no item, no milestone row).
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly empty?: string;
  // #endregion
}
