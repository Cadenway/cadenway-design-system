import {
  booleanAttribute,
  Component,
  input,
  type InputSignal,
  type InputSignalWithTransform,
} from '@angular/core';

import type { CwSeparatorOrientation } from './separator.types';

/**
 * Constant ORIENTATIONS
 *
 * @description
 * Literal classes from the Separator sheet, drawn as borders like the mockup's dividers
 * (`App.dc.html`, `h-0 border-t border-border`). Horizontal pseudo-elements surround projected text;
 * an empty separator becomes one continuous line. Both orientations stretch to their container.
 *
 * @type {Record<CwSeparatorOrientation, string>}
 */
const ORIENTATIONS: Record<CwSeparatorOrientation, string> = {
  horizontal:
    'flex shrink-0 items-center gap-3 self-stretch text-xs text-muted-foreground before:h-0 before:flex-1 before:border-t before:border-border after:h-0 after:flex-1 after:border-t after:border-border empty:gap-0',
  vertical: 'block w-0 shrink-0 self-stretch border-l border-border',
};

/**
 * Class CwSeparator
 * @class CwSeparator
 *
 * @description
 * A 1 px line between groups of content, horizontal or vertical, in the `border` color (Separator
 * sheet of the Design System artifact). The line is a border on a zero-size box, as in the mockup
 * (`h-0 border-t`, `w-0 border-l`): a 1 px filled box can render 2 px at fractional zoom.
 *
 * Decorative by default (`role="none"`): most lines separate content that headings or lists already
 * separate. With `decorative` false it is a `role="separator"` (and `aria-orientation` when
 * vertical). Text projected into a horizontal separator becomes its centered label (“Today”,
 * “or”). The vertical line stretches to its flex container; give it a fixed height with the
 * native `class` (`h-4` in a toolbar). Spacing is layout: `my-3` in a panel, `-mx-1 my-1` in a menu.
 */
@Component({
  selector: 'cw-separator',
  host: {
    '[class]': 'classes()',
    '[attr.role]': 'decorative() ? "none" : "separator"',
    '[attr.aria-orientation]': '!decorative() && orientation() === "vertical" ? "vertical" : null',
    '[attr.data-orientation]': 'orientation()',
  },
  templateUrl: './separator.component.html',
})
export class CwSeparator {
  // #region Properties
  /**
   * Property orientation
   * @readonly
   *
   * @description
   * Input selecting the line direction and the corresponding layout.
   *
   * @type {InputSignal<CwSeparatorOrientation>}
   * @default 'horizontal'
   */
  public readonly orientation: InputSignal<CwSeparatorOrientation> =
    input<CwSeparatorOrientation>('horizontal');

  /**
   * Property decorative
   * @readonly
   *
   * @description
   * Input selecting a purely visual line; false exposes the separator role to assistive technology.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @default true
   */
  public readonly decorative: InputSignalWithTransform<boolean, unknown> = input(true, {
    transform: booleanAttribute,
  });
  // #endregion

  // #region Methods
  /**
   * Method classes
   * @method classes
   *
   * @description
   * Selects the literal class string for the current orientation.
   *
   * @returns {string} Classes applied to the separator host.
   */
  protected classes(): string {
    return ORIENTATIONS[this.orientation()];
  }
  // #endregion
}
