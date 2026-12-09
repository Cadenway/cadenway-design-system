import type { CwCodeBlockLabels } from './code-block.types';

/**
 * Constant CW_CODE_BLOCK_LABELS
 *
 * @description
 * English default texts of the CodeBlock sheet of the Design System artifact, replaced with
 * `provideCwCodeBlockLabels`.
 *
 * @type {CwCodeBlockLabels}
 */
export const CW_CODE_BLOCK_LABELS: CwCodeBlockLabels = {
  code: 'Code',
  lines: (count) => `${String(count)} ${count === 1 ? 'line' : 'lines'}`,
  copyLabel: 'Copy code',
  copiedLabel: 'Copied',
  addedLabel: 'added',
  removedLabel: 'removed',
};
