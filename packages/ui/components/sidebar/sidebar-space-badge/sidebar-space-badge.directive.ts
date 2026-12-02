import { DestroyRef, Directive, TemplateRef, inject } from '@angular/core';

import { CwSidebarSpace } from '../sidebar-space/sidebar-space.component';

/**
 * Directive CwSidebarSpaceBadge
 *
 * @description
 * Content shown right after a space's name, inside its trigger: `<ng-template cwSidebarSpaceBadge>`
 * inside a `cw-sidebar-space` (a private space's lock, a badge; mockup `App.dc.html`, « Espace
 * privé »). It is part of the trigger's accessible name: give an icon `role="img"` and an
 * `aria-label` on an element that is not hidden. Not shown in the icon rail.
 */
@Directive({ selector: 'ng-template[cwSidebarSpaceBadge]' })
export class CwSidebarSpaceBadge {
  // #region Properties
  /**
   * Property template
   *
   * @description
   * The template stamped after the space's name.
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
   * Registers the template with its space, until it is destroyed. A registration rather than a
   * content slot keeps the published metadata of `cw-sidebar-space` as released.
   */
  public constructor() {
    const space: CwSidebarSpace = inject(CwSidebarSpace);
    space.ɵregisterBadge(this);
    inject(DestroyRef).onDestroy(() => {
      space.ɵregisterBadge(null);
    });
  }
  // #endregion
}
