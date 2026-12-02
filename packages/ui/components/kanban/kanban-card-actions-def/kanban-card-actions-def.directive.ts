import { DestroyRef, Directive, TemplateRef, inject, input, type InputSignal } from '@angular/core';

import { KANBAN_BOARD, type KanbanBoard } from '../kanban.token';
import type { CwKanbanCardActionsContext } from '../kanban.types';

/**
 * Directive CwKanbanCardActionsDef
 *
 * @description
 * The actions slot of each card of a `cw-kanban`: `<ng-template cwKanbanCardActions let-item let-openMenu="openMenu" let-tabIndex="tabIndex">`, typically a ghost icon button that calls `openMenu($event.currentTarget)` to open the board's `cardMenu` on its card. The board draws it in the card's top right corner, in room the card keeps free for one `icon-xs` button (24 px), so it never covers the fields: in detailed density, on the right of the template's first element (its first row) when the template starts with an element, else on the card's whole right side; in compact density, at the end of its line; it sits beside the focusable card rather than inside it (no nested control, a click on it does not open the card), visible while the card is hovered or holds the focus and always on a touch screen, where a long press does not reliably open a context menu. It is not drawn on the lifted preview. Give its controls `[tabindex]="tabIndex"`, so only the card holding the board's tab stop adds one, and an accessible name that names the card. It registers with the enclosing board, so it must be a direct child of `cw-kanban`'s content. Bind `[cwKanbanCardActionsOf]` to the board's items to type `let-item` in strict templates.
 */
@Directive({ selector: 'ng-template[cwKanbanCardActions]' })
export class CwKanbanCardActionsDef<T = unknown> {
  // #region Properties
  /**
   * Property cwKanbanCardActionsOf
   *
   * @description
   * The board's items, only read by the template type checker to type the context.
   *
   * @type {InputSignal<readonly T[] | undefined>}
   * @readonly
   */
  public readonly cwKanbanCardActionsOf: InputSignal<readonly T[] | undefined> = input<
    readonly T[] | undefined
  >(undefined);

  /**
   * Property template
   *
   * @description
   * The template, read by the board.
   *
   * @type {TemplateRef<CwKanbanCardActionsContext<T>>}
   * @readonly
   */
  public readonly template: TemplateRef<CwKanbanCardActionsContext<T>> =
    inject<TemplateRef<CwKanbanCardActionsContext<T>>>(TemplateRef);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Registers the template with the enclosing board, and clears it when the slot is destroyed.
   *
   * @constructor
   */
  public constructor() {
    const board: KanbanBoard | null = inject(KANBAN_BOARD, { optional: true });
    board?.registerCardActions(this.template);
    inject(DestroyRef).onDestroy(() => {
      board?.registerCardActions(undefined);
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method ngTemplateContextGuard
   *
   * @description
   * Types the template context for the template type checker.
   *
   * @param {CwKanbanCardActionsDef<T>} _directive - Directive instance used by the template checker.
   * @param {unknown} _context - Unknown template context to narrow.
   * @returns {context is CwKanbanCardActionsContext<T>} Whether the context has the declared template type.
   */
  public static ngTemplateContextGuard<T>(
    _directive: CwKanbanCardActionsDef<T>,
    _context: unknown,
  ): _context is CwKanbanCardActionsContext<T> {
    return true;
  }
  // #endregion
}
