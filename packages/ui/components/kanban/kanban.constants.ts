import type { CwKanbanLabels } from './kanban.types';

/**
 * Constant CW_KANBAN_LABELS
 *
 * @description
 * The English default texts of the board, from the Kanban sheet and the mockup (`App.dc.html`, board view); every text is defined, the optional ones included. A `labels` input overrides any of them.
 *
 * @type {Required<CwKanbanLabels>}
 */
export const CW_KANBAN_LABELS: Required<CwKanbanLabels> = {
  add: 'Add task',
  addIn: 'Add task to {column}',
  collapse: 'Collapse column {column}',
  expand: 'Expand column {column}, {count}',
  column: 'Column {column}',
  cell: '{column}, {lane}',
  countOne: '{count} task',
  countOther: '{count} tasks',
  countLimit: '{count}, limit {limit}',
  overLimit: 'Limit of {limit} exceeded',
  emptyTitle: 'No tasks',
  emptyDescription: 'Drop a card here or create a task.',
  quickAdd: 'New task in {column}',
  quickAddField: 'Task name',
  quickAddKey: 'Enter',
  quickAddHint: 'to create',
  selected: 'selected',
  instructions:
    'Space to pick up the card, arrow keys to move it, Space to drop it, Esc to cancel.',
  grabbed: '{item} picked up. {position} Arrow keys to move, Space to drop, Esc to cancel.',
  position: 'Column {column}, position {position} of {total}.',
  positionInLane: 'Column {column}, lane {lane}, position {position} of {total}.',
  dropped: '{item} dropped in {column}, position {position} of {total}.',
  cancelled: 'Move canceled.',
  // Mockup App.dc.html: the board skeleton's `aria-label`.
  loading: 'Loading board',
};
