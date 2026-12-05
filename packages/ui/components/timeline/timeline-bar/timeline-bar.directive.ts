import { Directive, inject, TemplateRef } from '@angular/core';

import type { CwTimelineBarContext } from '../timeline.types';

/**
 * Class CwTimelineBarDef
 * @class CwTimelineBarDef
 *
 * @description
 * Replaces the default content of a `cw-timeline` bar with
 * `<ng-template cwTimelineBar let-item let-width="width">`. On a milestone it sits beside
 * the diamond and replaces the default item name.
 *
 * The template receives the item and the drawn width of its bar or milestone marker in pixels.
 * The timeline manages the bar's color, progress line, handles, focus and accessible name.
 */
@Directive({ selector: 'ng-template[cwTimelineBar]' })
export class CwTimelineBarDef {
  // #region Properties
  /**
   * Property template
   * @readonly
   *
   * @description
   * Bar content template consumed by the timeline.
   *
   * @type {TemplateRef<CwTimelineBarContext>}
   */
  public readonly template: TemplateRef<CwTimelineBarContext> =
    inject<TemplateRef<CwTimelineBarContext>>(TemplateRef);
  // #endregion

  // #region Methods
  /**
   * Method ngTemplateContextGuard
   * @method ngTemplateContextGuard
   *
   * @description
   * Declares the template context type for Angular's template checker.
   *
   * @param {CwTimelineBarDef} _directive - Directive instance used by Angular's template checker.
   * @param {unknown} _context - Unknown template context to narrow.
   *
   * @returns {context is CwTimelineBarContext} Whether the context has the timeline bar shape.
   */
  public static ngTemplateContextGuard(
    _directive: CwTimelineBarDef,
    _context: unknown,
  ): _context is CwTimelineBarContext {
    return true;
  }
  // #endregion
}
