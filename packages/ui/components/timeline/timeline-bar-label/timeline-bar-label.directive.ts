import { DestroyRef, Directive, inject, TemplateRef } from '@angular/core';

import { CwTimeline } from '../timeline.component';

import type { CwTimelineBarLabelContext } from '../timeline.types';

/**
 * Class CwTimelineBarLabelDef
 * @class CwTimelineBarLabelDef
 *
 * @description
 * Draws a label beside every bar of a `cw-timeline`, after its end (before its start near the right
 * edge), with the name when it does not fit in the bar and the late mark: `<ng-template
 * cwTimelineBarLabel let-item let-dates="dates">`, for example the assignees' avatars of a task
 * (mockup `App.dc.html`, Gantt).
 *
 * The label is decorative: the timeline hides it from assistive technologies and it is not a
 * pointer target, so nothing in it is announced. Every piece of information it shows (an assignee,
 * a count) must also be available elsewhere in the row, in an accessible part: the item's name or
 * the name cell of a `cwTimelineName` template (visible, or visually hidden with `sr-only`). It
 * registers with the enclosing timeline, so it must be a direct child of `cw-timeline`'s content.
 */
@Directive({ selector: 'ng-template[cwTimelineBarLabel]' })
export class CwTimelineBarLabelDef {
  // #region Properties
  /**
   * Property template
   * @readonly
   *
   * @description
   * Bar label template consumed by the timeline.
   *
   * @type {TemplateRef<CwTimelineBarLabelContext>}
   */
  public readonly template: TemplateRef<CwTimelineBarLabelContext> =
    inject<TemplateRef<CwTimelineBarLabelContext>>(TemplateRef);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   * @constructor
   *
   * @description
   * Registers the template with the enclosing timeline, and clears it when the slot is destroyed.
   */
  public constructor() {
    const timeline: CwTimeline | null = inject(CwTimeline, { optional: true });
    timeline?.registerBarLabelTemplate(this.template);
    inject(DestroyRef).onDestroy(() => {
      timeline?.registerBarLabelTemplate(undefined);
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method ngTemplateContextGuard
   * @method ngTemplateContextGuard
   *
   * @description
   * Declares the template context type for Angular's template checker.
   *
   * @param {CwTimelineBarLabelDef} _directive - Directive instance used by Angular's template checker.
   * @param {unknown} _context - Unknown template context to narrow.
   *
   * @returns {context is CwTimelineBarLabelContext} Whether the context has the bar label shape.
   */
  public static ngTemplateContextGuard(
    _directive: CwTimelineBarLabelDef,
    _context: unknown,
  ): _context is CwTimelineBarLabelContext {
    return true;
  }
  // #endregion
}
