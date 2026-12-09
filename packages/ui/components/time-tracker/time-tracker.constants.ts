import type {
  CwTimeEntryFormLabels,
  CwTimeEntryListLabels,
  CwTimeTrackerLabels,
} from './time-tracker.types';

/**
 * Constant CW_TIME_TRACKER_LABELS
 *
 * @description
 * Default English texts of `cw-time-tracker` (Time Tracker sheet and preview of the Design System artifact).
 *
 * @type {CwTimeTrackerLabels}
 */
export const CW_TIME_TRACKER_LABELS: CwTimeTrackerLabels = {
  start: 'Start timer',
  stop: 'Stop timer and save',
  resume: 'Resume timer',
  pause: 'Pause',
  stopShort: 'Stop',
  elapsed: 'Elapsed time',
  since: (time) => `since ${time}`,
  paused: 'Paused',
  total: 'Total',
  started: 'Timer started',
  saved: (duration) => `${duration} saved`,
  compactStart: (total) => `Start timer, ${total} tracked`,
  compactStop: (clock) => `Stop timer, ${clock}`,
  compactResume: (clock) => `Resume timer, paused at ${clock}`,
  tracked: 'Time tracked',
  estimate: 'Estimate',
  meterValue: (total, estimate) => `${total} / ${estimate}`,
  remaining: (duration) => `${duration} left`,
  over: (duration) => `${duration} over`,
  billable: 'Billable',
  of: 'of',
  addTime: 'Add time',
};

/**
 * Constant CW_TIME_ENTRY_FORM_LABELS
 *
 * @description
 * Default English texts of `cw-time-entry-form` (sheet, preview and mockup `App.dc.html`).
 *
 * @type {CwTimeEntryFormLabels}
 */
export const CW_TIME_ENTRY_FORM_LABELS: CwTimeEntryFormLabels = {
  title: 'Add time',
  duration: 'Duration',
  durationPlaceholder: '1 h 30, 45 min…',
  interpreted: (duration) => `= ${duration}`,
  hint: 'Any duration, or a shortcut.',
  invalid: 'Unrecognized format: try “1 h 30” or “90 min”.',
  quick: (duration) => `+ ${duration}`,
  date: 'Date',
  note: 'Note',
  notePlaceholder: 'Note (optional)',
  billable: 'Billable',
  cancel: 'Cancel',
  submit: 'Add',
};

/**
 * Constant CW_TIME_ENTRY_LIST_LABELS
 *
 * @description
 * Default English texts of `cw-time-entry-list` (sheet, preview and mockup `App.dc.html`).
 *
 * @type {CwTimeEntryListLabels}
 */
export const CW_TIME_ENTRY_LIST_LABELS: CwTimeEntryListLabels = {
  list: 'Time entries',
  person: 'Person',
  date: 'Date',
  note: 'Note',
  billable: 'Billable',
  duration: 'Duration',
  running: 'Running',
  noNote: 'No note',
  empty: 'No time logged',
  today: 'Today',
  yesterday: 'Yesterday',
  total: 'Total',
  edit: (person, date, duration) => `Edit entry by ${person}, ${date}, ${duration}`,
  actions: (person) => `Actions for entry by ${person}`,
  editAction: 'Edit',
  duplicate: 'Duplicate',
  remove: 'Delete',
};

/**
 * Constant CW_TIME_QUICK_DURATIONS
 *
 * @description
 * Shortcuts of the entry form, in milliseconds (mockup `App.dc.html`: 15 min, 30 min, 1 h, 2 h).
 *
 * @type {readonly number[]}
 */
export const CW_TIME_QUICK_DURATIONS: readonly number[] = [15, 30, 60, 120].map(
  (minutes) => minutes * 60_000,
);
