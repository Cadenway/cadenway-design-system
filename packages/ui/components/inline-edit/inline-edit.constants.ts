import type { CwInlineEditLabels } from './inline-edit.types';

/**
 * Constant CW_INLINE_EDIT_LABELS
 *
 * @description
 * The default English texts of `cw-inline-edit` (Inline Edit sheet of the Design System artifact);
 * the `labels` input overrides any of them.
 *
 * @type {CwInlineEditLabels}
 */
export const CW_INLINE_EDIT_LABELS: CwInlineEditLabels = {
  editHint: 'Click to edit',
  enterKey: 'Enter',
  escapeKey: 'Esc',
  controlKey: 'Ctrl',
  submit: 'to save',
  cancel: 'to cancel',
  submitMultiline: 'save',
  cancelMultiline: 'cancel',
  saving: 'Saving…',
  saved: 'Change saved',
  required: 'This field cannot be empty.',
  readonly: 'Read-only',
};
