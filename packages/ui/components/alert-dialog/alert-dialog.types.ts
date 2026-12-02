/**
 * Type CwAlertDialogVariant
 *
 * @description
 * Style of the action and the media: `destructive` for a deletion, `default` for a heavy but reversible action.
 *
 * @type {'default' | 'destructive'}
 */
export type CwAlertDialogVariant = 'default' | 'destructive';

/**
 * Type CwAlertDialogSize
 *
 * @description
 * `sm`: 320 px, centered, with a media; `default`: 448 px, aligned to the start.
 *
 * @type {'sm' | 'default'}
 */
export type CwAlertDialogSize = 'sm' | 'default';

/**
 * Type CwAlertDialogCancelReason
 *
 * @description
 * How the confirmation was cancelled: the « Annuler » button or Escape.
 *
 * @type {'button' | 'escape'}
 */
export type CwAlertDialogCancelReason = 'button' | 'escape';

/**
 * Type CwAlertDialogInitialFocus
 *
 * @description
 * Where the focus starts when the dialog opens: `auto` puts it on the confirmation field when
 * `confirmText` is set and on « Annuler » otherwise; `cancel` always on « Annuler » (mockup
 * `Organisation.dc.html`, organization deletion); `field` on the confirmation field, or on
 * « Annuler » without `confirmText`. Never on the action (Alert Dialog sheet, Accessibilité).
 *
 * @type {'auto' | 'cancel' | 'field'}
 */
export type CwAlertDialogInitialFocus = 'auto' | 'cancel' | 'field';

/**
 * Interface CwAlertDialogLabels
 *
 * @description
 * Texts used by AlertDialog instances.
 */
export interface CwAlertDialogLabels {
  // #region Properties
  /**
   * Property confirm
   *
   * @description
   * Prompt before the confirmation text; a `{text}` placeholder places the text inside it
   * instead (« Saisissez « {text} » pour confirmer »).
   *
   * @type {string}
   */
  confirm: string;

  /**
   * Property more
   *
   * @description
   * Overflow item count.
   *
   * @type {(count: number) => string}
   */
  more: (count: number) => string;
  // #endregion
}
