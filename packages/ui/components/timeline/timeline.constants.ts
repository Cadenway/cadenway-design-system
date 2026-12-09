/*
 * The default English copy of `cw-timeline`: accessible names, announcements and small marks,
 * after the Timeline sheet of the Design System artifact. Consumers replace any of it, the date
 * wording of `range` and `move` included, through `provideCwTimelineLabels`. Internal.
 */

import { moveText, rangeText } from './timeline.dates';
import type { CwTimelineLabels, CwTimelineScale } from './timeline.types';

/**
 * Constant SCALES
 *
 * @description
 * English names of the timeline scales, for the scale announcement.
 *
 * @type {Record<CwTimelineScale, string>}
 */
const SCALES: Record<CwTimelineScale, string> = { day: 'day', week: 'week', month: 'month' };

/**
 * Function days
 *
 * @description
 * Formats a day count with its English singular or plural unit.
 *
 * @param {number} count - Number of days.
 *
 * @returns {string} Day count with the appropriate unit.
 */
function days(count: number): string {
  return `${String(count)} ${count === 1 ? 'day' : 'days'}`;
}

/**
 * Constant CW_TIMELINE_LABELS
 *
 * @description
 * English ruler labels and accessible announcements from the Timeline sheet and the Gantt of the
 * mockup (`App.dc.html`); every text is defined, the optional ones included.
 *
 * @type {Required<CwTimelineLabels>}
 */
export const CW_TIMELINE_LABELS: Required<CwTimelineLabels> = {
  range: rangeText,
  move: moveText,
  nameHeader: 'Task',
  undatedLabel: 'No date',
  scheduleLabel: 'Schedule',
  /** Ruler, day scale: “Week 46”. */
  week: (week: number): string => `Week ${String(week)}`,
  /** Ruler, week scale: “W46”. */
  weekShort: (week: number): string => `W${String(week)}`,
  /** Mark right of a late bar: “1 d late”. */
  late: (count: number): string => `${String(count)} d late`,
  /** Accessible name part of a late bar: “1 day late”. */
  lateLong: (count: number): string => `${days(count)} late`,
  /** Accessible name part of a bar in conflict: “starts before CAD-479 ends”. */
  conflict: (predecessor: string): string => `starts before ${predecessor} ends`,
  /** Announcement of a new conflict. */
  conflictAnnounce: (successor: string, predecessor: string): string =>
    `Conflict: ${successor} starts before ${predecessor} ends`,
  /** Accessible name of a milestone: “Milestone Sprint 14 review, Nov 20”. */
  milestone: (label: string, date: string): string => `Milestone ${label}, ${date}`,
  /** Announcement after a move: “CAD-485: Nov 24 to Nov 26”. */
  moved: (name: string, range: string): string => `${name}: ${range}`,
  /** Announcement of a scale change: “Scale: week”. */
  scale: (scale: CwTimelineScale): string => `Scale: ${SCALES[scale]}`,
  /** Announcement of a zoom change within a scale: “Zoom: 150%”. */
  zoom: (percent: number): string => `Zoom: ${String(percent)}%`,
  /** Percentage of a bar: “60%”. */
  percent: (value: number): string => `${String(value)}%`,
  /** Header of the duration column, from the mockup's Gantt: “Duration”. */
  durationHeader: 'Duration',
  /** Duration column, from the mockup's Gantt: “3 d”. */
  duration: (days: number): string => `${String(days)} d`,
  /** Duration column of a milestone, from the mockup's Gantt: “Milestone”. */
  milestoneDuration: 'Milestone',
  /** Duration column of an undated task, from the mockup's Gantt: “—”. */
  undatedDuration: '—',
  /** Chip of an item outside the window, from the mockup's Gantt: “Show CAD-485 (Nov 24 to Nov 26)”. */
  reveal: (name: string, range: string): string => `Show ${name} (${range})`,
  /**
   * Announcement after `fit()`, written after the mockup's fit action: “View fitted to 7 dated
   * tasks”.
   */
  fitted: (count: number): string =>
    count === 1 ? 'View fitted to the dated task' : `View fitted to ${String(count)} dated tasks`,
  /** The mockup's Gantt skeleton `aria-label`. */
  loading: 'Loading Gantt chart',
  /** The mockup's empty Gantt. */
  empty: 'No tasks match the search or filters.',
};
