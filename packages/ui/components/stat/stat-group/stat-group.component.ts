import { Component, computed, input, type InputSignal, type Signal } from '@angular/core';

import type { CwStatGroupLayout } from '../stat.types';

/**
 * Constant LAYOUTS
 *
 * @description
 * Literal grid and divider classes for each layout. `responsive` draws its inner borders on the
 * stats rather than with `divide-x`, so that the second stat of a row has no border on the card's
 * edge and the third and fourth get a top border (mockup `App.dc.html`, home: `grid-cols-2
 * lg:grid-cols-4`, `border-t` from the third stat below `lg`).
 *
 * @type {Record<CwStatGroupLayout, string>}
 */
const LAYOUTS: Record<CwStatGroupLayout, string> = {
  row: 'grid auto-cols-fr grid-flow-col divide-x rounded-xl border bg-card text-card-foreground',
  responsive:
    'grid grid-cols-2 rounded-xl border bg-card text-card-foreground lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none ' +
    'max-lg:[&>*:nth-child(even)]:border-l max-lg:[&>*:nth-child(n+3)]:border-t lg:[&>*+*]:border-l',
};

/**
 * Class CwStatGroup
 * @class CwStatGroup
 *
 * @description
 * A dashboard row of stats in one card: equal columns, one per `cw-stat`, divided by a thin line,
 * without shadow (Stat sheet of the Design System artifact, "Groupe").
 *
 * Project up to four `cw-stat` into it; each stat drops its own card inside a group. It is a
 * `role="group"` named by `ariaLabel` (« Semaine 46 »); put it in a titled section of the page.
 * `layout="responsive"` lays the stats out two by two with inner borders below 1024 px and in one
 * row from 1024 px (home, dashboards and goals of the mockup). Style hook: `data-layout`.
 */
@Component({
  selector: 'cw-stat-group',
  host: {
    '[class]': 'classes()',
    '[attr.data-layout]': 'layout()',
    role: 'group',
    '[attr.aria-label]': 'ariaLabel() || null',
  },
  templateUrl: './stat-group.component.html',
})
export class CwStatGroup {
  // #region Properties
  /**
   * Property ariaLabel
   * @readonly
   *
   * @description
   * Accessible name of the row.
   *
   * @type {InputSignal<string>}
   */
  public readonly ariaLabel: InputSignal<string> = input<string>('');

  /**
   * Property layout
   * @readonly
   *
   * @description
   * One row at every width (`row`, the default) or two columns below 1024 px (`responsive`).
   *
   * @type {InputSignal<CwStatGroupLayout>}
   */
  public readonly layout: InputSignal<CwStatGroupLayout> = input<CwStatGroupLayout>('row');

  /**
   * Property classes
   * @readonly
   *
   * @description
   * Grid, card and divider classes of the current layout.
   *
   * @type {Signal<string>}
   */
  protected readonly classes: Signal<string> = computed(() => LAYOUTS[this.layout()]);
  // #endregion
}
