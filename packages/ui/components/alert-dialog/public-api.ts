/*
 * Public API of @cadenway/ui/alert-dialog (Alert Dialog sheet of the Design System artifact).
 *
 * Explicit named exports only (.claude/rules/public-api.md).
 */

export { CwAlertDialog } from './alert-dialog.component';
export { CwAlertDialogAction } from './alert-dialog-action/alert-dialog-action.directive';
export { CwAlertDialogCancel } from './alert-dialog-cancel/alert-dialog-cancel.directive';
export { CwAlertDialogDescription } from './alert-dialog-description/alert-dialog-description.directive';
export { CwAlertDialogMedia } from './alert-dialog-media/alert-dialog-media.component';
export { CwAlertDialogTitle } from './alert-dialog-title/alert-dialog-title.directive';
export { CwAlertDialogTrigger } from './alert-dialog-trigger/alert-dialog-trigger.directive';
export type {
  CwAlertDialogCancelReason,
  CwAlertDialogInitialFocus,
  CwAlertDialogSize,
  CwAlertDialogVariant,
} from './alert-dialog.types';

export { CW_ALERT_DIALOG_LABELS } from './alert-dialog.constants';
export { provideCwAlertDialogLabels } from './alert-dialog.providers';
export type { CwAlertDialogLabels } from './alert-dialog.types';
