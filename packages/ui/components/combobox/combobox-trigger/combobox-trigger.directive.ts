import { DestroyRef, Directive, TemplateRef, inject } from '@angular/core';

import { CwCombobox } from '../combobox.component';
import type { CwComboboxTriggerContext } from '../combobox.types';

/**
 * Directive CwComboboxTrigger
 *
 * @description
 * Replaces the content of the combobox's trigger: `<ng-template cwComboboxTrigger let-values
 * let-labels="labels">` inside a `cw-combobox` draws what the trigger shows (stacked avatars and
 * « 2 personnes », a chip per label; mockup `App.dc.html`, task creation) in place of the chosen
 * option's copy, `summary(count)` or `placeholder`. The caret, the trigger's size, states,
 * keyboard and `aria-*` stay the brick's; with no `ariaLabel` the template's text names the
 * trigger, so keep it meaningful (icons `aria-hidden`).
 */
@Directive({ selector: 'ng-template[cwComboboxTrigger]' })
export class CwComboboxTrigger<T = unknown> {
  // #region Properties
  /**
   * Property template
   *
   * @description
   * The template stamped inside the trigger.
   *
   * @type {TemplateRef<CwComboboxTriggerContext<T>>}
   * @readonly
   */
  public readonly template: TemplateRef<CwComboboxTriggerContext<T>> =
    inject<TemplateRef<CwComboboxTriggerContext<T>>>(TemplateRef);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   * @constructor
   *
   * @description
   * Registers the template with the combobox it is projected into, until it is destroyed.
   */
  public constructor() {
    const combobox: CwCombobox<T> = inject<CwCombobox<T>>(CwCombobox);
    combobox.ɵregisterTrigger(this);
    inject(DestroyRef).onDestroy(() => {
      combobox.ɵregisterTrigger(null);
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
   * @param {CwComboboxTrigger<T>} _dir - Directive instance used by the template checker.
   * @param {unknown} _ctx - Unknown template context to narrow.
   * @returns {ctx is CwComboboxTriggerContext<T>} Whether the context has the declared template type.
   */
  public static ngTemplateContextGuard<T>(
    _dir: CwComboboxTrigger<T>,
    _ctx: unknown,
  ): _ctx is CwComboboxTriggerContext<T> {
    return true;
  }
  // #endregion
}
