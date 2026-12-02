import { DestroyRef, Directive, TemplateRef, inject } from '@angular/core';

import { CwSidebarItem } from '../sidebar-item/sidebar-item.component';

/**
 * Directive CwSidebarItemBadge
 *
 * @description
 * Content shown right after an item's label, inside its link: `<ng-template cwSidebarItemBadge>`
 * inside an `a[cwSidebarItem]` (a lock, a badge). It is part of the link's accessible name: give
 * an icon `role="img"` and an `aria-label` on an element that is not hidden. Not shown in the icon
 * rail.
 */
@Directive({ selector: 'ng-template[cwSidebarItemBadge]' })
export class CwSidebarItemBadge {
  // #region Properties
  /**
   * Property template
   *
   * @description
   * The template stamped after the item's label.
   *
   * @type {TemplateRef<unknown>}
   * @readonly
   */
  public readonly template: TemplateRef<unknown> = inject<TemplateRef<unknown>>(TemplateRef);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   * @constructor
   *
   * @description
   * Registers the template with its item, until it is destroyed. A registration rather than a
   * content slot keeps the published metadata of `a[cwSidebarItem]` as released.
   */
  public constructor() {
    const item: CwSidebarItem = inject(CwSidebarItem);
    item.ɵregisterBadge(this);
    inject(DestroyRef).onDestroy(() => {
      item.ɵregisterBadge(null);
    });
  }
  // #endregion
}
