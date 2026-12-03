import { DestroyRef, Directive, TemplateRef, inject, untracked } from '@angular/core';

import { CwDataTableColumn } from '../data-table-column/data-table-column.component';
import type { CwHeaderCellContext } from '../data-table.types';

/**
 * Directive CwHeaderCellDef
 *
 * @description
 * The label of a column header: `<ng-template cwHeaderCell let-header>` inside a
 * `cw-data-table-column`, for content around the label such as the type icon of a custom field
 * (mockup `App.dc.html`, the sheet's headers). The table stamps it where the plain `header` text
 * goes: inside the sort button of a `sortable` column, so the button, its sort arrow, its rank and
 * `aria-sort` stay the table's. Its text becomes the header's accessible name: mark a decorative
 * icon `aria-hidden="true"`. With `headerHidden` the template is kept for assistive technologies
 * only. The context gives the `header` label (`let-header`), the column `key` and its current
 * `sort` direction.
 */
@Directive({ selector: 'ng-template[cwHeaderCell]' })
export class CwHeaderCellDef {
  // #region Properties
  /**
   * Property template
   *
   * @description
   * The template the table stamps in the header cell of the column.
   *
   * @type {TemplateRef<CwHeaderCellContext>}
   * @readonly
   */
  public readonly template: TemplateRef<CwHeaderCellContext> =
    inject<TemplateRef<CwHeaderCellContext>>(TemplateRef);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Registers the template with its `cw-data-table-column`, and removes it when destroyed; outside a column it does nothing.
   *
   * @constructor
   */
  public constructor() {
    const column: CwDataTableColumn | null = inject(CwDataTableColumn, { optional: true });
    if (!column) return;
    const template: TemplateRef<CwHeaderCellContext> = this.template;
    // Created while the column's content renders: the write happens outside any reactive context.
    untracked(() => {
      column.ɵheaderCell.set(template);
    });
    inject(DestroyRef).onDestroy(() => {
      if (untracked(column.ɵheaderCell) === template) column.ɵheaderCell.set(null);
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
   * @param {CwHeaderCellDef} _dir - Directive instance used by the template checker.
   * @param {unknown} _ctx - Unknown template context to narrow.
   * @returns {ctx is CwHeaderCellContext} Whether the context has the declared template type.
   */
  public static ngTemplateContextGuard(
    _dir: CwHeaderCellDef,
    _ctx: unknown,
  ): _ctx is CwHeaderCellContext {
    return true;
  }
  // #endregion
}
