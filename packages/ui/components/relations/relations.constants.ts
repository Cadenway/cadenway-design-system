import type { CwRelationsLabels } from './relations.types';

/**
 * Constant CW_RELATIONS_LABELS
 *
 * @description
 * The default English texts of `cw-relations` and `cw-relation-picker` (Relations sheet and preview
 * of the Design System artifact, mockup `App.dc.html`); the `labels` input overrides any of them.
 * The relation types themselves are the consumer's (`types`).
 *
 * @type {CwRelationsLabels}
 */
export const CW_RELATIONS_LABELS: CwRelationsLabels = {
  title: 'Relations',
  add: 'Add',
  addRelation: 'Add relation',
  empty: 'No relations.',
  actions: (reference) => `Actions for relation ${reference}`,
  open: 'Open task',
  changeType: 'Change type',
  copyLink: 'Copy link',
  remove: 'Remove relation',
  removed: 'Relation removed',
  added: (type, reference) => `Relation added: ${type} ${reference}`,
  picker: 'Add relation',
  type: 'Type',
  search: 'Search tasks',
  searchPlaceholder: 'Name or ID',
  alreadyLinked: 'Already linked',
  noResult: 'No matching tasks',
};
