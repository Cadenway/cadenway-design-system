import { DestroyRef, Directive, inject, TemplateRef } from '@angular/core';

import { CwMeter } from '../meter.component';

/**
 * Directive CwMeterLeadingDef
 *
 * @description
 * Content drawn before the header label of a `cw-meter`: `<ng-template cwMeterLeading>`, for
 * example the person's avatar of the dashboards' workload (mockup `App.dc.html`). It shows only
 * with a `label`. Keep it decorative (`aria-hidden`) when the label already names what it shows.
 * It registers with the enclosing meter, so it must be a direct child of `cw-meter`'s content.
 */
@Directive({ selector: 'ng-template[cwMeterLeading]' })
export class CwMeterLeadingDef {
  // #region Properties
  /**
   * Property template
   *
   * @description
   * The template, read by the meter.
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
   * Registers the template with the enclosing meter, and clears it when the slot is destroyed.
   *
   * @constructor
   */
  public constructor() {
    const meter: CwMeter | null = inject(CwMeter, { optional: true });
    meter?.registerLeading(this.template);
    inject(DestroyRef).onDestroy(() => {
      meter?.registerLeading(undefined);
    });
  }
  // #endregion
}
