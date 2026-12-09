import type { CwStatusKey } from './status-icon.types';

/**
 * Constant CW_STATUS_LABELS
 *
 * @description
 * The English word of each status, one per status of the mockup (`StatutTache.dc.html`). The icon
 * never stands alone: write this word next to it (or the consumer's own wording, such as a
 * translation given with `provideCwStatusLabels`).
 *
 * @type {Readonly<Record<CwStatusKey, string>>}
 */
export const CW_STATUS_LABELS: Readonly<Record<CwStatusKey, string>> = {
  triage: 'Triage',
  backlog: 'Backlog',
  todo: 'To do',
  progress: 'In progress',
  review: 'In review',
  testing: 'In testing',
  waiting: 'Waiting',
  blocked: 'Blocked',
  done: 'Done',
  cancelled: 'Canceled',
};
