import { DestroyRef, Directive, inject, TemplateRef } from '@angular/core';

import { CwStat } from '../stat.component';

/**
 * Directive CwStatIconDef
 *
 * @description
 * A decorative icon before the label of a `cw-stat`: `<ng-template cwStatIcon><ng-icon
 * name="phosphorClockCountdownBold" aria-hidden="true" /></ng-template>`, drawn at 14 px (the
 * timesheet figures of the mockup `App.dc.html`). It registers with the enclosing stat, so it must
 * be a direct child of `cw-stat`'s content.
 */
@Directive({ selector: 'ng-template[cwStatIcon]' })
export class CwStatIconDef {
  // #region Properties
  /**
   * Property template
   *
   * @description
   * The template, read by the stat.
   *
   * @type {TemplateRef<unknown>}
   * @readonly
   */
  public readonly template: TemplateRef<unknown> = inject<TemplateRef<unknown>>(TemplateRef);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Registers the template with the enclosing stat, and clears it when the slot is destroyed.
   *
   * @constructor
   */
  public constructor() {
    const stat: CwStat | null = inject(CwStat, { optional: true });
    stat?.registerIcon(this.template);
    inject(DestroyRef).onDestroy(() => {
      stat?.registerIcon(undefined);
    });
  }
  // #endregion
}
