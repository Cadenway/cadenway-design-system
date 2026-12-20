import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  contentChild,
  ElementRef,
  effect,
  inject,
  Injector,
  input,
  numberAttribute,
  output,
  signal,
  viewChild,
  untracked,
  booleanAttribute,
  type InputSignal,
  type InputSignalWithTransform,
  type OutputEmitterRef,
  type Signal,
  type TemplateRef,
  type WritableSignal,
} from '@angular/core';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  CdkDrag,
  CdkDragPlaceholder,
  CdkDropList,
  CdkDropListGroup,
  type CdkDragDrop,
  type CdkDragEnter,
} from '@angular/cdk/drag-drop';
import { NgTemplateOutlet } from '@angular/common';
import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwMeter, type CwMeterZone } from '@cadenway/ui/components/meter';
import { CwPopover } from '@cadenway/ui/components/popover';
import { CwSkeleton } from '@cadenway/ui/components/skeleton';
import { ɵFOCUS, ɵFOCUS_INSET, ɵLOCALE, ɵperLocale } from '@cadenway/ui/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorUserBold } from '@ng-icons/phosphor-icons/bold';
import { phosphorWarningCircleFill } from '@ng-icons/phosphor-icons/fill';

import { CwHeatGridChipDef } from './heat-grid-chip/heat-grid-chip.directive';
import { HEAT_GRID_LABELS } from './heat-grid-labels.token';
import { CwHeatGridTotalDef } from './heat-grid-total/heat-grid-total.directive';
import { CW_HEAT_GRID_HIGH, CW_HEAT_GRID_LABELS } from './heat-grid.constants';
import type {
  CwHeatGridCell,
  CwHeatGridCellEvent,
  CwHeatGridCellRef,
  CwHeatGridColumn,
  CwHeatGridItemContext,
  CwHeatGridItemDrop,
  CwHeatGridLabels,
  CwHeatGridLevel,
  CwHeatGridRow,
  CwHeatGridTotalContext,
} from './heat-grid.types';

/**
 * Interface CellView
 *
 * @description
 * A day cell ready to render: its load, level, bar width, chips and accessible name.
 */
interface CellView<T> {
  // #region Properties
  /**
   * Property column
   *
   * @description
   * Column of the cell.
   *
   * @type {CwHeatGridColumn}
   * @readonly
   */
  readonly column: CwHeatGridColumn;

  /**
   * Property cell
   *
   * @description
   * The given cell, or an empty one.
   *
   * @type {CwHeatGridCell<T>}
   * @readonly
   */
  readonly cell: CwHeatGridCell<T>;

  /**
   * Property text
   *
   * @description
   * Formatted value, an em dash for an empty cell.
   *
   * @type {string}
   * @readonly
   */
  readonly text: string;

  /**
   * Property level
   *
   * @description
   * Load level of the cell.
   *
   * @type {CwHeatGridLevel}
   * @readonly
   */
  readonly level: CwHeatGridLevel;

  /**
   * Property width
   *
   * @description
   * Width of the load bar, in percent of its track.
   *
   * @type {number}
   * @readonly
   */
  readonly width: number;

  /**
   * Property chips
   *
   * @description
   * Items drawn in the cell, at most `maxChips`.
   *
   * @type {readonly T[]}
   * @readonly
   */
  readonly chips: readonly T[];

  /**
   * Property hidden
   *
   * @description
   * Number of items past the chips, reached through the popover.
   *
   * @type {number}
   * @readonly
   */
  readonly hidden: number;

  /**
   * Property ref
   *
   * @description
   * Row and column of the cell, the drop data of its target (`dragItems`).
   *
   * @type {CwHeatGridCellRef<T>}
   * @readonly
   */
  readonly ref: CwHeatGridCellRef<T>;

  /**
   * Property label
   *
   * @description
   * Visually hidden description of the cell, the start of its accessible name.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;
  // #endregion
}

/**
 * Interface RowView
 *
 * @description
 * A row ready to render: its cells and its total.
 */
interface RowView<T> {
  // #region Properties
  /**
   * Property row
   *
   * @description
   * The given row.
   *
   * @type {CwHeatGridRow<T>}
   * @readonly
   */
  readonly row: CwHeatGridRow<T>;

  /**
   * Property cells
   *
   * @description
   * One cell per column, in column order.
   *
   * @type {readonly CellView<T>[]}
   * @readonly
   */
  readonly cells: readonly CellView<T>[];

  /**
   * Property total
   *
   * @description
   * Sum of the cell values.
   *
   * @type {number}
   * @readonly
   */
  readonly total: number;

  /**
   * Property totalText
   *
   * @description
   * Formatted total.
   *
   * @type {string}
   * @readonly
   */
  readonly totalText: string;

  /**
   * Property capacity
   *
   * @description
   * Capacity of the total, `null` without one.
   *
   * @type {number | null}
   * @readonly
   */
  readonly capacity: number | null;

  /**
   * Property capacityText
   *
   * @description
   * Formatted capacity, empty without one.
   *
   * @type {string}
   * @readonly
   */
  readonly capacityText: string;

  /**
   * Property level
   *
   * @description
   * Load level of the total.
   *
   * @type {CwHeatGridLevel}
   * @readonly
   */
  readonly level: CwHeatGridLevel;

  /**
   * Property note
   *
   * @description
   * Note written beside the total (“Available”, “Overloaded”), empty for none.
   *
   * @type {string}
   * @readonly
   */
  readonly note: string;

  /**
   * Property meterLabel
   *
   * @description
   * Accessible name of the total meter.
   *
   * @type {string}
   * @readonly
   */
  readonly meterLabel: string;

  /**
   * Property meterZone
   *
   * @description
   * Zone forced on the meter so that its color follows the grid's levels.
   *
   * @type {CwMeterZone}
   * @readonly
   */
  readonly meterZone: CwMeterZone;

  /**
   * Property totalContext
   *
   * @description
   * Context of the `cwHeatGridTotal` template.
   *
   * @type {CwHeatGridTotalContext<T>}
   * @readonly
   */
  readonly totalContext: CwHeatGridTotalContext<T>;
  // #endregion
}

/**
 * Interface ActiveCell
 *
 * @description
 * The cell holding the grid's tab stop, by row key and column key.
 */
interface ActiveCell {
  // #region Properties
  /**
   * Property row
   *
   * @description
   * Row key.
   *
   * @type {string}
   * @readonly
   */
  readonly row: string;

  /**
   * Property col
   *
   * @description
   * Column key, `HEADER_COL` or `TOTAL_COL` for the row header and the total.
   *
   * @type {string}
   * @readonly
   */
  readonly col: string;
  // #endregion
}

/**
 * Constant HEADER_COL
 *
 * @description
 * Column key of the row header cells, in `data-cw-col`.
 *
 * @type {string}
 */
const HEADER_COL: string = '__row';

/**
 * Constant TOTAL_COL
 *
 * @description
 * Column key of the total cells, in `data-cw-col`.
 *
 * @type {string}
 */
const TOTAL_COL: string = '__total';

/**
 * Constant EMPTY_CELL
 *
 * @description
 * The cell of a row without a value in a column.
 *
 * @type {CwHeatGridCell<never>}
 */
const EMPTY_CELL: CwHeatGridCell<never> = { value: 0, items: [] };

/**
 * Constant EDITABLE
 *
 * @description
 * Editable elements inside a cell: they keep their own keys and clicks.
 *
 * @type {string}
 */
const EDITABLE: string =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/**
 * Constant FOCUSABLE
 *
 * @description
 * Controls inside a cell, editable elements included: they keep their own clicks and leave the tab order outside the active cell.
 *
 * @type {string}
 */
const FOCUSABLE: string = `a[href], button, [tabindex], ${EDITABLE}`;

/* Mockup App.dc.html, workload: jade below 85 %, balise above, grenat past the capacity. */
/**
 * Constant FILLS
 *
 * @description
 * Fill classes of a load bar by level.
 *
 * @type {Record<CwHeatGridLevel, string>}
 */
const FILLS: Record<CwHeatGridLevel, string> = {
  none: 'bg-transparent',
  neutral: 'bg-line-control',
  available: 'bg-jade',
  high: 'bg-balise',
  over: 'bg-grenat',
};

/**
 * Constant ZONES
 *
 * @description
 * Meter zone matching each level, so the total meter takes the same color as the cells.
 *
 * @type {Record<CwHeatGridLevel, CwMeterZone>}
 */
const ZONES: Record<CwHeatGridLevel, CwMeterZone> = {
  none: 'optimum',
  neutral: 'normal',
  available: 'optimum',
  high: 'high',
  over: 'critical',
};

/**
 * Constant SKELETON_ROWS
 *
 * @description
 * Rows drawn by the loading state (mockup `App.dc.html`, workload skeleton).
 *
 * @type {readonly number[]}
 */
const SKELETON_ROWS: readonly number[] = [0, 1, 2, 3];

/**
 * Constant NUMBER_FORMAT
 *
 * @description
 * Default value format of a locale, at most one decimal place, built once per locale.
 *
 * @type {(locale: string) => (value: number) => string}
 */
const NUMBER_FORMAT: (locale: string) => (value: number) => string = ɵperLocale(
  (locale: string) => {
    const number: Intl.NumberFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
    return (value: number): string => number.format(value);
  },
);

/**
 * Constant CELL
 *
 * @description
 * Classes shared by the body cells.
 *
 * @type {string}
 */
const CELL: string = `border-b border-border ${ɵFOCUS_INSET}`;

/**
 * Component CwHeatGrid
 *
 * @description
 * A load grid, rows × columns, coloured by how full each cell is: the workload of a list, person × day (mockup `App.dc.html`, workload view). Each row has a row header (avatar and name, or a dashed placeholder avatar for “Unassigned”), one cell per column and a total. A cell shows its formatted value (`valueFormat`), a load bar against `capacity` (jade, balise above the `high` share, grenat with a warning past the capacity), then up to `maxChips` items through `ng-template[cwHeatGridChip]` and a “+n” button. A click on a cell, or Enter / Space on it, opens a `cw-popover` titled “row · column” with its sum and every item (or `emptyCell`), and emits `cellOpen`. The total column sums the row on a first line, the level note on its right, and draws on a second line a `cw-meter` against the row's `capacity`, `ng-template[cwHeatGridTotal]` beside it (mockup `App.dc.html`, workload total, laid out compactly). Every body row is at least 48 px high, the height of a day cell (the row's `height`, which a table treats as a minimum), so that a person and “Unassigned” (no capacity) line up; the chips of a day cell, or a projected total taller than one `text-xs` line, make the row taller rather than overlap the next one. Accessibility: a native table with `role="grid"`, column headers, row headers and grid cells, named by `ariaLabel`; one tab stop roving over the body cells with the arrows, Home / End (row), Ctrl + Home / End (grid); the controls of the active cell are reached with Tab; each day cell starts with the `cell` label (visually hidden, so that its accessible name also holds its visible chips) and carries `aria-haspopup="dialog"` and `aria-expanded`. Texts come from `provideCwHeatGridLabels` and the `labels` input (English defaults from the mockup). `loading` draws skeleton rows with `aria-busy`; without rows the grid shows `emptyText`. The header row stays visible while scrolling. At 34 rem and wider, the name and total columns are pinned, leaving room for the days. On narrower grids the name column shrinks and the total scrolls with the days. Where both would overlap at the end of the grid, the name also scrolls. The day popover shows the full person and day label. `dragItems` makes each chip of a cell a CDK drag (at once with a mouse, after a 300 ms press on a touch screen) and each day cell a drop target: the cell under the dragged chip and its row header are tinted, and a drop on another cell emits `itemDrop` with the item, its cell and the target cell; a release outside every cell emits nothing, and the grid moves nothing itself. Without a pointer, the chip template's `move` (given while `dragItems` is on) starts a keyboard move: the focus goes to the chip's cell, the arrows choose the target cell (tinted, its name read on focus), Enter or Space drops it there with the same `itemDrop`, Escape or leaving the grid cancels, each step announced politely (`moveStart`, `moveDone`, `moveCancel`). The grid leaves Enter and Space on the chip to the consumer's control (a button opening the item): bind `move` to a “Move” menu item or a key of the chip. Style hooks: `data-level` on day cells, `data-state="open"` on the cell whose popover is open, `data-drop-target` on the target cell of a drag or a keyboard move.
 */
@Component({
  selector: 'cw-heat-grid',
  imports: [
    CdkDrag,
    CdkDragPlaceholder,
    CdkDropList,
    CdkDropListGroup,
    CwAvatar,
    CwMeter,
    CwPopover,
    CwSkeleton,
    NgIcon,
    NgTemplateOutlet,
  ],
  providers: [provideIcons({ phosphorUserBold, phosphorWarningCircleFill })],
  host: {
    class: '@container/heat-grid flex min-h-0 max-w-full min-w-0 flex-col',
    '[attr.aria-busy]': 'loading() ? "true" : null',
  },
  templateUrl: './heat-grid.component.html',
})
export class CwHeatGrid<T> {
  // #region Properties
  /**
   * Property rows
   *
   * @description
   * Rows of the grid, in display order (a placeholder row last).
   *
   * @type {InputSignal<readonly CwHeatGridRow<T>[]>}
   * @readonly
   */
  public readonly rows: InputSignal<readonly CwHeatGridRow<T>[]> =
    input.required<readonly CwHeatGridRow<T>[]>();

  /**
   * Property columns
   *
   * @description
   * Columns of the grid, in display order.
   *
   * @type {InputSignal<readonly CwHeatGridColumn[]>}
   * @readonly
   */
  public readonly columns: InputSignal<readonly CwHeatGridColumn[]> =
    input.required<readonly CwHeatGridColumn[]>();

  /**
   * Property ariaLabel
   *
   * @description
   * Accessible name of the grid (“Workload from … to …, capacity 6 h a day”).
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly ariaLabel: InputSignal<string> = input.required<string>();

  /**
   * Property capacity
   *
   * @description
   * Capacity of a cell (6 h a day in the mockup); a cell's own `capacity` wins. `null` (the default) draws bars relative to the largest value, without load levels.
   *
   * @type {InputSignalWithTransform<number | null, unknown>}
   * @readonly
   */
  public readonly capacity: InputSignalWithTransform<number | null, unknown> = input<
    number | null,
    unknown
  >(null, {
    transform: (value: unknown) =>
      value === null || value === undefined || value === '' ? null : numberAttribute(value),
  });

  /**
   * Property high
   *
   * @description
   * Share of the capacity above which a load is high, 0.85 by default.
   *
   * @type {InputSignalWithTransform<number, unknown>}
   * @readonly
   */
  public readonly high: InputSignalWithTransform<number, unknown> = input(CW_HEAT_GRID_HIGH, {
    transform: numberAttribute,
  });

  /**
   * Property maxChips
   *
   * @description
   * Items drawn in a cell before the “+n” button, 2 by default.
   *
   * @type {InputSignalWithTransform<number, unknown>}
   * @readonly
   */
  public readonly maxChips: InputSignalWithTransform<number, unknown> = input(2, {
    transform: numberAttribute,
  });

  /**
   * Property valueFormat
   *
   * @description
   * Writes a value, a capacity and a total; by default a number of the locale given by `provideCwLocale`, one decimal at most. Give the unit here (`(h) => h + ' h'`).
   *
   * @type {InputSignal<(value: number) => string>}
   * @readonly
   */
  public readonly valueFormat: InputSignal<(value: number) => string> = input<
    (value: number) => string
  >(NUMBER_FORMAT(inject(ɵLOCALE)));

  /**
   * Property loading
   *
   * @description
   * Draws skeleton rows in place of the body, with `aria-busy`.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly loading: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property labels
   *
   * @description
   * Texts of this grid, over the provided ones.
   *
   * @type {InputSignal<Partial<CwHeatGridLabels>>}
   * @readonly
   */
  public readonly labels: InputSignal<Partial<CwHeatGridLabels>> = input<Partial<CwHeatGridLabels>>(
    {},
  );

  /**
   * Property dragItems
   *
   * @description
   * Makes the chips of the cells draggable to another cell (`itemDrop`); off by default.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly dragItems: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property itemDraggable
   *
   * @description
   * Determines whether an item can be moved from its cell; all items are movable by default.
   *
   * @type {InputSignal<(item: T, cell: CwHeatGridCellRef<T>) => boolean>}
   * @readonly
   */
  public readonly itemDraggable: InputSignal<(item: T, cell: CwHeatGridCellRef<T>) => boolean> =
    input<(item: T, cell: CwHeatGridCellRef<T>) => boolean>(() => true);

  /**
   * Property itemDrop
   *
   * @description
   * An item dragged out of a cell was dropped on another cell (`dragItems`).
   *
   * @type {OutputEmitterRef<CwHeatGridItemDrop<T>>}
   * @readonly
   */
  public readonly itemDrop: OutputEmitterRef<CwHeatGridItemDrop<T>> =
    output<CwHeatGridItemDrop<T>>();

  /**
   * Property dragDelay
   *
   * @description
   * Press before a drag starts: none with a mouse, 300 ms on a touch screen so that a swipe still
   * scrolls the grid.
   *
   * @type {{ readonly touch: number; readonly mouse: number }}
   * @readonly
   */
  protected readonly dragDelay: { readonly touch: number; readonly mouse: number } = {
    touch: 300,
    mouse: 0,
  };

  /**
   * Property dropTarget
   *
   * @description
   * Row and column keys of the cell a dragged chip is over, other than its own, or null.
   *
   * @type {WritableSignal<{ readonly row: string; readonly col: string } | null>}
   * @readonly
   */
  private readonly dropTarget: WritableSignal<{
    readonly row: string;
    readonly col: string;
  } | null> = signal<{ readonly row: string; readonly col: string } | null>(null);

  /**
   * Property keyboardMove
   *
   * @description
   * The item a keyboard move carries and the cell it left, or null outside a keyboard move.
   *
   * @type {WritableSignal<{ readonly item: T; readonly source: CwHeatGridCellRef<T> } | null>}
   * @readonly
   */
  private readonly keyboardMove: WritableSignal<{
    readonly item: T;
    readonly source: CwHeatGridCellRef<T>;
  } | null> = signal<{ readonly item: T; readonly source: CwHeatGridCellRef<T> } | null>(null);

  /**
   * Property moveRows
   *
   * @description
   * Rows at the start of a keyboard move, used to reject stale item and cell data.
   *
   * @type {readonly CwHeatGridRow<T>[] | null}
   */
  private moveRows: readonly CwHeatGridRow<T>[] | null = null;

  /**
   * Property announcer
   *
   * @description
   * Announces the steps of a keyboard move politely.
   *
   * @type {LiveAnnouncer}
   * @readonly
   */
  private readonly announcer: LiveAnnouncer = inject(LiveAnnouncer);

  /**
   * Property cellOpen
   *
   * @description
   * The popover of a cell opened.
   *
   * @type {OutputEmitterRef<CwHeatGridCellEvent<T>>}
   * @readonly
   */
  public readonly cellOpen: OutputEmitterRef<CwHeatGridCellEvent<T>> =
    output<CwHeatGridCellEvent<T>>();

  /**
   * Property chipDef
   *
   * @description
   * The projected item template, when given.
   *
   * @type {Signal<CwHeatGridChipDef<T> | undefined>}
   * @readonly
   */
  private readonly chipDef: Signal<CwHeatGridChipDef<T> | undefined> =
    contentChild<CwHeatGridChipDef<T>>(CwHeatGridChipDef);

  /**
   * Property totalDef
   *
   * @description
   * The projected total line template, when given.
   *
   * @type {Signal<CwHeatGridTotalDef<T> | undefined>}
   * @readonly
   */
  private readonly totalDef: Signal<CwHeatGridTotalDef<T> | undefined> =
    contentChild<CwHeatGridTotalDef<T>>(CwHeatGridTotalDef);

  /**
   * Property popover
   *
   * @description
   * The cell popover.
   *
   * @type {Signal<CwPopover>}
   * @readonly
   */
  private readonly popover: Signal<CwPopover> = viewChild.required(CwPopover);

  /**
   * Property tableRef
   *
   * @description
   * The grid table.
   *
   * @type {Signal<ElementRef<HTMLTableElement> | undefined>}
   * @readonly
   */
  private readonly tableRef: Signal<ElementRef<HTMLTableElement> | undefined> =
    viewChild<ElementRef<HTMLTableElement>>('table');

  /**
   * Property providedLabels
   *
   * @description
   * Texts provided for this injector.
   *
   * @type {CwHeatGridLabels}
   * @readonly
   */
  private readonly providedLabels: CwHeatGridLabels = inject(HEAT_GRID_LABELS);

  /**
   * Property active
   *
   * @description
   * The cell holding the tab stop; the first day cell when none was focused.
   *
   * @type {WritableSignal<ActiveCell | null>}
   * @readonly
   */
  private readonly active: WritableSignal<ActiveCell | null> = signal<ActiveCell | null>(null);

  /**
   * Property openCell
   *
   * @description
   * The cell the popover was last opened on; kept while the popover fades out, so its title stays.
   *
   * @type {WritableSignal<ActiveCell | null>}
   * @readonly
   */
  protected readonly openCell: WritableSignal<ActiveCell | null> = signal<ActiveCell | null>(null);

  /**
   * Property popoverOpen
   *
   * @description
   * Whether the cell popover is open.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  private readonly popoverOpen: WritableSignal<boolean> = signal(false);

  /**
   * Property openElement
   *
   * @description
   * The cell element the popover was opened on, given the focus back when the popover closes.
   *
   * @type {HTMLElement | null}
   */
  private openElement: HTMLElement | null = null;

  /**
   * Property injector
   *
   * @description
   * Injector of the render hooks.
   *
   * @type {Injector}
   * @readonly
   */
  private readonly injector: Injector = inject(Injector);

  /**
   * Property headerCol
   *
   * @description
   * Column key of the row headers.
   *
   * @type {string}
   * @readonly
   */
  protected readonly headerCol: string = HEADER_COL;

  /**
   * Property totalCol
   *
   * @description
   * Column key of the totals.
   *
   * @type {string}
   * @readonly
   */
  protected readonly totalCol: string = TOTAL_COL;

  /**
   * Property skeletonRows
   *
   * @description
   * Rows of the loading state.
   *
   * @type {readonly number[]}
   * @readonly
   */
  protected readonly skeletonRows: readonly number[] = SKELETON_ROWS;

  /**
   * Property fills
   *
   * @description
   * Fill classes of the load bars.
   *
   * @type {Record<CwHeatGridLevel, string>}
   * @readonly
   */
  protected readonly fills: Record<CwHeatGridLevel, string> = FILLS;

  /**
   * Property moreClasses
   *
   * @description
   * Classes of the “+n” button of a cell.
   *
   * @type {string}
   * @readonly
   */
  protected readonly moreClasses: string = `self-start rounded-md px-1.5 text-[11px] whitespace-nowrap text-muted-foreground tabular-nums transition-colors hover:bg-accent hover:text-foreground motion-reduce:transition-none ${ɵFOCUS}`;

  /**
   * Property copy
   *
   * @description
   * The merged texts.
   *
   * @type {Signal<CwHeatGridLabels>}
   * @readonly
   */
  protected readonly copy: Signal<CwHeatGridLabels> = computed<CwHeatGridLabels>(() => ({
    ...this.providedLabels,
    ...this.labels(),
  }));

  /**
   * Property scale
   *
   * @description
   * Value of a full bar without capacity: the largest cell value.
   *
   * @type {Signal<number>}
   * @readonly
   */
  private readonly scale: Signal<number> = computed(() => {
    let max: number = 0;
    for (const row of this.rows()) {
      for (const cell of Object.values(row.cells)) max = Math.max(max, cell.value);
    }
    return max || 1;
  });

  /**
   * Property view
   *
   * @description
   * Rows ready to render: cells with their levels, chips and names, and totals.
   *
   * @type {Signal<readonly RowView<T>[]>}
   * @readonly
   */
  protected readonly view: Signal<readonly RowView<T>[]> = computed(() => {
    const copy: CwHeatGridLabels = this.copy();
    const format: (value: number) => string = this.valueFormat();
    const columns: readonly CwHeatGridColumn[] = this.columns();
    const gridCapacity: number | null = this.capacity();
    const maxChips: number = Math.max(0, this.maxChips());
    const scale: number = this.scale();
    return this.rows().map((row): RowView<T> => {
      let total: number = 0;
      const cells: CellView<T>[] = columns.map((column): CellView<T> => {
        const cell: CwHeatGridCell<T> = row.cells[column.key] ?? EMPTY_CELL;
        const value: number = Math.max(0, cell.value);
        const items: readonly T[] = cell.items ?? [];
        total += value;
        // A placeholder row stands for nobody: its cells have no capacity, hence no level.
        const capacity: number | null = row.placeholder
          ? null
          : (cell.capacity ?? gridCapacity ?? null);
        const level: CwHeatGridLevel = this.levelOf(value, capacity);
        const reference: number = capacity ?? gridCapacity ?? scale;
        const chips: readonly T[] = items.slice(0, maxChips);
        return {
          column,
          cell,
          text: value > 0 ? format(value) : '—',
          level,
          width: reference > 0 ? Math.min(100, Math.round((value / reference) * 100)) : 0,
          chips,
          hidden: items.length - chips.length,
          ref: { row, column },
          label: copy.cell({
            row: row.label,
            column: column.label,
            value: format(value),
            capacity: capacity === null ? null : format(capacity),
            level,
            count: items.length,
          }),
        };
      });
      const capacity: number | null = row.capacity ?? null;
      const level: CwHeatGridLevel =
        capacity === null ? (total > 0 ? 'neutral' : 'none') : this.levelOf(total, capacity);
      const note: string =
        capacity === null
          ? row.placeholder && total > 0
            ? copy.placeholderNote
            : ''
          : level === 'over'
            ? copy.over
            : level === 'high'
              ? copy.high
              : copy.available;
      const totalText: string = format(total);
      const capacityText: string = capacity === null ? '' : format(capacity);
      return {
        row,
        cells,
        total,
        totalText,
        capacity,
        capacityText,
        level,
        note,
        meterLabel: copy.meter(row.label, totalText, capacityText),
        meterZone: ZONES[level],
        totalContext: { $implicit: row, row, total, capacity, level },
      };
    });
  });

  /**
   * Property openView
   *
   * @description
   * The row and cell of the open popover, for its title, sum and items.
   *
   * @type {Signal<{ row: RowView<T>; cell: CellView<T>; title: string; sum: string } | null>}
   * @readonly
   */
  protected readonly openView: Signal<{
    row: RowView<T>;
    cell: CellView<T>;
    title: string;
    sum: string;
  } | null> = computed(() => {
    const open: ActiveCell | null = this.openCell();
    if (!open) return null;
    const row: RowView<T> | undefined = this.view().find((entry) => entry.row.key === open.row);
    const cell: CellView<T> | undefined = row?.cells.find((entry) => entry.column.key === open.col);
    if (!row || !cell) return null;
    const copy: CwHeatGridLabels = this.copy();
    const format: (value: number) => string = this.valueFormat();
    const capacity: number | null = row.row.placeholder
      ? null
      : (cell.cell.capacity ?? this.capacity());
    return {
      row,
      cell,
      title: copy.popoverTitle(row.row.label, cell.column.label),
      sum: copy.popoverSum(
        format(Math.max(0, cell.cell.value)),
        capacity === null ? null : format(capacity),
      ),
    };
  });

  /**
   * Property chipTemplate
   *
   * @description
   * The item template, `null` without one.
   *
   * @type {Signal<TemplateRef<CwHeatGridItemContext<T>> | null>}
   * @readonly
   */
  protected readonly chipTemplate: Signal<TemplateRef<CwHeatGridItemContext<T>> | null> = computed(
    () => this.chipDef()?.template ?? null,
  );

  /**
   * Property totalTemplate
   *
   * @description
   * The total line template, `null` without one.
   *
   * @type {Signal<TemplateRef<CwHeatGridTotalContext<T>> | null>}
   * @readonly
   */
  protected readonly totalTemplate: Signal<TemplateRef<CwHeatGridTotalContext<T>> | null> =
    computed(() => this.totalDef()?.template ?? null);

  /**
   * Property tabStop
   *
   * @description
   * The cell holding the tab stop: the active one while its row and column exist, else the first day cell (the first row header without columns).
   *
   * @type {Signal<ActiveCell | null>}
   * @readonly
   */
  protected readonly tabStop: Signal<ActiveCell | null> = computed(() => {
    const rows: readonly CwHeatGridRow<T>[] = this.rows();
    const keys: string[] = this.columnKeys();
    const active: ActiveCell | null = this.active();
    if (active && rows.some((row) => row.key === active.row) && keys.includes(active.col)) {
      return active;
    }
    const first: CwHeatGridRow<T> | undefined = rows.at(0);
    return first ? { row: first.key, col: this.columns().at(0)?.key ?? HEADER_COL } : null;
  });

  /**
   * Property columnKeys
   *
   * @description
   * Keys of the navigable columns: the row header, the columns, the total.
   *
   * @type {Signal<string[]>}
   * @readonly
   */
  private readonly columnKeys: Signal<string[]> = computed(() => [
    HEADER_COL,
    ...this.columns().map((column) => column.key),
    TOTAL_COL,
  ]);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Keeps the controls of inactive cells out of the tab order: the grid has a single tab stop.
   *
   * @constructor
   */
  public constructor() {
    effect(() => {
      const rows: readonly CwHeatGridRow<T>[] = this.rows();
      untracked(() => {
        if (this.moveRows && this.moveRows !== rows) this.endMove(null);
      });
    });
    afterRenderEffect({
      write: () => {
        this.view();
        const stop: ActiveCell | null = this.tabStop();
        const table: HTMLTableElement | undefined = this.tableRef()?.nativeElement;
        if (!table) return;
        for (const cell of Array.from(table.querySelectorAll<HTMLElement>('[data-cw-cell]'))) {
          const active: boolean =
            !!stop &&
            cell.dataset['cwCol'] === stop.col &&
            cell.closest<HTMLElement>('[data-cw-row]')?.dataset['cwRow'] === stop.row;
          for (const control of Array.from(cell.querySelectorAll<HTMLElement>(FOCUSABLE))) {
            if (!control.hasAttribute('data-cw-tabindex')) {
              control.setAttribute('data-cw-tabindex', control.getAttribute('tabindex') ?? '');
            }
            const original: string = control.getAttribute('data-cw-tabindex') ?? '';
            if (!active) control.setAttribute('tabindex', '-1');
            else if (original === '') control.removeAttribute('tabindex');
            else control.setAttribute('tabindex', original);
          }
        }
      },
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method isTabStop
   *
   * @description
   * Whether a cell holds the grid's tab stop.
   *
   * @param {string} row - Row key.
   * @param {string} col - Column key.
   * @returns {boolean} Whether the cell is the tab stop.
   */
  protected isTabStop(row: string, col: string): boolean {
    const stop: ActiveCell | null = this.tabStop();
    return stop?.row === row && stop.col === col;
  }

  /**
   * Method isOpen
   *
   * @description
   * Whether the popover of a cell is open.
   *
   * @param {string} row - Row key.
   * @param {string} col - Column key.
   * @returns {boolean} Whether the cell's popover is open.
   */
  protected isOpen(row: string, col: string): boolean {
    const open: ActiveCell | null = this.openCell();
    return this.popoverOpen() && open?.row === row && open.col === col;
  }

  /**
   * Method cellClasses
   *
   * @description
   * Builds classes for a day cell: its border (thicker at a group start), the `accent` veil of the current column (mockup `App.dc.html`, the workload view) and the open state.
   *
   * @param {CwHeatGridColumn} column - Column of the cell.
   * @returns {string} Classes for the cell.
   */
  protected cellClasses(column: CwHeatGridColumn): string {
    return `${CELL} w-28 min-w-28 cursor-pointer scroll-ms-36 p-1.5 align-top transition-colors hover:bg-accent data-[state=open]:bg-selected data-drop-target:bg-selected motion-reduce:transition-none md:scroll-ms-52 @min-[34rem]/heat-grid:scroll-me-48 ${
      column.groupStart ? 'border-s-2' : 'border-s'
    }${column.current ? ' bg-accent' : ''}`;
  }

  /**
   * Method headClasses
   *
   * @description
   * Builds classes for a column header.
   *
   * @param {CwHeatGridColumn} column - Column of the header.
   * @returns {string} Classes for the header.
   */
  protected headClasses(column: CwHeatGridColumn): string {
    return `sticky top-0 z-20 w-28 min-w-28 border-b bg-background py-1.5 font-normal ${
      column.groupStart ? 'border-s-2' : 'border-s'
    }`;
  }

  /**
   * Method itemContext
   *
   * @description
   * Builds the context of the item template.
   *
   * @param {T} item - Item to draw.
   * @param {CwHeatGridRow<T>} row - Row of the cell.
   * @param {CwHeatGridColumn} column - Column of the cell.
   * @param {'cell' | 'popover'} placement - Where the item is drawn.
   * @returns {CwHeatGridItemContext<T>} Template context.
   */
  protected itemContext(
    item: T,
    row: CwHeatGridRow<T>,
    column: CwHeatGridColumn,
    placement: 'cell' | 'popover',
  ): CwHeatGridItemContext<T> {
    const context: CwHeatGridItemContext<T> = { $implicit: item, item, row, column, placement };
    return this.dragItems() && this.itemDraggable()(item, { row, column })
      ? {
          ...context,
          move: (): void => {
            this.startMove(item, row, column);
          },
        }
      : context;
  }

  /**
   * Method startMove
   *
   * @description
   * Starts a keyboard move of an item out of its cell: closes the popover, focuses the item's cell
   * and announces how to go on.
   *
   * @param {T} item - The item to move.
   * @param {CwHeatGridRow<T>} row - Row of its cell.
   * @param {CwHeatGridColumn} column - Column of its cell.
   */
  private startMove(item: T, row: CwHeatGridRow<T>, column: CwHeatGridColumn): void {
    if (!this.dragItems() || !this.itemDraggable()(item, { row, column })) return;
    if (this.popoverOpen()) this.popover().close();
    this.moveRows = this.rows();
    this.keyboardMove.set({ item, source: { row, column } });
    this.dropTarget.set(null);
    this.focusCell({ row: row.key, col: column.key });
    void this.announcer.announce(
      this.copy().moveStart ?? CW_HEAT_GRID_LABELS.moveStart ?? '',
      'polite',
    );
  }

  /**
   * Method endMove
   *
   * @description
   * Ends a keyboard move: drops the item on the active cell (`itemDrop`) or cancels it, then
   * announces the outcome.
   *
   * @param {ActiveCell | null} target - Day cell to drop on, or null to cancel.
   */
  private endMove(target: ActiveCell | null): void {
    const move: { readonly item: T; readonly source: CwHeatGridCellRef<T> } | null =
      this.keyboardMove();
    if (!move) return;
    const rowsChanged: boolean = this.moveRows !== this.rows();
    this.moveRows = null;
    this.keyboardMove.set(null);
    this.dropTarget.set(null);
    const row: CwHeatGridRow<T> | undefined = this.rows().find(
      (entry) => entry.key === target?.row,
    );
    const column: CwHeatGridColumn | undefined = this.columns().find(
      (entry) => entry.key === target?.col,
    );
    const copy: CwHeatGridLabels = this.copy();
    if (
      !row ||
      !column ||
      rowsChanged ||
      !this.dragItems() ||
      !this.itemDraggable()(move.item, move.source) ||
      (row.key === move.source.row.key && column.key === move.source.column.key)
    ) {
      void this.announcer.announce(
        copy.moveCancel ?? CW_HEAT_GRID_LABELS.moveCancel ?? '',
        'polite',
      );
      return;
    }
    this.itemDrop.emit({ item: move.item, source: move.source, target: { row, column } });
    const done: (row: string, column: string) => string =
      copy.moveDone ?? CW_HEAT_GRID_LABELS.moveDone ?? ((): string => '');
    void this.announcer.announce(done(row.label, column.label), 'polite');
  }

  /**
   * Method onFocusout
   *
   * @description
   * Cancels a keyboard move when the focus leaves the grid.
   *
   * @param {FocusEvent} event - Focus leaving an element of the grid.
   */
  protected onFocusout(event: FocusEvent): void {
    if (!this.keyboardMove()) return;
    const next: EventTarget | null = event.relatedTarget;
    const table: HTMLTableElement | undefined = this.tableRef()?.nativeElement;
    if (next instanceof Node && table?.contains(next)) return;
    this.endMove(null);
  }

  /**
   * Method isDropTarget
   *
   * @description
   * Whether a dragged chip is over this cell, which is tinted with its row header.
   *
   * @param {string} row - Row key.
   * @param {string} col - Column key.
   * @returns {boolean} Whether the cell is the current drop target.
   */
  protected isDropTarget(row: string, col: string): boolean {
    const target: { readonly row: string; readonly col: string } | null = this.dropTarget();
    return target !== null && target.row === row && target.col === col;
  }

  /**
   * Method onDropEnter
   *
   * @description
   * Marks the cell a dragged chip enters as the drop target, unless it is the chip's own cell.
   *
   * @param {CdkDragEnter<CwHeatGridCellRef<T>>} event - Entry of the CDK.
   */
  protected onDropEnter(event: CdkDragEnter<CwHeatGridCellRef<T>>): void {
    const cell: CwHeatGridCellRef<T> = event.container.data;
    this.dropTarget.set(
      event.item.dropContainer === event.container
        ? null
        : { row: cell.row.key, col: cell.column.key },
    );
  }

  /**
   * Method onDropExit
   *
   * @description
   * Clears the drop target when the dragged chip leaves it.
   *
   * @param {CwHeatGridCellRef<T>} cell - The cell left.
   */
  protected onDropExit(cell: CwHeatGridCellRef<T>): void {
    if (this.isDropTarget(cell.row.key, cell.column.key)) this.dropTarget.set(null);
  }

  /**
   * Method onDrop
   *
   * @description
   * Emits `itemDrop` when a chip is dropped on another cell. A drop on its own cell, or a release
   * outside every cell (the CDK then reports the last cell entered, with the pointer elsewhere), is
   * ignored.
   *
   * @param {CdkDragDrop<CwHeatGridCellRef<T>, CwHeatGridCellRef<T>, T>} event - Drop of the CDK.
   */
  protected onDrop(event: CdkDragDrop<CwHeatGridCellRef<T>, CwHeatGridCellRef<T>, T>): void {
    this.dropTarget.set(null);
    if (
      !event.isPointerOverContainer ||
      event.previousContainer === event.container ||
      !this.dragItems() ||
      !this.itemDraggable()(event.item.data, event.previousContainer.data)
    )
      return;
    this.itemDrop.emit({
      item: event.item.data,
      source: event.previousContainer.data,
      target: event.container.data,
    });
  }

  /**
   * Method onCellClick
   *
   * @description
   * Opens or closes the popover of a day cell on a click outside its own controls (the “+n” button counts as the cell).
   *
   * @param {MouseEvent} event - Click inside the cell.
   * @param {RowView<T>} row - Row of the cell.
   * @param {CellView<T>} cell - The cell.
   */
  protected onCellClick(event: MouseEvent, row: RowView<T>, cell: CellView<T>): void {
    const target: Element | null = event.target instanceof Element ? event.target : null;
    const control: Element | null | undefined = target?.closest(FOCUSABLE);
    const element: HTMLElement = event.currentTarget as HTMLElement;
    // A chip handles its own click (open the item); the cell itself has a tabindex.
    if (control && control !== element && !control.hasAttribute('data-cw-heat-more')) return;
    this.toggle(element, row, cell);
  }

  /**
   * Method onFocusin
   *
   * @description
   * Moves the tab stop to the cell receiving focus.
   *
   * @param {FocusEvent} event - Focus event inside the grid.
   */
  protected onFocusin(event: FocusEvent): void {
    const cell: HTMLElement | null =
      event.target instanceof Element ? event.target.closest<HTMLElement>('[data-cw-cell]') : null;
    const row: string | undefined = cell?.closest<HTMLElement>('[data-cw-row]')?.dataset['cwRow'];
    const col: string | undefined = cell?.dataset['cwCol'];
    if (row === undefined || col === undefined) return;
    const active: ActiveCell | null = this.active();
    if (active?.row !== row || active.col !== col) this.active.set({ row, col });
  }

  /**
   * Method onKeydown
   *
   * @description
   * Moves between the cells with the arrows, Home and End; opens a day cell's popover with Enter or Space.
   *
   * @param {KeyboardEvent} event - Keyboard event inside the grid.
   */
  protected onKeydown(event: KeyboardEvent): void {
    const target: HTMLElement | null = event.target instanceof HTMLElement ? event.target : null;
    const cell: HTMLElement | null | undefined = target?.closest<HTMLElement>('[data-cw-cell]');
    if (!target || !cell) return;
    if (target.closest(EDITABLE)) return;
    const rowKey: string = cell.closest<HTMLElement>('[data-cw-row]')?.dataset['cwRow'] ?? '';
    const colKey: string = cell.dataset['cwCol'] ?? '';
    if (this.keyboardMove() && this.onMoveKey(event, rowKey, colKey)) return;
    if ((event.key === 'Enter' || event.key === ' ') && target === cell) {
      const row: RowView<T> | undefined = this.view().find((entry) => entry.row.key === rowKey);
      const day: CellView<T> | undefined = row?.cells.find((entry) => entry.column.key === colKey);
      if (!row || !day) return;
      event.preventDefault();
      this.toggle(cell, row, day);
      return;
    }
    const next: ActiveCell | null = this.nextCell(event, rowKey, colKey);
    if (!next) return;
    event.preventDefault();
    this.focusCell(next);
    const move: { readonly item: T; readonly source: CwHeatGridCellRef<T> } | null =
      this.keyboardMove();
    if (move) {
      const day: boolean = this.columns().some((column) => column.key === next.col);
      const source: boolean =
        next.row === move.source.row.key && next.col === move.source.column.key;
      this.dropTarget.set(day && !source ? next : null);
    }
  }

  /**
   * Method onMoveKey
   *
   * @description
   * Handles Enter, Space and Escape during a keyboard move: Enter or Space drops on the active day
   * cell (on the item's own cell it cancels), Escape cancels; the arrows keep navigating.
   *
   * @param {KeyboardEvent} event - Keyboard event inside the grid.
   * @param {string} rowKey - Row of the focused cell.
   * @param {string} colKey - Column of the focused cell.
   * @returns {boolean} Whether the key was handled.
   */
  private onMoveKey(event: KeyboardEvent, rowKey: string, colKey: string): boolean {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      const source: CwHeatGridCellRef<T> | undefined = this.keyboardMove()?.source;
      this.endMove(null);
      if (source) this.focusCell({ row: source.row.key, col: source.column.key });
      return true;
    }
    if (event.key !== 'Enter' && event.key !== ' ') return false;
    event.preventDefault();
    event.stopPropagation();
    // A row header or a total is not a target: the move goes on.
    if (!this.columns().some((column) => column.key === colKey)) return true;
    this.endMove({ row: rowKey, col: colKey });
    return true;
  }

  /**
   * Method focusCell
   *
   * @description
   * Gives the tab stop and the focus to a cell, scrolled into view.
   *
   * @param {ActiveCell} next - The cell.
   */
  private focusCell(next: ActiveCell): void {
    this.active.set(next);
    const table: HTMLTableElement | undefined = this.tableRef()?.nativeElement;
    const element: HTMLElement | null | undefined = table?.querySelector<HTMLElement>(
      `[data-cw-row="${CSS.escape(next.row)}"] [data-cw-col="${CSS.escape(next.col)}"]`,
    );
    element?.focus({ preventScroll: true });
    if (element && 'scrollIntoView' in element) {
      element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (next.col !== HEADER_COL && next.col !== TOTAL_COL) this.revealFocusedDay(element);
    }
  }

  /**
   * Method revealFocusedDay
   *
   * @description
   * Keeps the focused day visible between the frozen columns. The browser's scroll-into-view
   * calculation includes the portions of the scrollport covered by the sticky cells.
   *
   * @param {HTMLElement} cell - Focused date cell after scrolling it into the scrollport.
   */
  private revealFocusedDay(cell: HTMLElement): void {
    const row: HTMLElement | null = cell.parentElement;
    const viewport: HTMLElement | null = this.tableRef()?.nativeElement.parentElement ?? null;
    const view: Window | null = cell.ownerDocument.defaultView;
    if (!row || !viewport || !view || typeof viewport.scrollBy !== 'function') return;
    const bounds: DOMRect = viewport.getBoundingClientRect();
    const day: DOMRect = cell.getBoundingClientRect();
    const rtl: boolean = view.getComputedStyle(row).direction === 'rtl';
    const left: Element | null = rtl ? row.lastElementChild : row.firstElementChild;
    const right: Element | null = rtl ? row.firstElementChild : row.lastElementChild;
    const min: number =
      left && view.getComputedStyle(left).position === 'sticky'
        ? left.getBoundingClientRect().right
        : bounds.left;
    const max: number =
      right && view.getComputedStyle(right).position === 'sticky'
        ? right.getBoundingClientRect().left
        : bounds.right;
    if (day.left < min) viewport.scrollBy({ left: day.left - min });
    else if (day.right > max) viewport.scrollBy({ left: day.right - max });
  }

  /**
   * Method onPopoverOpenChange
   *
   * @description
   * Follows the open state of the popover; once it closes (Escape, outside click, Tab out), gives the focus back to its cell when the focus was left nowhere, since the popover is anchored inside the cell.
   *
   * @param {boolean} open - New open state of the popover.
   */
  protected onPopoverOpenChange(open: boolean): void {
    this.popoverOpen.set(open);
    if (open) return;
    const cell: HTMLElement | null = this.openElement;
    afterNextRender(
      () => {
        const active: Element | null = cell?.ownerDocument.activeElement ?? null;
        if (cell?.isConnected && (active === null || active === cell.ownerDocument.body)) {
          cell.focus();
        }
      },
      { injector: this.injector },
    );
  }

  /**
   * Method nextCell
   *
   * @description
   * Resolves the cell a navigation key moves to, `null` for another key.
   *
   * @param {KeyboardEvent} event - Keyboard event.
   * @param {string} rowKey - Current row key.
   * @param {string} colKey - Current column key.
   * @returns {ActiveCell | null} Target cell, or null when the key does not navigate.
   */
  private nextCell(event: KeyboardEvent, rowKey: string, colKey: string): ActiveCell | null {
    const rows: string[] = this.rows().map((row) => row.key);
    const cols: string[] = this.columnKeys();
    const rowIndex: number = rows.indexOf(rowKey);
    const colIndex: number = cols.indexOf(colKey);
    if (rowIndex < 0 || colIndex < 0 || event.altKey) return null;
    const ctrl: boolean = event.ctrlKey || event.metaKey;
    const rtl: boolean = getComputedStyle(event.target as Element).direction === 'rtl';
    let row: number = rowIndex;
    let col: number = colIndex;
    switch (event.key) {
      case 'ArrowDown':
        row += 1;
        break;
      case 'ArrowUp':
        row -= 1;
        break;
      case 'ArrowRight':
        col += rtl ? -1 : 1;
        break;
      case 'ArrowLeft':
        col += rtl ? 1 : -1;
        break;
      case 'Home':
        col = 0;
        if (ctrl) row = 0;
        break;
      case 'End':
        col = cols.length - 1;
        if (ctrl) row = rows.length - 1;
        break;
      default:
        return null;
    }
    row = Math.max(0, Math.min(rows.length - 1, row));
    col = Math.max(0, Math.min(cols.length - 1, col));
    return { row: rows[row], col: cols[col] };
  }

  /**
   * Method toggle
   *
   * @description
   * Opens the popover against a day cell, or closes it when that cell's popover is open.
   *
   * @param {HTMLElement} element - The cell element anchoring the popover.
   * @param {RowView<T>} row - Row of the cell.
   * @param {CellView<T>} cell - The cell.
   */
  private toggle(element: HTMLElement, row: RowView<T>, cell: CellView<T>): void {
    const popover: CwPopover = this.popover();
    // The panel is inserted next to its anchor: anchored inside the cell, it stays out of the row,
    // which may only hold cells.
    const anchor: HTMLElement =
      element.querySelector<HTMLElement>('[data-cw-heat-anchor]') ?? element;
    const opening: boolean = !popover.isOpenFrom(anchor);
    this.active.set({ row: row.row.key, col: cell.column.key });
    if (opening) {
      this.openCell.set({ row: row.row.key, col: cell.column.key });
      this.openElement = element;
    }
    popover.toggle(anchor);
    if (opening) this.cellOpen.emit({ row: row.row, column: cell.column, cell: cell.cell });
  }

  /**
   * Method levelOf
   *
   * @description
   * Load level of a value against a capacity.
   *
   * @param {number} value - Load.
   * @param {number | null} capacity - Capacity, `null` without one.
   * @returns {CwHeatGridLevel} The level.
   */
  private levelOf(value: number, capacity: number | null): CwHeatGridLevel {
    if (value <= 0) return 'none';
    if (capacity === null || capacity <= 0) return capacity === null ? 'neutral' : 'over';
    const ratio: number = value / capacity;
    if (ratio > 1) return 'over';
    return ratio > this.high() ? 'high' : 'available';
  }
  // #endregion
}
