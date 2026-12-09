import type { CwChecklistLabels, CwChecklistProvidedLabels } from './checklist.types';

/**
 * Constant CW_CHECKLIST_LABELS
 *
 * @description
 * The default English texts of `cw-checklist` and its items (Checklist sheet and preview of the
 * Design System artifact, mockup `App.dc.html`); `provideCwChecklistLabels` or the `labels` input
 * overrides any of them.
 *
 * @type {CwChecklistLabels}
 */
export const CW_CHECKLIST_LABELS: CwChecklistLabels = {
  hideCompleted: 'Hide completed items',
  showCompleted: (count) =>
    count === 1 ? 'Show the completed item' : `Show ${String(count)} completed items`,
  progress: (title) => `Progress of “${title}”`,
  progressValue: (done, total) => `${String(done)} of ${String(total)}`,
  move: (label) => `Move “${label}”`,
  moveHelp: 'Space grab · ↑ ↓ move · → nest · ← outdent',
  grabbed: (position, total) => `grabbed, position ${String(position)} of ${String(total)}`,
  nested: (parent) => `nested under ${parent}`,
  unnested: 'moved to the top level',
  dropped: 'dropped',
  cancelled: 'move canceled',
  actions: (label) => `Actions for “${label}”`,
  edit: 'Edit',
  addChild: 'Add a sub-item',
  convert: 'Convert to task',
  remove: 'Delete',
  editField: 'Edit item',
  newItem: 'New checklist item',
  enterKey: 'Enter',
  escapeKey: 'Esc',
  tabKey: 'Tab',
  submit: 'save',
  cancel: 'cancel',
  nest: 'nest',
  due: (date) => `Due: ${date}`,
};

/**
 * Constant PROVIDED_LABELS
 *
 * @description
 * Complete English defaults used by the labels provider and token.
 *
 * @type {CwChecklistProvidedLabels}
 */
const PROVIDED_LABELS: CwChecklistProvidedLabels = {
  ...CW_CHECKLIST_LABELS,
  addLabel: 'Add an item',
  addPlaceholder: 'Checklist item (Enter to add, Esc to finish)',
};

/**
 * Function getProvidedLabels
 *
 * @description
 * Returns the complete English defaults for the provider and token.
 *
 * @returns {CwChecklistProvidedLabels} Complete default texts.
 */
export function getProvidedLabels(): CwChecklistProvidedLabels {
  return PROVIDED_LABELS;
}
