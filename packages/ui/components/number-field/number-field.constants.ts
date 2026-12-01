import type { CwNumberFieldLabels } from './number-field.types';

/**
 * Constant CW_NUMBER_FIELD_LABELS
 *
 * @description
 * English default texts of the step buttons. The brick has no sheet in the Design System artifact
 * and its first consumer (the webapp's seat dialog) writes English source copy, translated through
 * `provideCwNumberFieldLabels`.
 *
 * @type {CwNumberFieldLabels}
 */
export const CW_NUMBER_FIELD_LABELS: CwNumberFieldLabels = {
  decrement: 'Decrease',
  increment: 'Increase',
};
