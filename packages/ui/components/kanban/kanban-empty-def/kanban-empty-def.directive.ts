import { Directive, TemplateRef, inject } from '@angular/core';

import type { CwKanbanEmptyContext } from '../kanban.types';

/**
 * Directive CwKanbanEmptyDef
 *
 * @description
 * Provides the title and description below the tray icon in an empty column. The template receives the column as its implicit context.
 */
@Directive({ selector: 'ng-template[cwKanbanEmpty]' })
export class CwKanbanEmptyDef {
  // #region Properties
  /**
   * Property template
   *
   * @description
   * The template, read by the board.
   *
   * @type {TemplateRef<CwKanbanEmptyContext>}
   * @readonly
   */
  public readonly template: TemplateRef<CwKanbanEmptyContext> =
    inject<TemplateRef<CwKanbanEmptyContext>>(TemplateRef);
  // #endregion

  // #region Methods
  /**
   * Method ngTemplateContextGuard
   *
   * @description
   * Types the template context for the template type checker.
   *
   * @param {CwKanbanEmptyDef} _directive - Directive instance used by the template checker.
   * @param {unknown} _context - Unknown template context to narrow.
   * @returns {context is CwKanbanEmptyContext} Whether the context has the declared template type.
   */
  public static ngTemplateContextGuard(
    _directive: CwKanbanEmptyDef,
    _context: unknown,
  ): _context is CwKanbanEmptyContext {
    return true;
  }
  // #endregion
}
