import { DestroyRef, Directive, TemplateRef, inject, untracked } from '@angular/core';

import { CwDataTable } from '../data-table.component';
import type { CwGroupContext } from '../data-table.types';

/**
 * Directive CwDataTableGroupSelection
 *
 * @description
 * Projects an optional selection control before each group disclosure in a selectable table.
 * Use `<ng-template cwDataTableGroupSelection let-key>` to bind a labelled control to the
 * group's key. The consumer owns the group's selection state and which rows it selects.
 */
@Directive({ selector: 'ng-template[cwDataTableGroupSelection]' })
export class CwDataTableGroupSelection {
  // #region Properties
  /**
   * Property template
   *
   * @description
   * The template the table stamps in every group row.
   *
   * @type {TemplateRef<CwGroupContext>}
   * @readonly
   */
  public readonly template: TemplateRef<CwGroupContext> =
    inject<TemplateRef<CwGroupContext>>(TemplateRef);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Registers the selection template with the closest table until its projected view is destroyed.
   *
   * @constructor
   */
  public constructor() {
    const table: CwDataTable<unknown> | null = inject(CwDataTable, { optional: true });
    if (!table) return;
    untracked(() => {
      table.ɵgroupSelection.set(this.template);
    });
    inject(DestroyRef).onDestroy(() => {
      if (untracked(table.ɵgroupSelection) === this.template) table.ɵgroupSelection.set(null);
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
   * @param {CwDataTableGroupSelection} _dir - Directive instance used by the template checker.
   * @param {unknown} _ctx - Unknown template context to narrow.
   * @returns {ctx is CwGroupContext} Whether the context has the declared template type.
   */
  public static ngTemplateContextGuard(
    _dir: CwDataTableGroupSelection,
    _ctx: unknown,
  ): _ctx is CwGroupContext {
    return true;
  }
  // #endregion
}
