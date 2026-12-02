import { DestroyRef, Directive, TemplateRef, inject } from '@angular/core';

import { CwDatePicker } from '../date-picker.component';
import type { CwDatePickerTriggerContext } from '../date-picker.types';

/**
 * Directive CwDatePickerTrigger
 *
 * @description
 * Replaces the content of the `button` variant's trigger: `<ng-template cwDatePickerTrigger
 * let-value let-text="text">` inside a `cw-date-picker` draws the icon and the text (« Demain ·
 * 12 nov. » in the tone of a due date; mockup `App.dc.html`, task creation) in place of the
 * calendar icon and the short date or `placeholder`. The trigger's size, states, keyboard and
 * panel stay the brick's. With `ariaLabel`, the trigger is named by that label, a comma, then the
 * template's text, so keep it meaningful (icons `aria-hidden`). The `input` variant ignores it.
 */
@Directive({ selector: 'ng-template[cwDatePickerTrigger]' })
export class CwDatePickerTrigger {
  // #region Properties
  /**
   * Property template
   *
   * @description
   * The template stamped inside the trigger.
   *
   * @type {TemplateRef<CwDatePickerTriggerContext>}
   * @readonly
   */
  public readonly template: TemplateRef<CwDatePickerTriggerContext> =
    inject<TemplateRef<CwDatePickerTriggerContext>>(TemplateRef);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   * @constructor
   *
   * @description
   * Registers the template with the date picker it is projected into, until it is destroyed.
   */
  public constructor() {
    const picker: CwDatePicker = inject(CwDatePicker);
    picker.ɵregisterTrigger(this);
    inject(DestroyRef).onDestroy(() => {
      picker.ɵregisterTrigger(null);
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method ngTemplateContextGuard
   *
   * @description
   * Types the `let-` variables of the template for the compiler.
   *
   * @param {CwDatePickerTrigger} _dir - Directive instance used by the template checker.
   * @param {unknown} _ctx - Unknown template context to narrow.
   * @returns {ctx is CwDatePickerTriggerContext} Whether the context has the declared template type.
   */
  public static ngTemplateContextGuard(
    _dir: CwDatePickerTrigger,
    _ctx: unknown,
  ): _ctx is CwDatePickerTriggerContext {
    return true;
  }
  // #endregion
}
