/*
 * Public API of @cadenway/ui/components/number-field (no sheet in the Design System artifact; first
 * consumer: the seat dialog of the webapp's billing settings).
 *
 * Explicit named exports only (.claude/rules/public-api.md).
 */

export { CwNumberField } from './number-field.component';
export type { CwNumberFieldSize } from './number-field.types';

export { CW_NUMBER_FIELD_LABELS } from './number-field.constants';
export { provideCwNumberFieldLabels } from './number-field.providers';
export type { CwNumberFieldLabels } from './number-field.types';
