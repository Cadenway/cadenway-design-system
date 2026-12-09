import type { CwCalendarViewLabels, CwCalendarViewProvidedLabels } from './calendar-view.types';

/**
 * Constant CW_CALENDAR_VIEW_LABELS
 *
 * @description
 * The English default texts of the calendar view (Calendar View sheet and mockup `App.dc.html`, calendar view); every text is defined, the optional ones included. A `labels` input overrides any of them.
 *
 * @type {Required<CwCalendarViewLabels>}
 */
export const CW_CALENDAR_VIEW_LABELS: Required<CwCalendarViewLabels> = {
  today: 'Today',
  // Mockup App.dc.html: the group of « Today » and the arrows in the calendar header.
  navigation: 'Calendar navigation',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  previousWeek: 'Previous week',
  nextWeek: 'Next week',
  views: 'View',
  month: 'Month',
  week: 'Week',
  unscheduled: 'Unscheduled',
  allDay: 'All day',
  hour: 'Hour',
  moreOne: '+{count} more',
  moreOther: '+{count} more',
  countOne: '{count} task',
  countOther: '{count} tasks',
  createOn: 'Create a task on {date}',
  addOn: 'Add a task on {date}',
  close: 'Close',
  weekGrid: 'Week of {from} to {to}',
  range: '{item}, {from} to {to}',
  grabbed: '{item} grabbed. Arrow keys to choose the day, Space to drop, Esc to cancel.',
  moved: '{item} moved to {date}',
  cancelled: 'Move canceled.',
  // Mockup App.dc.html: the calendar skeleton's `aria-label`.
  loading: 'Loading calendar',
  // Mockup App.dc.html: the toast after a drop on a day, with the item and its new due date.
  scheduled: '{item} rescheduled. Due date: {date}.',
};

/**
 * Constant PROVIDED_LABELS
 *
 * @description
 * Complete English defaults used by the labels provider and token.
 *
 * @type {Required<CwCalendarViewProvidedLabels>}
 */
const PROVIDED_LABELS: Required<CwCalendarViewProvidedLabels> = {
  ...CW_CALENDAR_VIEW_LABELS,
  ariaLabel: 'Calendar',
};

/**
 * Function getProvidedLabels
 *
 * @description
 * Returns the complete English defaults for the provider and token.
 *
 * @returns {Required<CwCalendarViewProvidedLabels>} Complete default texts.
 */
export function getProvidedLabels(): Required<CwCalendarViewProvidedLabels> {
  return PROVIDED_LABELS;
}
