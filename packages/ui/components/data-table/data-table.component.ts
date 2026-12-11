import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  contentChild,
  contentChildren,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  numberAttribute,
  output,
  signal,
  untracked,
  type TemplateRef,
  viewChild,
  type InputSignalWithTransform,
  type InputSignal,
  type ModelSignal,
  type OutputEmitterRef,
  type OutputRefSubscription,
  type WritableSignal,
  type Signal,
} from '@angular/core';
import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { CdkDrag, type CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import type { ConnectedPosition } from '@angular/cdk/overlay';
import { CwAlert, CwAlertActions, CwAlertTitle } from '@cadenway/ui/components/alert';
import { CwButton } from '@cadenway/ui/components/button';
import { CwCheckbox } from '@cadenway/ui/components/checkbox';
import {
  CwRipple,
  ɵFOCUS,
  ɵFOCUS_INSET,
  ɵLOCALE,
  ɵclaimContextMenuHold,
  ɵperLocale,
  ɵprefersReducedMotion,
} from '@cadenway/ui/core';
import { CwEmpty, CwEmptyHeader, CwEmptyTitle } from '@cadenway/ui/components/empty';
import type { CwMenu, CwMenuFocus, CwMenuPoint } from '@cadenway/ui/components/menu';
import { CwSkeleton } from '@cadenway/ui/components/skeleton';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorArrowDownBold,
  phosphorArrowUpBold,
  phosphorArrowsDownUpBold,
  phosphorCaretDownBold,
  phosphorPlusBold,
} from '@ng-icons/phosphor-icons/bold';

import { CwDataTableBulkBar } from './data-table-bulk-bar/data-table-bulk-bar.component';
import { CwDataTableColumn } from './data-table-column/data-table-column.component';
import { CwDataTableEmpty } from './data-table-empty/data-table-empty.directive';
import { tableFoldChanges, type TableFoldGroup } from './data-table-fold-groups';
import { measureTableFold, TableFoldMotion, type TableFoldFrame } from './data-table-fold-motion';
import { CwDataTableGroup } from './data-table-group/data-table-group.directive';
import { CwDataTablePagination } from './data-table-pagination/data-table-pagination.component';
import { DATA_TABLE_TEXTS } from './data-table-texts.token';
import { CW_DATA_TABLE_PAGE_SIZES, CW_DATA_TABLE_TEXTS } from './data-table.constants';
import { ɵCW_DATA_TABLE, type ɵCwDataTableContext } from './data-table.token';
import type {
  CwBulkAction,
  CwBulkActionEvent,
  CwCellContext,
  CwCellEditEvent,
  CwCellEditorContext,
  CwColumnAlign,
  CwColumnDef,
  CwColumnResizeEvent,
  CwDataTableDensity,
  CwDataTableEditTrigger,
  CwDataTablePhoneLayout,
  CwDataTableSelection,
  CwDataTableTexts,
  CwDataTableProvidedTexts,
  CwFooterCellContext,
  CwGroupContext,
  CwGroupDef,
  CwHeaderCellContext,
  CwSort,
  CwSortDirection,
} from './data-table.types';

/**
 * Interface ResolvedColumn
 *
 * @description
 * A column with every field settled and its templates.
 */
interface ResolvedColumn<T> {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Stable key identifying the column or group.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property header
   *
   * @description
   * Displayed column header.
   *
   * @type {string}
   * @readonly
   */
  readonly header: string;

  /**
   * Property headerHidden
   *
   * @description
   * Whether the header is visually hidden.
   *
   * @type {boolean}
   * @readonly
   */
  readonly headerHidden: boolean;

  /**
   * Property headerTitle
   *
   * @description
   * Advisory `title` of the header, or null without one.
   *
   * @type {string | null}
   * @readonly
   */
  readonly headerTitle: string | null;

  /**
   * Property width
   *
   * @description
   * Column width in pixels.
   *
   * @type {number | undefined}
   * @readonly
   */
  readonly width: number | undefined;

  /**
   * Property minWidth
   *
   * @description
   * Minimum column width in pixels.
   *
   * @type {number}
   * @readonly
   */
  readonly minWidth: number;

  /**
   * Property maxWidth
   *
   * @description
   * Maximum column width in pixels.
   *
   * @type {number}
   * @readonly
   */
  readonly maxWidth: number;

  /**
   * Property align
   *
   * @description
   * Horizontal alignment of the column.
   *
   * @type {CwColumnAlign}
   * @readonly
   */
  readonly align: CwColumnAlign;

  /**
   * Property sortable
   *
   * @description
   * Whether the column can be sorted.
   *
   * @type {boolean}
   * @readonly
   */
  readonly sortable: boolean;

  /**
   * Property resizable
   *
   * @description
   * Whether the column can be resized.
   *
   * @type {boolean}
   * @readonly
   */
  readonly resizable: boolean;

  /**
   * Property hideable
   *
   * @description
   * Whether the column can be hidden.
   *
   * @type {boolean}
   * @readonly
   */
  readonly hideable: boolean;

  /**
   * Property editable
   *
   * @description
   * Whether the column has an editor.
   *
   * @type {boolean}
   * @readonly
   */
  readonly editable: boolean;

  /**
   * Property value
   *
   * @description
   * Function reading a cell value.
   *
   * @type {(row: T) => unknown}
   * @readonly
   */
  readonly value: (row: T) => unknown;

  /**
   * Property cell
   *
   * @description
   * Projected cell template, when present.
   *
   * @type {TemplateRef<CwCellContext<T>> | undefined}
   * @readonly
   */
  readonly cell: TemplateRef<CwCellContext<T>> | undefined;

  /**
   * Property editor
   *
   * @description
   * Projected editor template, when present.
   *
   * @type {TemplateRef<CwCellEditorContext<T>> | undefined}
   * @readonly
   */
  readonly editor: TemplateRef<CwCellEditorContext<T>> | undefined;

  /**
   * Property footer
   *
   * @description
   * Aggregate function of the footer cell, when given.
   *
   * @type {((rows: readonly T[]) => unknown) | undefined}
   * @readonly
   */
  readonly footer: ((rows: readonly T[]) => unknown) | undefined;

  /**
   * Property footerCell
   *
   * @description
   * Projected footer cell template, when present.
   *
   * @type {TemplateRef<CwFooterCellContext<T>> | undefined}
   * @readonly
   */
  readonly footerCell: TemplateRef<CwFooterCellContext<T>> | undefined;

  /**
   * Property headerCell
   *
   * @description
   * Projected header label template, when present.
   *
   * @type {TemplateRef<CwHeaderCellContext> | undefined}
   * @readonly
   */
  readonly headerCell: TemplateRef<CwHeaderCellContext> | undefined;
  // #endregion
}

/**
 * Interface RowEntry
 *
 * @description
 * A rendered row: the data, its id and its position in the grid (`aria-rowindex`).
 */
interface RowEntry<T> {
  // #region Properties
  /**
   * Property row
   *
   * @description
   * Source row or row key.
   *
   * @type {T}
   * @readonly
   */
  readonly row: T;

  /**
   * Property id
   *
   * @description
   * Stable row identifier.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property key
   *
   * @description
   * Stable key identifying the column or group.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property rowIndex
   *
   * @description
   * One-based ARIA row index.
   *
   * @type {number}
   * @readonly
   */
  readonly rowIndex: number;
  // #endregion
}

/**
 * Interface GroupEntry
 *
 * @description
 * A rendered group: its row, then its rows unless folded. Without `groupBy`, one headless group.
 */
interface GroupEntry<T> {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Stable key identifying the column or group.
   *
   * @type {string | null}
   * @readonly
   */
  readonly key: string | null;

  /**
   * Property rowKey
   *
   * @description
   * Grid key for the group row.
   *
   * @type {string}
   * @readonly
   */
  readonly rowKey: string;

  /**
   * Property label
   *
   * @description
   * Displayed group label.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property count
   *
   * @description
   * Number of rows in the group.
   *
   * @type {number}
   * @readonly
   */
  readonly count: number;

  /**
   * Property collapsed
   *
   * @description
   * Whether the group is folded.
   *
   * @type {boolean}
   * @readonly
   */
  readonly collapsed: boolean;

  /**
   * Property rowIndex
   *
   * @description
   * One-based ARIA row index.
   *
   * @type {number}
   * @readonly
   */
  readonly rowIndex: number;

  /**
   * Property rows
   *
   * @description
   * Rows belonging to the group.
   *
   * @type {readonly RowEntry<T>[]}
   * @readonly
   */
  readonly rows: readonly RowEntry<T>[];

  /**
   * Property addKey
   *
   * @description
   * Grid key of the trailing add row (`a:` and the group value).
   *
   * @type {string}
   * @readonly
   */
  readonly addKey: string;

  /**
   * Property addIndex
   *
   * @description
   * One-based `aria-rowindex` of the trailing add row; 0 when the group shows none (no `addRow`,
   * a read-only table or a folded group).
   *
   * @type {number}
   * @readonly
   */
  readonly addIndex: number;
  // #endregion
}

/**
 * Interface EditState
 *
 * @description
 * The open editor; `session` invalidates a late `commit` from an editor already closed.
 */
interface EditState {
  // #region Properties
  /**
   * Property rowId
   *
   * @description
   * Identifier of the edited row.
   *
   * @type {string}
   * @readonly
   */
  readonly rowId: string;

  /**
   * Property key
   *
   * @description
   * Stable key identifying the column or group.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property session
   *
   * @description
   * Editor session identifier.
   *
   * @type {number}
   * @readonly
   */
  readonly session: number;
  // #endregion
}

/**
 * Interface ResizeState
 *
 * @description
 * The handle being dragged; `guide` is the x position of the full-height line.
 */
interface ResizeState {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Stable key identifying the column or group.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property width
   *
   * @description
   * Column width in pixels.
   *
   * @type {number}
   * @readonly
   */
  readonly width: number;

  /**
   * Property startX
   *
   * @description
   * Pointer position at the start of resizing.
   *
   * @type {number}
   * @readonly
   */
  readonly startX: number;

  /**
   * Property startWidth
   *
   * @description
   * Column width at the start of resizing.
   *
   * @type {number}
   * @readonly
   */
  readonly startWidth: number;

  /**
   * Property guide
   *
   * @description
   * Horizontal position of the resize guide.
   *
   * @type {number}
   * @readonly
   */
  readonly guide: number;
  // #endregion
}

/**
 * Interface ActiveCell
 *
 * @description
 * Where the roving tab stop is: a row key (`h`, `g:…`, `r:…`, `banner`, `state`) and a column key.
 */
interface ActiveCell {
  // #region Properties
  /**
   * Property row
   *
   * @description
   * Source row or row key.
   *
   * @type {string}
   * @readonly
   */
  readonly row: string;

  /**
   * Property col
   *
   * @description
   * Key of the active column.
   *
   * @type {string}
   * @readonly
   */
  readonly col: string;
  // #endregion
}

/**
 * Interface PinnedLayout
 *
 * @description
 * Where the pinned columns of `stickyColumns` sit.
 */
interface PinnedLayout {
  // #region Properties
  /**
   * Property left
   *
   * @description
   * Left offset in pixels of each pinned column, by column key (the selection column included).
   *
   * @type {ReadonlyMap<string, number>}
   * @readonly
   */
  readonly left: ReadonlyMap<string, number>;

  /**
   * Property last
   *
   * @description
   * Key of the last pinned column, which ends with a vertical line; null when none is pinned.
   *
   * @type {string | null}
   * @readonly
   */
  readonly last: string | null;

  /**
   * Property width
   *
   * @description
   * Total width of the pinned columns in pixels, the room a focused cell scrolls clear of.
   *
   * @type {number}
   * @readonly
   */
  readonly width: number;
  // #endregion
}

/**
 * Constant SELECT
 *
 * @description
 * Key of the selection column, in `data-cw-col`.
 *
 * @type {string}
 */
const SELECT: string = '__select';
/**
 * Constant HEADER_HEIGHT
 *
 * @description
 * Desktop sticky header height in pixels, matching the h-9 header row.
 *
 * @type {number}
 */
const HEADER_HEIGHT: number = 36;

/**
 * Constant HEADER
 *
 * @description
 * Key of the header row.
 *
 * @type {string}
 */
const HEADER: string = 'h';

/**
 * Constant FOOTER
 *
 * @description
 * Key of the footer row, in `data-cw-row`.
 *
 * @type {string}
 */
const FOOTER: string = 'footer';

/**
 * Constant FOOTER_HEIGHT
 *
 * @description
 * Height of the sticky footer row in pixels (h-9), kept clear when a cell scrolls into view.
 *
 * @type {number}
 */
const FOOTER_HEIGHT: number = 36;

/* ContextMenu sheet, "Position": the row menu's top-left corner sits on the point, flipped up or
   left when there is no room, as `[cwContextMenuTriggerFor]` places it. */
/**
 * Constant MENU_POSITIONS
 *
 * @description
 * Overlay positions of the row context menu, anchored to a point.
 *
 * @type {readonly ConnectedPosition[]}
 */
const MENU_POSITIONS: readonly ConnectedPosition[] = [
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'top' },
  { originX: 'start', originY: 'top', overlayX: 'end', overlayY: 'top' },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom' },
  { originX: 'start', originY: 'top', overlayX: 'end', overlayY: 'bottom' },
];

/**
 * Constant LONG_PRESS
 *
 * @description
 * Touch hold, in milliseconds, that opens the row context menu (ContextMenu sheet, states).
 *
 * @type {number}
 */
const LONG_PRESS: number = 500;

/**
 * Constant LONG_PRESS_SLOP
 *
 * @description
 * Pointer movement in pixels that cancels a long press.
 *
 * @type {number}
 */
const LONG_PRESS_SLOP: number = 8;

/* After Shift + F10, the Menu key or a long press the browser fires its own `contextmenu`: it is
   swallowed for this long so the row menu does not reopen at another point. */
/**
 * Constant SWALLOW_AFTER_OPEN
 *
 * @description
 * Interval in milliseconds during which the native `contextmenu` that follows an opening is ignored.
 *
 * @type {number}
 */
const SWALLOW_AFTER_OPEN: number = 800;
/**
 * Constant DEFAULT_MIN_WIDTH
 *
 * @description
 * Default minimum column width in pixels.
 *
 * @type {64}
 */
const DEFAULT_MIN_WIDTH: 64 = 64;
/**
 * Constant DEFAULT_MAX_WIDTH
 *
 * @description
 * Default maximum column width in pixels.
 *
 * @type {480}
 */
const DEFAULT_MAX_WIDTH: 480 = 480;
/* Sheet DataTableComplete, "Columns": ← → by 8 px, Shift + arrow by 32 px. */
/**
 * Constant RESIZE_STEP
 *
 * @description
 * Column resize step in pixels.
 *
 * @type {8}
 */
const RESIZE_STEP: 8 = 8;
/**
 * Constant RESIZE_STEP_LARGE
 *
 * @description
 * Large column resize step in pixels.
 *
 * @type {32}
 */
const RESIZE_STEP_LARGE: 32 = 32;
/* Page Up / Page Down move "one view height"; ten rows of 36 px are about one. */
/**
 * Constant PAGE_STEP
 *
 * @description
 * Number of rows moved by a page navigation key.
 *
 * @type {10}
 */
const PAGE_STEP: 10 = 10;
/* Sheet DataTableComplete, "Loading": eight rows. */
/**
 * Constant SKELETON_ROWS
 *
 * @description
 * Indices of loading skeleton rows.
 *
 * @type {number[]}
 */
const SKELETON_ROWS: number[] = [0, 1, 2, 3, 4, 5, 6, 7];

/**
 * Constant FOCUSABLE
 *
 * @description
 * Selector for focusable controls in a cell.
 *
 * @type {"a[href], button, input, select, textarea, [tabindex], [contenteditable=\"true\"]"}
 */
const FOCUSABLE: 'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]' =
  'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]';
/* Targets that own their arrow keys: the grid leaves them alone. */
/**
 * Constant OWNS_KEYS
 *
 * @description
 * Selector for controls that handle their own navigation keys.
 *
 * @type {"input, textarea, select, [contenteditable=\"true\"], [role=\"combobox\"], [role=\"listbox\"], [role=\"menu\"], [role=\"slider\"], [role=\"spinbutton\"], [role=\"separator\"]"}
 */
const OWNS_KEYS: 'input, textarea, select, [contenteditable="true"], [role="combobox"], [role="listbox"], [role="menu"], [role="slider"], [role="spinbutton"], [role="separator"]' =
  'input, textarea, select, [contenteditable="true"], [role="combobox"], [role="listbox"], [role="menu"], [role="slider"], [role="spinbutton"], [role="separator"]';
/**
 * Constant INTERACTIVE
 *
 * @description
 * Selector for interactive row content.
 *
 * @type {"a, button, input, select, textarea, label, [role=\"checkbox\"], [tabindex]"}
 */
const INTERACTIVE: 'a, button, input, select, textarea, label, [role="checkbox"], [tabindex]' =
  'a, button, input, select, textarea, label, [role="checkbox"], [tabindex]';

/**
 * Constant COLLATOR
 *
 * @description
 * Collator of a locale used for local sorting (numbers in text compared by value, case and accents
 * ignored), built once per locale for every table of the page.
 *
 * @type {(locale: string) => Intl.Collator}
 */
const COLLATOR: (locale: string) => Intl.Collator = ɵperLocale(
  (locale: string) => new Intl.Collator(locale, { numeric: true, sensitivity: 'base' }),
);

/* Literal class strings (DataTable and DataTableComplete sheets and previews of the Design System
   artifact), so Tailwind finds them in the compiled package. */
/**
 * Constant ROW_HEIGHTS
 *
 * @description
 * Row height classes by density.
 *
 * @type {Record<CwDataTableDensity, string>}
 */
const ROW_HEIGHTS: Record<CwDataTableDensity, string> = {
  compact: 'h-8',
  default: 'h-9',
  comfortable: 'h-11',
};

/**
 * Constant GROUP_HEIGHTS
 *
 * @description
 * Group row height classes by density.
 *
 * @type {Record<CwDataTableDensity, string>}
 */
const GROUP_HEIGHTS: Record<CwDataTableDensity, string> = {
  compact: 'h-7',
  default: 'h-8',
  comfortable: 'h-9',
};

/**
 * Interface VirtualViewport
 *
 * @description
 * Scroller measurements and mobile estimates in pixels.
 */
interface VirtualViewport {
  // #region Properties
  /**
   * Property top
   *
   * @description
   * Scroll offset.
   *
   * @type {number}
   */
  top: number;

  /**
   * Property height
   *
   * @description
   * Scroller height.
   *
   * @type {number}
   */
  height: number;

  /**
   * Property mobile
   *
   * @description
   * Whether cards are displayed.
   *
   * @type {boolean}
   */
  mobile: boolean;

  /**
   * Property banner
   *
   * @description
   * Selection banner height.
   *
   * @type {number}
   */
  banner: number;
  // #endregion
}

/**
 * Interface VirtualLine
 *
 * @description
 * A navigable body line and its estimated height.
 */
interface VirtualLine<T> {
  // #region Properties
  /**
   * Property group
   *
   * @description
   * Containing group.
   *
   * @type {GroupEntry<T>}
   */
  group: GroupEntry<T>;

  /**
   * Property entry
   *
   * @description
   * Data row, or null for a group header or an add row.
   *
   * @type {RowEntry<T> | null}
   */
  entry: RowEntry<T> | null;

  /**
   * Property kind
   *
   * @description
   * What the line draws: a group header, a data row or the trailing add row of a group.
   *
   * @type {'group' | 'row' | 'add'}
   */
  kind: 'group' | 'row' | 'add';

  /**
   * Property key
   *
   * @description
   * Navigation key.
   *
   * @type {string}
   */
  key: string;

  /**
   * Property height
   *
   * @description
   * Estimated height in pixels.
   *
   * @type {number}
   */
  height: number;
  // #endregion
}

/**
 * Interface VirtualModel
 *
 * @description
 * Ordered lines and their cumulative offsets.
 */
interface VirtualModel<T> {
  // #region Properties
  /**
   * Property lines
   *
   * @description
   * Navigable body lines.
   *
   * @type {VirtualLine<T>[]}
   */
  lines: VirtualLine<T>[];

  /**
   * Property offsets
   *
   * @description
   * Cumulative pixel heights.
   *
   * @type {number[]}
   */
  offsets: number[];
  // #endregion
}

/**
 * Interface VirtualWindow
 *
 * @description
 * Window bounds and spacer heights.
 */
interface VirtualWindow {
  // #region Properties
  /**
   * Property start
   *
   * @description
   * Inclusive first line.
   *
   * @type {number}
   */
  start: number;

  /**
   * Property end
   *
   * @description
   * Exclusive final line.
   *
   * @type {number}
   */
  end: number;

  /**
   * Property top
   *
   * @description
   * Leading spacer height in pixels.
   *
   * @type {number}
   */
  top: number;

  /**
   * Property bottom
   *
   * @description
   * Trailing spacer height in pixels.
   *
   * @type {number}
   */
  bottom: number;
  // #endregion
}

/**
 * Constant VIRTUAL_HEIGHTS
 *
 * @description
 * Pixel estimates must stay in sync with ROW_HEIGHTS and GROUP_HEIGHTS.
 *
 * @type {Record<CwDataTableDensity, { row: number; group: number }>}
 */
const VIRTUAL_HEIGHTS: Record<CwDataTableDensity, { row: number; group: number }> = {
  compact: { row: 32, group: 28 },
  default: { row: 36, group: 32 },
  comfortable: { row: 44, group: 36 },
};

/**
 * Constant ROW
 *
 * @description
 * Classes for data rows, in both phone layouts.
 *
 * @type {string}
 */
const ROW: string =
  'group/row border-b transition-colors hover:bg-accent aria-selected:bg-selected data-[context-menu=open]:bg-selected motion-reduce:transition-none';

/* Under 768 px the `cards` layout turns the table into cards (mockup `styles/app.css`,
   `.cw-cards`): the header row hides, each row wraps its cells, the first data cell takes the
   whole line, the last one goes to the right. The `grid` layout keeps the table rows instead
   (mockup `App.dc.html`, the three-column list on a phone). */
/**
 * Constant ROW_CARD
 *
 * @description
 * Classes turning a data row into a card below 768 px.
 *
 * @type {string}
 */
const ROW_CARD: string =
  'max-md:flex max-md:h-auto max-md:flex-wrap max-md:items-center max-md:gap-x-3 max-md:gap-y-1.5 max-md:p-3';

/**
 * Constant CELL_BASE
 *
 * @description
 * Classes for data cells, in both phone layouts.
 *
 * @type {string}
 */
const CELL_BASE: string = `align-middle overflow-hidden whitespace-nowrap ${ɵFOCUS_INSET}`;

/**
 * Constant CELL
 *
 * @description
 * Classes for data cells of the `cards` phone layout.
 *
 * @type {string}
 */
const CELL: string = `${CELL_BASE} max-md:p-0 max-md:overflow-visible`;

/**
 * Constant ADD_BUTTON
 *
 * @description
 * Classes of the button of a trailing add row (mockup `App.dc.html`, list view: a 28 px muted
 * button with a plus).
 *
 * @type {string}
 */
const ADD_BUTTON: string = `relative isolate flex h-7 items-center gap-1.5 overflow-hidden rounded-md px-2 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:bg-accent hover:text-foreground motion-reduce:transition-none ${ɵFOCUS} [&_ng-icon]:[--ng-icon__size:1rem]`;

/**
 * Constant CELL_ALIGN
 *
 * @description
 * Cell alignment classes.
 *
 * @type {Record<CwColumnAlign, string>}
 */
const CELL_ALIGN: Record<CwColumnAlign, string> = {
  start: 'px-3 text-left',
  end: 'px-3 text-right tabular-nums',
};

/**
 * Constant HEAD
 *
 * @description
 * Classes for column headers.
 *
 * @type {string}
 */
const HEAD: string = `relative px-3 align-middle text-xs font-medium whitespace-nowrap text-muted-foreground ${ɵFOCUS_INSET}`;

/**
 * Constant HEAD_ALIGN
 *
 * @description
 * Header alignment classes.
 *
 * @type {Record<CwColumnAlign, string>}
 */
const HEAD_ALIGN: Record<CwColumnAlign, string> = {
  start: 'text-left',
  end: 'text-right',
};

/**
 * Constant SORT_BUTTON
 *
 * @description
 * Classes for sort buttons.
 *
 * @type {string}
 */
const SORT_BUTTON: string =
  'relative isolate inline-flex h-6 items-center gap-1 overflow-hidden rounded-md px-1.5 text-xs font-medium transition-colors hover:bg-accent hover:text-foreground motion-reduce:transition-none ' +
  `${ɵFOCUS} [&_ng-icon]:[--ng-icon__size:0.875rem]`;

/**
 * Constant SORT_BUTTON_ALIGN
 *
 * @description
 * Sort button classes by alignment.
 *
 * @type {Record<CwColumnAlign, string>}
 */
const SORT_BUTTON_ALIGN: Record<CwColumnAlign, string> = {
  start: '-ml-1.5',
  end: '-mr-1.5 flex-row-reverse',
};

/**
 * Constant SELECT_WIDTH
 *
 * @description
 * Width of the selection column in pixels (`w-10`), the offset of the first pinned data column.
 *
 * @type {40}
 */
const SELECT_WIDTH: 40 = 40;

/**
 * Constant PHONE_PINNED_WIDTH
 *
 * @description
 * Widest a pinned column is drawn on a phone with the `scroll` layout, in pixels (`w-44`).
 *
 * @type {176}
 */
const PHONE_PINNED_WIDTH: 176 = 176;

/* Mockup `App.dc.html`, the sheet view: `border-r border-border` on every header, body and
   footer cell. The last cell drops it against the grid's own border. */
/**
 * Constant CELL_BORDER
 *
 * @description
 * Classes of the right line of a cell with `cellBorders`.
 *
 * @type {string}
 */
const CELL_BORDER: string = 'border-r last:border-r-0';

/**
 * Constant CELL_BORDER_DESKTOP
 *
 * @description
 * Classes of the right line of a cell with `cellBorders` in the `cards` layout, from 768 px up.
 *
 * @type {string}
 */
const CELL_BORDER_DESKTOP: string = 'md:border-r md:last:border-r-0';

/**
 * Constant PINNED_GRID
 *
 * @description
 * A separated grid gives each cell its own border, so the rules scroll with the cells at either
 * axis and meet at the same row and column boundaries. The row marker covers spanning group,
 * banner and add cells while leaving virtual spacers and the height filler free of row rules.
 *
 * @type {string}
 */
const PINNED_GRID: string =
  'border-separate border-spacing-0 [&>thead>tr>th]:border-b [&>thead>tr>th]:border-border [&>tbody>tr.border-b>td]:border-b [&>tbody>tr.border-b>td]:border-border';

/**
 * Constant PINNED_GRID_DESKTOP
 *
 * @description
 * Native grid borders from 768 px up. On phones the card rows draw their own separators.
 *
 * @type {string}
 */
const PINNED_GRID_DESKTOP: string =
  'md:border-separate md:border-spacing-0 md:[&>thead>tr>th]:border-b md:[&>thead>tr>th]:border-border md:[&>tbody>tr.border-b>td]:border-b md:[&>tbody>tr.border-b>td]:border-border';

/**
 * Constant PINNED_GRID_FOOT_RULE
 *
 * @description
 * A single rule across the sticky footer's top. Its opaque backing replaces the preceding row's
 * bottom rule when the rows reach the footer, avoiding two adjacent or overlapping strokes.
 *
 * @type {string}
 */
const PINNED_GRID_FOOT_RULE: string =
  'before:pointer-events-none before:absolute before:inset-x-0 before:-top-px before:border-t before:border-border before:bg-background';

/**
 * Constant PINNED_GRID_FOOT_RULE_DESKTOP
 *
 * @description
 * Sticky footer rule for the desktop grid. The mobile footer has its own row border.
 *
 * @type {string}
 */
const PINNED_GRID_FOOT_RULE_DESKTOP: string =
  'md:before:pointer-events-none md:before:absolute md:before:inset-x-0 md:before:-top-px md:before:border-t md:before:border-border md:before:bg-background';

/* Mockup `App.dc.html`, the sheet's name column: `sticky left-0 z-10 bg-background`. Above the
   scrolled cells of its row; the sticky header and footer groups (`z-10`) stay above it. */
/**
 * Constant PINNED_POSITION
 *
 * @description
 * Position classes of a pinned cell.
 *
 * @type {string}
 */
const PINNED_POSITION: string = 'sticky z-[1]';

/**
 * Constant PINNED_POSITION_DESKTOP
 *
 * @description
 * Position classes of a pinned cell from 768 px up only.
 *
 * @type {string}
 */
const PINNED_POSITION_DESKTOP: string = 'md:sticky md:z-[1]';

/* A pinned cell is opaque so the scrolled cells pass under it; the row's hover and selected veils
   (`bg-accent`, `bg-selected`, translucent) are laid over that fill as a gradient, as the tokens
   prescribe on a filled element, so the pinned cell matches the rest of its row. */
/**
 * Constant PINNED_BODY
 *
 * @description
 * Fill classes of a pinned body cell, with the hover, selected and open-menu veils of its row.
 *
 * @type {string}
 */
const PINNED_BODY: string =
  'bg-background group-hover/row:bg-linear-to-b group-hover/row:from-hover group-hover/row:to-hover group-aria-selected/row:bg-linear-to-b group-aria-selected/row:from-selected group-aria-selected/row:to-selected group-data-[context-menu=open]/row:bg-linear-to-b group-data-[context-menu=open]/row:from-selected group-data-[context-menu=open]/row:to-selected';

/* In the collapsed layout, a border stays with the table grid when its pinned cell scrolls away.
   The last pinned cell draws the right line on a pseudo-element that moves with it. A 1 px border
   snaps to device pixels while a 1 px shadow spreads across them at fractional display scaling.
   The inset shadow on a pinned cell also doubled the row's own collapsed border. */
/**
 * Constant PINNED_RIGHT_LINE
 *
 * @description
 * Right line of a pinned cell, a 1 px border on an `::after` spanning the cell's height, in the
 * `--color-border` the base layer gives every other line of the table.
 *
 * @type {string}
 */
const PINNED_RIGHT_LINE: string =
  'after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:border-r after:border-(--color-border)';

/**
 * Constant PINNED_RIGHT_LINE_DESKTOP
 *
 * @description
 * Right line of a pinned cell from 768 px up, where the `cards` and `grid` layouts pin.
 *
 * @type {string}
 */
const PINNED_RIGHT_LINE_DESKTOP: string =
  'md:after:pointer-events-none md:after:absolute md:after:inset-y-0 md:after:right-0 md:after:border-r md:after:border-(--color-border)';

/* Under a body row the collapsed row line is shared between two pinned cells, each a sticky cell
   rasterized on its own layer, and the later row's opaque cell can cover the earlier row's half:
   at fractional device pixel ratios the line faded or vanished under the pinned column. A pinned
   body cell therefore makes the collapsed edge above it transparent (a cell border wins over a
   row border of the same width and style, so the line is not drawn twice, and the edge keeps its
   1 px so the row does not shift) and draws that line itself, a 1 px border on its
   `::before` along its top, snapped to whole device pixels and painted above the row before. The
   first row of a row group keeps the collapsed edge it shares with the header, the banner or a
   group header row. */
/**
 * Constant PINNED_ROW_LINE
 *
 * @description
 * Row line of a pinned body cell after the first row of its group: its collapsed top edge
 * transparent and a 1 px border on an `::before` along its top, in `--color-border`.
 *
 * @type {string}
 */
const PINNED_ROW_LINE: string =
  '[tr:not(:first-child)>&]:border-t [tr:not(:first-child)>&]:border-t-transparent [tr:not(:first-child)>&]:before:pointer-events-none [tr:not(:first-child)>&]:before:absolute [tr:not(:first-child)>&]:before:inset-x-0 [tr:not(:first-child)>&]:before:top-0 [tr:not(:first-child)>&]:before:border-t [tr:not(:first-child)>&]:before:border-(--color-border)';

/**
 * Constant PINNED_ROW_LINE_DESKTOP
 *
 * @description
 * Row line of a pinned body cell from 768 px up, where the `cards` and `grid` layouts pin.
 *
 * @type {string}
 */
const PINNED_ROW_LINE_DESKTOP: string =
  'md:[tr:not(:first-child)>&]:border-t md:[tr:not(:first-child)>&]:border-t-transparent md:[tr:not(:first-child)>&]:before:pointer-events-none md:[tr:not(:first-child)>&]:before:absolute md:[tr:not(:first-child)>&]:before:inset-x-0 md:[tr:not(:first-child)>&]:before:top-0 md:[tr:not(:first-child)>&]:before:border-t md:[tr:not(:first-child)>&]:before:border-(--color-border)';

/**
 * Constant PINNED_FILL_LINE
 *
 * @description
 * Line above the pinned cell of the `fillHeight` filler, along the last row: the same transparent
 * collapsed edge and `::before` top border as a pinned body cell, the filler row being the first
 * and only row of its group. The empty trailing spacer of `virtual` leaves the layout, so that this
 * edge stays the one the last row shares with the filler and the line is not drawn twice.
 *
 * @type {string}
 */
const PINNED_FILL_LINE: string =
  'border-t border-t-transparent before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:border-t before:border-(--color-border)';

/**
 * Constant PINNED_FILL_LINE_DESKTOP
 *
 * @description
 * Line above the pinned filler cell from 768 px up, where the `cards` and `grid` layouts pin.
 *
 * @type {string}
 */
const PINNED_FILL_LINE_DESKTOP: string =
  'md:border-t md:border-t-transparent md:before:pointer-events-none md:before:absolute md:before:inset-x-0 md:before:top-0 md:before:border-t md:before:border-(--color-border)';

/* A filler left without spare height, by rows that fill or overflow the grid, has no height to
   hold its line: drawn inside the cell, the 1 px `::before` reached past the table, so the grid
   scrolled past its last row, was never marked flush, and doubled the frame's border under the
   pinned columns. The cell then draws the line 1 px above it, on the edge it shares with the last
   row, as the end row group does: it stays inside the table, under the pinned columns while a
   classic horizontal scrollbar keeps the row off the border, and the flush mark hides it with the
   rest of the last row's line once that row meets the border. */
/**
 * Constant PINNED_FILL_EDGE_LINE
 *
 * @description
 * Line of the pinned filler cell while the `fillHeight` filler has no spare height (`fillSpace`):
 * the same transparent collapsed edge as `PINNED_FILL_LINE`, its `::before` border 1 px above the
 * cell, on the edge it shares with the last row, over an opaque backing so that the collapsed line
 * there, where the pinned cells do not cover it, is not drawn a second time under it.
 *
 * @type {string}
 */
const PINNED_FILL_EDGE_LINE: string =
  'border-t border-t-transparent before:pointer-events-none before:absolute before:inset-x-0 before:-top-px before:border-t before:border-(--color-border) before:bg-background';

/**
 * Constant PINNED_FILL_EDGE_LINE_DESKTOP
 *
 * @description
 * Line of the pinned filler cell without spare height from 768 px up, where the `cards` and `grid`
 * layouts pin.
 *
 * @type {string}
 */
const PINNED_FILL_EDGE_LINE_DESKTOP: string =
  'md:border-t md:border-t-transparent md:before:pointer-events-none md:before:absolute md:before:inset-x-0 md:before:-top-px md:before:border-t md:before:border-(--color-border) md:before:bg-background';

/* The line under a row is drawn by the pinned cell of the row after it, and a row that no pinned
   cell follows would leave that collapsed line under its own opaque pinned cell, which covers it.
   Where an add row or the next group's header follows, that row's full-width cell makes the edge
   above it transparent and draws the line on its `::before`, along its top like the pinned cells,
   across the pinned and the scrolled columns at once. Where the rendered rows stop, before a
   `virtual` spacer or at the end of a grid without a footer row or filler, the full-width cell of
   the spacer or of an end row group draws it. The pinned cells keep `overflow: hidden`, a scroll
   container that brings a focused control overflowing a narrow column into view; a line along the
   bottom of the padding box of such a cell was clipped away at some fractional row positions. */
/**
 * Constant PINNED_SEGMENT_LINE
 *
 * @description
 * Line under the last rendered row before a `virtual` spacer or the end of the grid, drawn by the
 * full-width cell that follows: its collapsed top edge transparent, so that the line is not drawn
 * twice, and a 1 px border on its `::before`, 1 px above the cell so that it lies on that edge, in
 * `--color-border`. Its `z-index` of 2 paints it over the pinned cells (1) and under the sticky
 * header and footer (10). The end cell has no height, so the line stays on that edge rather than
 * inside the cell, which does not clip it.
 *
 * @type {string}
 */
const PINNED_SEGMENT_LINE: string =
  'relative border-t border-t-transparent before:pointer-events-none before:absolute before:inset-x-0 before:-top-px before:z-[2] before:border-t before:border-(--color-border)';

/**
 * Constant PINNED_SEGMENT_LINE_DESKTOP
 *
 * @description
 * Line under the last rendered row before a `virtual` spacer or the end of the grid, from 768 px
 * up, where the `cards` and `grid` layouts pin.
 *
 * @type {string}
 */
const PINNED_SEGMENT_LINE_DESKTOP: string =
  'md:relative md:border-t md:border-t-transparent md:before:pointer-events-none md:before:absolute md:before:inset-x-0 md:before:-top-px md:before:z-[2] md:before:border-t md:before:border-(--color-border)';

/**
 * Constant PINNED_ADD_LINE
 *
 * @description
 * Line above the cell of an add row in a grid with pinned columns: its collapsed top edge
 * transparent and a 1 px border on its `::before` along its top, in `--color-border`.
 *
 * @type {string}
 */
const PINNED_ADD_LINE: string =
  'relative border-t border-t-transparent before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:border-t before:border-(--color-border)';

/**
 * Constant PINNED_ADD_LINE_DESKTOP
 *
 * @description
 * Line above the cell of an add row in a grid with pinned columns, from 768 px up.
 *
 * @type {string}
 */
const PINNED_ADD_LINE_DESKTOP: string =
  'md:relative md:border-t md:border-t-transparent md:before:pointer-events-none md:before:absolute md:before:inset-x-0 md:before:top-0 md:before:border-t md:before:border-(--color-border)';

/**
 * Constant PINNED_GROUP_LINE
 *
 * @description
 * Line above the cell of a group header row in a grid with pinned columns, except the first group,
 * which the header row's own line tops.
 *
 * @type {string}
 */
const PINNED_GROUP_LINE: string =
  '[tbody[role=rowgroup]~tbody>tr>&]:relative [tbody[role=rowgroup]~tbody>tr>&]:border-t [tbody[role=rowgroup]~tbody>tr>&]:border-t-transparent [tbody[role=rowgroup]~tbody>tr>&]:before:pointer-events-none [tbody[role=rowgroup]~tbody>tr>&]:before:absolute [tbody[role=rowgroup]~tbody>tr>&]:before:inset-x-0 [tbody[role=rowgroup]~tbody>tr>&]:before:top-0 [tbody[role=rowgroup]~tbody>tr>&]:before:border-t [tbody[role=rowgroup]~tbody>tr>&]:before:border-(--color-border)';

/**
 * Constant PINNED_GROUP_LINE_DESKTOP
 *
 * @description
 * Line above the cell of a group header row after the first in a grid with pinned columns, from
 * 768 px up.
 *
 * @type {string}
 */
const PINNED_GROUP_LINE_DESKTOP: string =
  'md:[tbody[role=rowgroup]~tbody>tr>&]:relative md:[tbody[role=rowgroup]~tbody>tr>&]:border-t md:[tbody[role=rowgroup]~tbody>tr>&]:border-t-transparent md:[tbody[role=rowgroup]~tbody>tr>&]:before:pointer-events-none md:[tbody[role=rowgroup]~tbody>tr>&]:before:absolute md:[tbody[role=rowgroup]~tbody>tr>&]:before:inset-x-0 md:[tbody[role=rowgroup]~tbody>tr>&]:before:top-0 md:[tbody[role=rowgroup]~tbody>tr>&]:before:border-t md:[tbody[role=rowgroup]~tbody>tr>&]:before:border-(--color-border)';

/* The header and the footer stick to the scroller while the rows scroll under them, and a
   collapsed border stays with the table's grid: the line under the header and the one above the
   footer were left behind, under every column, once the grid scrolled. Every header and footer
   cell makes that collapsed edge transparent and draws the line itself on its `::before`, so it
   moves with the stuck row; the edge being transparent, the row next to it does not draw it a second time. */
/**
 * Constant HEAD_LINE
 *
 * @description
 * Line under a header cell: its collapsed bottom edge transparent and a 1 px border on an `::before`
 * along its bottom, in `--color-border`.
 *
 * @type {string}
 */
const HEAD_LINE: string =
  'relative border-b border-b-transparent before:pointer-events-none before:absolute before:inset-x-0 before:bottom-0 before:border-b before:border-(--color-border)';

/**
 * Constant HEAD_LINE_DESKTOP
 *
 * @description
 * Line under a header cell from 768 px up, where the `cards` layout shows its header.
 *
 * @type {string}
 */
const HEAD_LINE_DESKTOP: string =
  'relative md:border-b md:border-b-transparent md:before:pointer-events-none md:before:absolute md:before:inset-x-0 md:before:bottom-0 md:before:border-b md:before:border-(--color-border)';

/**
 * Constant FOOT_LINE
 *
 * @description
 * Line above a footer cell: its collapsed top edge transparent and a 1 px border on an `::before` along
 * its top, in `--color-border`.
 *
 * @type {string}
 */
const FOOT_LINE: string =
  'relative border-t border-t-transparent before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:border-t before:border-(--color-border)';

/**
 * Constant FOOT_LINE_DESKTOP
 *
 * @description
 * Line above a footer cell from 768 px up; below, the `cards` layout keeps the footer row's own
 * line under the cards.
 *
 * @type {string}
 */
const FOOT_LINE_DESKTOP: string =
  'relative md:border-t md:border-t-transparent md:before:pointer-events-none md:before:absolute md:before:inset-x-0 md:before:top-0 md:before:border-t md:before:border-(--color-border)';

/* Every row draws the line under it (a data, add, group header or loading row, the cells of the
   separated grid of `cellBorders`, or under pinned columns the end row group), and the frame draws
   its own along its bottom, as does the pagination along its top. Where the last row's line meets
   that border, in a grid sized to its rows or scrolled to its end, the two lay side by side: a
   2 px line. The scroller is then marked `data-cw-flush` and the last row's line turns
   transparent, so the border is the one line: the rows keep their height, their focus rings and
   the scrollbars stay whole. With free space under the rows, a horizontal scrollbar between them
   and the border, or once scrolled away from the end, the mark goes and the line comes back. */
/**
 * Constant FLUSH_END_LINE
 *
 * @description
 * Hides the line under the grid's last row while the scroller is marked `data-cw-flush`: the
 * collapsed row border, the bottom border of its cells in a separated grid, and the line the end
 * row group or the `fillHeight` filler draws under pinned columns. Classes of the table.
 *
 * @type {string}
 */
const FLUSH_END_LINE: string =
  '[[data-cw-flush]>&>tbody[role=rowgroup]:not(:has(~tbody[role=rowgroup]))>tr:last-child]:border-b-transparent [[data-cw-flush]>&>tbody[role=rowgroup]:not(:has(~tbody[role=rowgroup]))>tr:last-child>td]:border-b-transparent [[data-cw-flush]>&>tbody[data-cw-end]>tr>td]:before:border-t-transparent [[data-cw-flush]>&>tbody[data-cw-fill]>tr>td]:before:border-t-transparent';

/* Rows enter one by one, 60 ms then +30 ms, twelve at most (cw-motion-tokens); sorting reorders
   without animation because the rows are tracked by id. */
/**
 * Constant BODY_MOTION
 *
 * @description
 * Entry animation classes for body rows.
 *
 * @type {string}
 */
const BODY_MOTION: string =
  '*:animate-item-in *:motion-reduce:animate-none [&>*:nth-child(1)]:[animation-delay:60ms] [&>*:nth-child(2)]:[animation-delay:90ms] [&>*:nth-child(3)]:[animation-delay:120ms] [&>*:nth-child(4)]:[animation-delay:150ms] [&>*:nth-child(5)]:[animation-delay:180ms] [&>*:nth-child(6)]:[animation-delay:210ms] [&>*:nth-child(7)]:[animation-delay:240ms] [&>*:nth-child(8)]:[animation-delay:270ms] [&>*:nth-child(9)]:[animation-delay:300ms] [&>*:nth-child(10)]:[animation-delay:330ms] [&>*:nth-child(11)]:[animation-delay:360ms] [&>*:nth-child(12)]:[animation-delay:390ms]';

/**
 * Constant SKELETON_WIDTHS
 *
 * @description
 * Widths used by loading skeletons.
 *
 * @type {string[]}
 */
const SKELETON_WIDTHS: string[] = [
  'w-[62%]',
  'w-[44%]',
  'w-[54%]',
  'w-[70%]',
  'w-[38%]',
  'w-[58%]',
  'w-[48%]',
  'w-[66%]',
];

/**
 * Function isEditableTarget
 *
 * @description
 * Reports whether an event comes from an editable field, where the browser's own context menu stays.
 *
 * @param {EventTarget | null} target - Event target to inspect for an editable ancestor.
 * @returns {boolean} Whether the target is an editable field or belongs to one.
 */
function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || !!target.closest('input, textarea, select');
}

/**
 * Function isEmpty
 *
 * @description
 * Checks whether a value is empty for sorting.
 *
 * @param {unknown} value - Value to inspect or convert.
 * @returns {boolean} Whether the value is empty.
 */
function isEmpty(value: unknown): boolean {
  return value === null || value === undefined || value === '';
}

/**
 * Function compareValues
 *
 * @description
 * Compares values for local sorting: dates and numbers by value, text with the locale's collation.
 *
 * @param {unknown} a - First value to compare.
 * @param {unknown} b - Second value to compare.
 * @param {Intl.Collator} collator - Collator of the text values.
 * @returns {number} Comparison result for the values.
 */
function compareValues(a: unknown, b: unknown, collator: Intl.Collator): number {
  const left: unknown = a instanceof Date ? a.getTime() : a;
  const right: unknown = b instanceof Date ? b.getTime() : b;
  if (typeof left === 'number' && typeof right === 'number') return left - right;
  if (typeof left === 'boolean' && typeof right === 'boolean') return Number(left) - Number(right);
  return collator.compare(String(left), String(right));
}

/**
 * Function toText
 *
 * @description
 * Formats a cell value for default display; a date is written in the locale (“11/18/2026” in
 * American English).
 *
 * @param {unknown} value - Value to inspect or convert.
 * @param {string} locale - BCP 47 language tag of the dates.
 * @returns {string} Formatted cell text.
 */
function toText(value: unknown, locale: string): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return String(value);
  }
  if (value instanceof Date) return value.toLocaleDateString(locale);
  return JSON.stringify(value);
}

/**
 * Function defaultTrackBy
 *
 * @description
 * Reads the default row identifier.
 *
 * @param {unknown} row - Source row.
 * @returns {string} Default row identifier.
 */
function defaultTrackBy(row: unknown): string {
  return String((row as { id?: unknown } | null)?.id);
}

/**
 * Function defaultRowDepth
 *
 * @description
 * Reads the usual depth field of a flattened hierarchy.
 *
 * @param {unknown} row - Source row.
 * @returns {number} Depth, or zero when absent.
 */
function defaultRowDepth(row: unknown): number {
  const depth: unknown = (row as { depth?: unknown } | null)?.depth;
  return typeof depth === 'number' ? depth : 0;
}

/**
 * Component CwDataTable
 *
 * @description
 * The list of a view: a grid that sorts, groups, selects, edits and pages generic rows of 32, 36 or 44 px (DataTable and DataTableComplete sheets of the Design System artifact; mockup `App.dc.html` list view, `Organisation.dc.html` members). Columns come from `columns` (`CwColumnDef<T>[]`) or from `cw-data-table-column` children, which also bring the `ng-template[cwCell]`, `ng-template[cwCellEditor]` and `ng-template[cwFooterCell]` templates. A column `footer` function or `cwFooterCell` template adds a footer row, sticky at the bottom of the grid, that aggregates every row of `data` (counts, sums). `rowContextMenu` opens a `cw-menu` on a data row: right click at the pointer, a 500 ms long press on touch screens, Shift + F10 or the Menu key on the focused cell (first item focused); the menu reads the row through `data()`, the row carries `data-context-menu="open"` meanwhile, and an inner trigger that handles the event first, or an editable field, keeps its own menu. Rows are identified by `trackBy` (`row.id` by default); `sort`, `selection`, `collapsed`, `density`, `page`, `pageSize`, `columnWidths`, `columnOrder` and `columnVisibility` are models. Without `manual` the table sorts (`value(row)` or `row[key]`, collation of the provided locale, empty values last) and pages `data` itself; with `manual` the consumer sorts and pages on the server, passes the page in `data` and the count in `total`. `groupBy` folds rows by the displayed group key (empty for null or undefined; dates formatted in the configured locale), groups in `groupOrder` then in order of appearance; `groups` declares groups ahead of them, rendered even when empty and counted with their declared `count`; `ng-template[cwDataTableGroup]` draws the group label; `addRow` ends each open group with an “Add a task” row that emits `rowAdd`. Bulk actions, statuses and labels belong to the consumer: the selection bar appears with `bulkActions` (or a projected `cw-data-table-bulk-bar`) and emits `bulkAction`. Keyboard (one tab stop, roving over the cells): arrows, Home / End, Ctrl + Home / End, Page Up / Down; Space ticks the row, Shift + Space or Shift + click selects a range from the anchor, Shift + ↑ ↓ extends, Ctrl + A ticks the page, Escape empties the selection; Enter opens the row or the editor of an editable cell, F2 the editor; in an editor Escape cancels and Tab moves to the next editable cell, except in an overlay opened from the cell (a select, a popover), which keeps its own keys; ← → fold a group row; Enter / Space on a header sorts, Shift adds a criterion; Ctrl + Shift + ← → moves a column. The controls of the active cell are reached with Tab. A resize handle takes ← → (8 px, Shift 32 px), Home / End and Enter (fit to content). Announcements go through the CDK `LiveAnnouncer`. `rowMotion` requests the row entrance animation. `foldMotion`, on by default, animates group folds and the nested rows that grouped tables recognize by `row.depth` (or `rowDepth`); `[foldMotion]="false"` or reduced motion keeps folds immediate. In `virtual` mode `nearEnd` asks for the next page when the window nears the last line. Under 768 px the rows become cards, or with `phoneLayout="grid"` a compact grid of the first data column and the `phoneColumns`, under its header, or with `phoneLayout="scroll"` the whole grid scrolling sideways. The sheet of the mockup (`App.dc.html`, sheet view) combines `cellBorders` (a vertical line on every cell), `stickyColumns` (leading columns, and the selection column, pinned at the left with the header and footer cells), `phoneLayout="scroll"` and `ng-template[cwHeaderCell]` (a header label with an icon, inside the built-in sort button).
 */
@Component({
  selector: 'cw-data-table',
  imports: [
    CdkDrag,
    CdkDropList,
    CwAlert,
    CwAlertActions,
    CwAlertTitle,
    CwButton,
    CwCheckbox,
    CwDataTableBulkBar,
    CwDataTablePagination,
    CwEmpty,
    CwEmptyHeader,
    CwEmptyTitle,
    CwRipple,
    CwSkeleton,
    NgIcon,
    NgTemplateOutlet,
  ],
  providers: [
    { provide: ɵCW_DATA_TABLE, useExisting: CwDataTable },
    provideIcons({
      phosphorArrowDownBold,
      phosphorArrowUpBold,
      phosphorArrowsDownUpBold,
      phosphorCaretDownBold,
      phosphorPlusBold,
    }),
  ],
  host: {
    class: 'flex min-h-0 min-w-0 flex-col gap-3',
    '[attr.data-density]': 'density()',
  },
  templateUrl: './data-table.component.html',
})
export class CwDataTable<T> implements ɵCwDataTableContext {
  // #region Properties
  /**
   * Property providedTexts
   *
   * @description
   * Table texts resolved from the current injector.
   *
   * @type {CwDataTableProvidedTexts}
   * @readonly
   */
  private readonly providedTexts: CwDataTableProvidedTexts = inject(DATA_TABLE_TEXTS);

  /**
   * Property data
   *
   * @description
   * The loaded rows: the page with `manual`, every row otherwise.
   *
   * @type {InputSignal<readonly T[]>}
   * @readonly
   */
  public readonly data: InputSignal<readonly T[]> = input.required<readonly T[]>();

  /**
   * Property virtual
   *
   * @description
   * Renders visible lines and ten lines of overscan, with the active, focused and editing lines
   * retained. Give the table a bounded height, such as a fixed height or a flex parent with
   * `min-h-0`, so its scroller does not grow to the full list. Rendered rows and group headers
   * are measured and observed for later size changes, with scroll anchoring. Unmeasured desktop
   * rows use 32, 36 or 44 px and group rows 28, 32 or 36 px by density; below 48rem, unmeasured
   * lines use the mean height of measured lines of the same kind.
   * Keyboard navigation reaches all expanded lines and the selection banner. Rows entering the
   * window have no entry motion; column auto-fit measures only rendered cells.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly virtual: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property nearEndThreshold
   *
   * @description
   * Number of lines (rows, group headers and add rows) between the end of the rendered window and
   * the last line under which `nearEnd` fires; 10 by default.
   *
   * @type {InputSignalWithTransform<number, unknown>}
   * @readonly
   */
  public readonly nearEndThreshold: InputSignalWithTransform<number, unknown> = input(10, {
    transform: numberAttribute,
  });

  /**
   * Property columns
   *
   * @description
   * Column definitions; `cw-data-table-column` children add their templates by `key`.
   *
   * @type {InputSignal<readonly CwColumnDef<T>[] | null>}
   * @readonly
   */
  public readonly columns: InputSignal<readonly CwColumnDef<T>[] | null> = input<
    readonly CwColumnDef<T>[] | null
  >(null);

  /**
   * Property trackBy
   *
   * @description
   * Identity of a row (`row.id` by default), the value kept in `selection`.
   *
   * @type {InputSignal<(row: T) => string>}
   * @readonly
   */
  public readonly trackBy: InputSignal<(row: T) => string> =
    input<(row: T) => string>(defaultTrackBy);

  /**
   * Property rowLabel
   *
   * @description
   * Short name of a row for the checkbox label (“Select CAD-482”); the id by default.
   *
   * @type {InputSignal<((row: T) => string) | null>}
   * @readonly
   */
  public readonly rowLabel: InputSignal<((row: T) => string) | null> = input<
    ((row: T) => string) | null
  >(null);

  /**
   * Property rowMotion
   *
   * @description
   * Selects the entrance animation for each row; null leaves the row static.
   *
   * @type {InputSignal<((row: T) => 'in' | null) | null>}
   * @readonly
   */
  public readonly rowMotion: InputSignal<((row: T) => 'in' | null) | null> = input<
    ((row: T) => 'in' | null) | null
  >(null);

  /**
   * Property foldMotion
   *
   * @description
   * Animates mounted rows when a group folds or unfolds, or descendant rows marked by
   * `rowDepth` appear or disappear. On by default, following the mockup's collapsible motion;
   * `[foldMotion]="false"` makes every fold immediate, and the application's
   * `data-reduced-motion` root attribute or the system reduced-motion preference does the same.
   * The logical rows, keyboard order and accessible row count update immediately either way.
   * Row geometry is read only around a fold, never while scrolling.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly foldMotion: InputSignalWithTransform<boolean, unknown> = input(true, {
    transform: booleanAttribute,
  });

  /**
   * Property rowDepth
   *
   * @description
   * Returns zero for a top-level row and a positive depth for a nested row. Grouped tables read
   * `row.depth` by default; a row without a numeric `depth` is top-level. Supply an accessor to
   * override that convention, for example when `depth` means something else in the row type, or
   * to mark nested rows in an ungrouped table. The depth only tells `foldMotion` which rows
   * appear or disappear under a stable parent; it changes neither rendering nor indentation.
   * Consumers own expansion and supply their visible rows through `data`.
   *
   * @type {InputSignal<((row: T) => number) | null>}
   * @readonly
   */
  public readonly rowDepth: InputSignal<((row: T) => number) | null> = input<
    ((row: T) => number) | null
  >(null);

  /**
   * Property filtered
   *
   * @description
   * Indicates that the consumer supplied rows matching an active search or filter.
   * An empty filtered result displays the empty state instead of declared groups or an add row.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly filtered: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property groupBy
   *
   * @description
   * Key of the row field that groups the rows; `null` for a flat list.
   *
   * @type {InputSignal<string | null>}
   * @readonly
   */
  public readonly groupBy: InputSignal<string | null> = input<string | null>(null);

  /**
   * Property groupLabel
   *
   * @description
   * Label of a group value (“In progress” for `progress`); the value itself by default.
   *
   * @type {InputSignal<(key: string) => string>}
   * @readonly
   */
  public readonly groupLabel: InputSignal<(key: string) => string> = input<(key: string) => string>(
    (key) => key,
  );

  /**
   * Property groupOrder
   *
   * @description
   * Order of the groups (the order of the statuses flow); other values follow.
   *
   * @type {InputSignal<readonly string[]>}
   * @readonly
   */
  public readonly groupOrder: InputSignal<readonly string[]> = input<readonly string[]>([]);

  /**
   * Property groupAddable
   *
   * @description
   * Shows the “+” of each group row (`groupAdd`), when the table is editable.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly groupAddable: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property groups
   *
   * @description
   * Groups declared with `groupBy`, in display order: each renders its header even without a
   * loaded row, its `label` replaces `groupLabel` and its `count` the number of loaded rows (the
   * total a paged or windowed list knows). Values of loaded rows that are not declared follow.
   * With declared groups and no row, the groups render instead of the empty state unless `filtered` is set.
   *
   * @type {InputSignal<readonly CwGroupDef[]>}
   * @readonly
   */
  public readonly groups: InputSignal<readonly CwGroupDef[]> = input<readonly CwGroupDef[]>([]);

  /**
   * Property addRow
   *
   * @description
   * Ends each open group (the whole list when flat) with an “Add a task” row, when the
   * table is editable (mockup `App.dc.html`, list view); pressing it emits `rowAdd`. Its label is
   * `addRow` of the texts (`provideCwDataTableTexts`, `texts`).
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly addRow: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property phoneLayout
   *
   * @description
   * Layout below 768 px: `cards` (default); `grid`, a compact grid of the first data column and
   * the `phoneColumns` under its header, the other columns hidden; or `scroll`, the desktop grid
   * with every column at its width, scrolling sideways (pair it with `stickyColumns`).
   *
   * @type {InputSignal<CwDataTablePhoneLayout>}
   * @readonly
   */
  public readonly phoneLayout: InputSignal<CwDataTablePhoneLayout> =
    input<CwDataTablePhoneLayout>('cards');

  /**
   * Property cellBorders
   *
   * @description
   * Draws a vertical line on the right of every header, body and footer cell, except the last
   * column against the grid's own border (mockup `App.dc.html`, the sheet: `border-r border-border`
   * on every cell). Off by default; the `cards` phone layout keeps its cards without lines.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly cellBorders: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property fillHeight
   *
   * @description
   * Stretches the grid to the height of its scroll area, like a spreadsheet: when the rows are
   * fewer than the area holds, an empty filler below them carries the column lines (`cellBorders`
   * and the pinned columns' lines) down to the footer row, which then sits at the bottom of the
   * area. The filler is presentational (hidden from assistive technologies, outside
   * `aria-rowcount` and keyboard navigation) and takes no height once the rows overflow, so
   * `virtual` scrolling is unchanged. It needs a host with a definite height (for example a flex
   * item with `min-h-0 flex-1`). Not drawn below 768 px in the `cards` layout. Off by default.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly fillHeight: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property stickyColumns
   *
   * @description
   * Number of leading data columns pinned at the left while the grid scrolls sideways (mockup
   * `App.dc.html`, the sheet's name column: `sticky left-0 z-10 bg-background`); the selection
   * column is pinned with them. Header, body and footer cells stay in place, keep the row's hover
   * and selected veils and end with a vertical line; a focused cell of another column scrolls clear
   * of them. Pinned columns are fixed-width: each is drawn at its `width` (or `columnWidths`), else
   * at its `minWidth`, the same value the offsets of the next ones add up. While columns are pinned the table is at least as wide as
   * its columns' widths (`minWidth` for a column without one), so it scrolls instead of squeezing
   * them. Pinning applies from 768 px up, and on phones too with `phoneLayout="scroll"`, where a
   * pinned column is drawn 176 px wide at most. 0 (none) by default.
   *
   * @type {InputSignalWithTransform<number, unknown>}
   * @readonly
   */
  public readonly stickyColumns: InputSignalWithTransform<number, unknown> = input(0, {
    transform: (value: unknown): number => Math.max(0, Math.floor(numberAttribute(value, 0))),
  });

  /**
   * Property phoneColumns
   *
   * @description
   * Keys of the columns the `grid` phone layout keeps after the first data column, which is always
   * kept and takes the remaining width (`['due']` for the mockup's name and due date).
   *
   * @type {InputSignal<readonly string[]>}
   * @readonly
   */
  public readonly phoneColumns: InputSignal<readonly string[]> = input<readonly string[]>([]);

  /**
   * Property sort
   *
   * @description
   * Sort criteria by priority, `[(sort)]`; empty for none.
   *
   * @type {ModelSignal<readonly CwSort[]>}
   * @readonly
   */
  public readonly sort: ModelSignal<readonly CwSort[]> = model<readonly CwSort[]>([]);

  /**
   * Property selection
   *
   * @description
   * Selected row ids or `'all'`, `[(selection)]`.
   *
   * @type {ModelSignal<CwDataTableSelection>}
   * @readonly
   */
  public readonly selection: ModelSignal<CwDataTableSelection> = model<CwDataTableSelection>([]);

  /**
   * Property collapsed
   *
   * @description
   * Folded group values, `[(collapsed)]`.
   *
   * @type {ModelSignal<readonly string[]>}
   * @readonly
   */
  public readonly collapsed: ModelSignal<readonly string[]> = model<readonly string[]>([]);

  /**
   * Property density
   *
   * @description
   * Row height.
   *
   * @type {ModelSignal<CwDataTableDensity>}
   * @readonly
   */
  public readonly density: ModelSignal<CwDataTableDensity> = model<CwDataTableDensity>('default');

  /**
   * Property loading
   *
   * @description
   * Shows eight skeleton rows and sets `aria-busy`.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly loading: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property error
   *
   * @description
   * Message of the error state (“Couldn’t load the tasks”); `null` when none.
   *
   * @type {InputSignal<string | null>}
   * @readonly
   */
  public readonly error: InputSignal<string | null> = input<string | null>(null);

  /**
   * Property page
   *
   * @description
   * Current page (1-based), `[(page)]`; `null` without pagination (the list view scrolls).
   *
   * @type {ModelSignal<number | null>}
   * @readonly
   */
  public readonly page: ModelSignal<number | null> = model<number | null>(1);

  /**
   * Property pageSize
   *
   * @description
   * Rows per page, `[(pageSize)]`.
   *
   * @type {ModelSignal<number>}
   * @readonly
   */
  public readonly pageSize: ModelSignal<number> = model(50);

  /**
   * Property pageSizes
   *
   * @description
   * Choices of rows per page.
   *
   * @type {InputSignal<readonly number[]>}
   * @readonly
   */
  public readonly pageSizes: InputSignal<readonly number[]> =
    input<readonly number[]>(CW_DATA_TABLE_PAGE_SIZES);

  /**
   * Property total
   *
   * @description
   * Rows after the consumer's filters, for the range and `aria-rowcount`; `data.length` by default.
   *
   * @type {InputSignal<number | undefined>}
   * @readonly
   */
  public readonly total: InputSignal<number | undefined> = input<number | undefined>(undefined);

  /**
   * Property manual
   *
   * @description
   * The consumer sorts and pages: `data` is the current page, already sorted.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly manual: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property selectable
   *
   * @description
   * Shows the checkbox column and enables the selection keys.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly selectable: InputSignalWithTransform<boolean, unknown> = input(true, {
    transform: booleanAttribute,
  });

  /**
   * Property editable
   *
   * @description
   * Allows the inline editors and the “+” of the groups (`false`: read only).
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly editable: InputSignalWithTransform<boolean, unknown> = input(true, {
    transform: booleanAttribute,
  });

  /**
   * Property editOn
   *
   * @description
   * The pointer gesture that opens the editor of an editable cell: `dblclick` (default) or
   * `click` (mockup `App.dc.html`, the sheet view: click a cell to edit it).
   * F2 opens it either way. Enter opens it on an editable cell, except on the first cell in
   * `dblclick` mode, where Enter opens the row; with `click`, Enter edits an editable first cell
   * too. A click or Enter on a non-editable first cell still opens the row.
   *
   * @type {InputSignal<CwDataTableEditTrigger>}
   * @readonly
   */
  public readonly editOn: InputSignal<CwDataTableEditTrigger> =
    input<CwDataTableEditTrigger>('dblclick');

  /**
   * Property resizableColumns
   *
   * @description
   * Shows the resize handles.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly resizableColumns: InputSignalWithTransform<boolean, unknown> = input(true, {
    transform: booleanAttribute,
  });

  /**
   * Property reorderableColumns
   *
   * @description
   * Allows dragging the headers to reorder the columns (the first column stays first).
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly reorderableColumns: InputSignalWithTransform<boolean, unknown> = input(true, {
    transform: booleanAttribute,
  });

  /**
   * Property columnWidths
   *
   * @description
   * Widths in px by column key, `[(columnWidths)]`.
   *
   * @type {ModelSignal<Readonly<Record<string, number>>>}
   * @readonly
   */
  public readonly columnWidths: ModelSignal<Readonly<Record<string, number>>> = model<
    Readonly<Record<string, number>>
  >({});

  /**
   * Property columnOrder
   *
   * @description
   * Order of the column keys, `[(columnOrder)]`; empty for the order of the definitions.
   *
   * @type {ModelSignal<readonly string[]>}
   * @readonly
   */
  public readonly columnOrder: ModelSignal<readonly string[]> = model<readonly string[]>([]);

  /**
   * Property columnVisibility
   *
   * @description
   * `false` hides a column, `[(columnVisibility)]`; the first column never hides.
   *
   * @type {ModelSignal<Readonly<Record<string, boolean>>>}
   * @readonly
   */
  public readonly columnVisibility: ModelSignal<Readonly<Record<string, boolean>>> = model<
    Readonly<Record<string, boolean>>
  >({});

  /**
   * Property bulkActions
   *
   * @description
   * Actions of the selection bar; none by default (they belong to the consumer).
   *
   * @type {InputSignal<readonly CwBulkAction[]>}
   * @readonly
   */
  public readonly bulkActions: InputSignal<readonly CwBulkAction[]> = input<
    readonly CwBulkAction[]
  >([]);

  /**
   * Property emptyText
   *
   * @description
   * Text of the empty state when no `[cwDataTableEmpty]` content is projected.
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly emptyText: InputSignal<string> = input<string>(this.providedTexts.emptyText);

  /**
   * Property texts
   *
   * @description
   * Overrides of the provided texts (`CW_DATA_TABLE_TEXTS`).
   *
   * @type {InputSignal<Partial<CwDataTableTexts>>}
   * @readonly
   */
  public readonly texts: InputSignal<Partial<CwDataTableTexts>> = input<Partial<CwDataTableTexts>>(
    {},
  );

  /**
   * Property ariaLabel
   *
   * @description
   * Accessible name of the grid (“Product tasks”).
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly ariaLabel: InputSignal<string> = input.required<string>();

  /**
   * Property rowContextMenu
   *
   * @description
   * Menu opened on a data row by a right click, a long press, Shift + F10 or the Menu key, with the row as its `data()`; `null` (the default) keeps the browser's menu. Its actions must also exist in a visible menu, such as the row's `…` button (WCAG 2.1.1).
   *
   * @type {InputSignal<CwMenu | null>}
   * @readonly
   */
  public readonly rowContextMenu: InputSignal<CwMenu | null> = input<CwMenu | null>(null);

  /**
   * Property rowOpen
   *
   * @description
   * A row asks to open: click on the first column, Enter on a cell, or `open()` from a template.
   *
   * @type {OutputEmitterRef<T>}
   * @readonly
   */
  public readonly rowOpen: OutputEmitterRef<T> = output<T>();

  /**
   * Property cellEdit
   *
   * @description
   * An editor validated a value.
   *
   * @type {OutputEmitterRef<CwCellEditEvent<T>>}
   * @readonly
   */
  public readonly cellEdit: OutputEmitterRef<CwCellEditEvent<T>> = output<CwCellEditEvent<T>>();

  /**
   * Property columnResize
   *
   * @description
   * A column width was set: end of a drag, double click, or a handle key.
   *
   * @type {OutputEmitterRef<CwColumnResizeEvent>}
   * @readonly
   */
  public readonly columnResize: OutputEmitterRef<CwColumnResizeEvent> =
    output<CwColumnResizeEvent>();

  /**
   * Property bulkAction
   *
   * @description
   * A bulk action ran, from the bar or its shortcut.
   *
   * @type {OutputEmitterRef<CwBulkActionEvent>}
   * @readonly
   */
  public readonly bulkAction: OutputEmitterRef<CwBulkActionEvent> = output<CwBulkActionEvent>();

  /**
   * Property groupAdd
   *
   * @description
   * The “+” of a group row was pressed; the payload is the group value.
   *
   * @type {OutputEmitterRef<string>}
   * @readonly
   */
  public readonly groupAdd: OutputEmitterRef<string> = output<string>();

  /**
   * Property rowAdd
   *
   * @description
   * The trailing add row of a group was pressed (click, or Enter or Space on its cell); the payload
   * is the group value, null for a flat list.
   *
   * @type {OutputEmitterRef<string | null>}
   * @readonly
   */
  public readonly rowAdd: OutputEmitterRef<string | null> = output<string | null>();

  /**
   * Property nearEnd
   *
   * @description
   * In `virtual` mode, the rendered window came within `nearEndThreshold` lines of the last line:
   * the consumer loads the next page without listening to scroll events. It fires once per
   * approach and again only after `data` changes or the window moves away from the end; never
   * while `loading` or in `error`.
   *
   * @type {OutputEmitterRef<void>}
   * @readonly
   */
  public readonly nearEnd: OutputEmitterRef<void> = output();

  /**
   * Property retry
   *
   * @description
   * “Retry” of the error state was pressed.
   *
   * @type {OutputEmitterRef<void>}
   * @readonly
   */
  public readonly retry: OutputEmitterRef<void> = output();

  /**
   * Property columnChildren
   *
   * @description
   * Projected column definitions and templates.
   *
   * @type {Signal<readonly CwDataTableColumn[]>}
   * @readonly
   */
  private readonly columnChildren: Signal<readonly CwDataTableColumn[]> =
    contentChildren(CwDataTableColumn);

  /**
   * Property groupTemplate
   *
   * @description
   * Projected group header template.
   *
   * @type {Signal<CwDataTableGroup | undefined>}
   * @readonly
   */
  private readonly groupTemplate: Signal<CwDataTableGroup | undefined> =
    contentChild(CwDataTableGroup);

  /**
   * Property ɵgroupSelection
   *
   * @description
   * Group selection template registered by the projected directive.
   *
   * @type {WritableSignal<TemplateRef<CwGroupContext> | null>}
   * @readonly
   */
  public readonly ɵgroupSelection: WritableSignal<TemplateRef<CwGroupContext> | null> =
    signal(null);

  /**
   * Property groupSelection
   *
   * @description
   * Selection control available to group headers when row selection is enabled.
   *
   * @type {Signal<TemplateRef<CwGroupContext> | null>}
   * @readonly
   */
  protected readonly groupSelection: Signal<TemplateRef<CwGroupContext> | null> = computed(() =>
    this.selectable() ? this.ɵgroupSelection() : null,
  );

  /**
   * Property projectedEmpty
   *
   * @description
   * Projected empty-state content.
   *
   * @type {Signal<CwDataTableEmpty | undefined>}
   * @readonly
   */
  private readonly projectedEmpty: Signal<CwDataTableEmpty | undefined> =
    contentChild(CwDataTableEmpty);

  /**
   * Property projectedBulkBar
   *
   * @description
   * Projected selection toolbar.
   *
   * @type {Signal<CwDataTableBulkBar | undefined>}
   * @readonly
   */
  protected readonly projectedBulkBar: Signal<CwDataTableBulkBar | undefined> =
    contentChild(CwDataTableBulkBar);

  /**
   * Property tableRef
   *
   * @description
   * Native table element.
   *
   * @type {Signal<ElementRef<HTMLTableElement>>}
   * @readonly
   */
  private readonly tableRef: Signal<ElementRef<HTMLTableElement>> =
    viewChild.required<ElementRef<HTMLTableElement>>('table');

  /**
   * Property scroller
   *
   * @description
   * Scrollable grid container.
   *
   * @type {Signal<ElementRef<HTMLElement>>}
   * @readonly
   */
  private readonly scroller: Signal<ElementRef<HTMLElement>> =
    viewChild.required<ElementRef<HTMLElement>>('scroller');

  /**
   * Property announcer
   *
   * @description
   * Announces table changes to assistive technology.
   *
   * @type {LiveAnnouncer}
   * @readonly
   */
  private readonly announcer: LiveAnnouncer = inject(LiveAnnouncer);

  /**
   * Property locale
   *
   * @description
   * Locale of the default cell dates, given by `provideCwLocale` (`en-US` by default).
   *
   * @type {string}
   * @readonly
   */
  private readonly locale: string = inject(ɵLOCALE);

  /**
   * Property collator
   *
   * @description
   * Collation of the text values in local sorting, in the same locale.
   *
   * @type {Intl.Collator}
   * @readonly
   */
  private readonly collator: Intl.Collator = COLLATOR(this.locale);

  /**
   * Property injector
   *
   * @description
   * Injector used for work scheduled after rendering.
   *
   * @type {Injector}
   * @readonly
   */
  private readonly injector: Injector = inject(Injector);

  /**
   * Property host
   *
   * @description
   * Native host element.
   *
   * @type {HTMLElement}
   * @readonly
   */
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /**
   * Property menuRow
   *
   * @description
   * Key of the row whose context menu is open, `null` otherwise.
   *
   * @type {WritableSignal<string | null>}
   * @readonly
   */
  protected readonly menuRow: WritableSignal<string | null> = signal<string | null>(null);

  /**
   * Property menuClosing
   *
   * @description
   * Subscription to the `closed` output of the open row menu.
   *
   * @type {OutputRefSubscription | null}
   */
  private menuClosing: OutputRefSubscription | null = null;

  /**
   * Property swallowUntil
   *
   * @description
   * Time until which the native `contextmenu` following a keyboard or touch opening is ignored.
   *
   * @type {number}
   */
  private swallowUntil: number = 0;

  /**
   * Property longPress
   *
   * @description
   * Pending touch hold on a row and its origin.
   *
   * @type {{ timer: ReturnType<typeof setTimeout>; x: number; y: number } | null}
   */
  private longPress: { timer: ReturnType<typeof setTimeout>; x: number; y: number } | null = null;

  /**
   * Property pressOpened
   *
   * @description
   * Whether a long press just opened the row menu: the click the browser fires when the finger lifts is then swallowed, so the row neither opens nor toggles.
   *
   * @type {boolean}
   */
  private pressOpened: boolean = false;

  /**
   * Property footerKey
   *
   * @description
   * Key of the footer row, in `data-cw-row`.
   *
   * @type {string}
   * @readonly
   */
  protected readonly footerKey: string = FOOTER;

  /**
   * Property active
   *
   * @description
   * Current grid tab stop.
   *
   * @type {WritableSignal<ActiveCell | null>}
   * @readonly
   */
  private readonly active: WritableSignal<ActiveCell | null> = signal<ActiveCell | null>(null);

  /**
   * Property anchor
   *
   * @description
   * Anchor row for range selection.
   *
   * @type {WritableSignal<string | null>}
   * @readonly
   */
  private readonly anchor: WritableSignal<string | null> = signal<string | null>(null);

  /**
   * Property editing
   *
   * @description
   * Current inline cell editor.
   *
   * @type {WritableSignal<EditState | null>}
   * @readonly
   */
  protected readonly editing: WritableSignal<EditState | null> = signal<EditState | null>(null);

  /**
   * Property resizing
   *
   * @description
   * Current column resize operation.
   *
   * @type {WritableSignal<ResizeState | null>}
   * @readonly
   */
  protected readonly resizing: WritableSignal<ResizeState | null> = signal<ResizeState | null>(
    null,
  );

  /**
   * Property session
   *
   * @description
   * Counter invalidating stale editor commits.
   *
   * @type {number}
   */
  private session: number = 0;

  /**
   * Property rowClasses
   *
   * @description
   * Classes for rows at the current density.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly rowClasses: Signal<string> = computed(
    () => `${ROW} ${ROW_HEIGHTS[this.density()]}${this.cards() ? ` ${ROW_CARD}` : ''}`,
  );

  /**
   * Property cards
   *
   * @description
   * Whether rows become cards below 768 px (`phoneLayout` `cards`).
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly cards: Signal<boolean> = computed(() => this.phoneLayout() === 'cards');

  /**
   * Property phoneGrid
   *
   * @description
   * Whether the `grid` phone layout hides the columns outside `phoneColumns` below 768 px.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  private readonly phoneGrid: Signal<boolean> = computed(() => this.phoneLayout() === 'grid');

  /**
   * Property pinnedKeys
   *
   * @description
   * Keys of the data columns `stickyColumns` pins, the leading visible ones.
   *
   * @type {Signal<ReadonlySet<string>>}
   * @readonly
   */
  private readonly pinnedKeys: Signal<ReadonlySet<string>> = computed(
    () =>
      new Set<string>(
        this.visibleColumns()
          .slice(0, this.stickyColumns())
          .map((column) => column.key),
      ),
  );

  /**
   * Property pinned
   *
   * @description
   * The pinned columns of `stickyColumns`: the left offset of each, in pixels, by column key (the
   * selection column first, at 0), the key of the last one, and their total width.
   *
   * @type {Signal<PinnedLayout>}
   * @readonly
   */
  private readonly pinned: Signal<PinnedLayout> = computed<PinnedLayout>(() => {
    const left: Map<string, number> = new Map<string, number>();
    const count: number = this.stickyColumns();
    if (count === 0) return { left, last: null, width: 0 };
    let offset: number = 0;
    let last: string | null = null;
    if (this.selectable()) {
      left.set(SELECT, 0);
      offset = SELECT_WIDTH;
      last = SELECT;
    }
    for (const column of this.visibleColumns().slice(0, count)) {
      left.set(column.key, offset);
      offset += this.renderedWidth(column) ?? 0;
      last = column.key;
    }
    return { left, last, width: offset };
  });

  /**
   * Property tableMinWidth
   *
   * @description
   * Least width of the table while columns are pinned or the phone layout scrolls, in pixels: the
   * selection column and every visible column at its width (`minWidth` without one); `null`
   * otherwise, so the table keeps filling its container.
   *
   * @type {Signal<string | null>}
   * @readonly
   */
  protected readonly tableMinWidth: Signal<string | null> = computed(() => {
    if (this.stickyColumns() === 0 && this.phoneLayout() !== 'scroll') return null;
    const width: number = this.visibleColumns().reduce(
      (total, column) => total + (this.renderedWidth(column) ?? column.minWidth),
      this.selectable() ? SELECT_WIDTH : 0,
    );
    return `${String(width)}px`;
  });

  /**
   * Property tableClasses
   *
   * @description
   * Classes of the table: the phone block of the `cards` layout, the least width of
   * `tableMinWidth`, from 768 px up unless the phone layout scrolls, the separated grid of pinned
   * `cellBorders`, and the last row's line hidden while the scroller is marked `data-cw-flush`.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly tableClasses: Signal<string> = computed(() => {
    const fill: string = this.fillShown() ? ` ${this.fillTableHeight()}` : '';
    const grid: string = `${
      this.pinnedGrid() ? ` ${this.cards() ? PINNED_GRID_DESKTOP : PINNED_GRID}` : ''
    } ${FLUSH_END_LINE}`;
    if (this.tableMinWidth() === null) return `${this.phoneBlock()}${fill}${grid}`;
    return this.phoneLayout() === 'scroll'
      ? `min-w-(--cw-data-table-min-width)${fill}${grid}`
      : `md:min-w-(--cw-data-table-min-width) ${this.phoneBlock()}${fill}${grid}`;
  });

  /**
   * Property pinnedGrid
   *
   * @description
   * Whether the table has grid lines and pinned columns. Those cells paint native borders so the
   * horizontal and vertical rules follow the same geometry across sticky and scrolling cells.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  private readonly pinnedGrid: Signal<boolean> = computed(
    () => this.cellBorders() && this.pinned().left.size > 0,
  );

  /**
   * Property fillShown
   *
   * @description
   * Whether the `fillHeight` filler renders: the option is on and the grid shows rows (not
   * loading, not in error, not empty).
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly fillShown: Signal<boolean> = computed(
    () => this.fillHeight() && !this.loading() && this.error() === null && !this.isEmpty(),
  );

  /**
   * Property fillTableHeight
   *
   * @description
   * Height class of the table with `fillHeight`: the scroll area's height, less the bulk bar's
   * spacer while that bar shows; from 768 px up only in the `cards` layout. A table's height is a
   * least height, so it still grows with its rows; its spare height goes to the filler group,
   * whose percentage height claims it before the rows (Chromium gives a table's spare height to
   * percentage row groups first), so the data rows keep their density height. The classes stay
   * literal so that Tailwind generates them.
   *
   * @type {Signal<string>}
   * @readonly
   */
  private readonly fillTableHeight: Signal<string> = computed(() => {
    if (this.bulkBarVisible())
      return this.cards() ? 'md:h-[calc(100%-3.5rem)]' : 'h-[calc(100%-3.5rem)]';
    return this.cards() ? 'md:h-full' : 'h-full';
  });

  /**
   * Property fillGroupClasses
   *
   * @description
   * Classes of the `fillHeight` filler group: it takes the table's spare height; hidden below
   * 768 px in the `cards` layout.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly fillGroupClasses: Signal<string> = computed(
    () => `h-full${this.cards() ? ' max-md:hidden' : ''}`,
  );

  /**
   * Property fillSelectClasses
   *
   * @description
   * Classes of the filler cell under the selection column.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly fillSelectClasses: Signal<string> = computed(
    () => `p-0 ${this.edgeClasses(SELECT, 'fill')}`,
  );

  /**
   * Property pinnedPosition
   *
   * @description
   * Position classes of a pinned cell: sticky everywhere with the `scroll` phone layout, from
   * 768 px up with `cards` and `grid`, whose phone rows do not scroll sideways.
   *
   * @type {Signal<string>}
   * @readonly
   */
  private readonly pinnedPosition: Signal<string> = computed(() =>
    this.phoneLayout() === 'scroll' ? PINNED_POSITION : PINNED_POSITION_DESKTOP,
  );

  /**
   * Property cellBorder
   *
   * @description
   * Classes of the right line of a cell with `cellBorders`; from 768 px up in the `cards` layout.
   *
   * @type {Signal<string>}
   * @readonly
   */
  private readonly cellBorder: Signal<string> = computed(() => {
    if (!this.cellBorders()) return '';
    return this.cards() ? CELL_BORDER_DESKTOP : CELL_BORDER;
  });

  /**
   * Property phoneViewport
   *
   * @description
   * Tracks the viewport breakpoint used by the phone grid styles.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  private readonly phoneViewport: WritableSignal<boolean> = signal(false);

  /**
   * Property navigationColumns
   *
   * @description
   * Columns available to keyboard navigation in the current layout.
   *
   * @type {Signal<ResolvedColumn<T>[]>}
   * @readonly
   */
  private readonly navigationColumns: Signal<ResolvedColumn<T>[]> = computed(() =>
    this.phoneViewport() && this.phoneGrid()
      ? this.visibleColumns().filter((column) => this.phoneKept().has(column.key))
      : this.visibleColumns(),
  );

  /**
   * Property phoneBlock
   *
   * @description
   * Turns a table part into a block below 768 px in the `cards` layout; empty in `grid`, where the
   * table keeps its rows.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly phoneBlock: Signal<string> = computed(() =>
    this.cards() ? 'max-md:block' : '',
  );

  /**
   * Property phoneKept
   *
   * @description
   * Keys of the columns the `grid` phone layout shows: the first data column and `phoneColumns`.
   *
   * @type {Signal<Set<string>>}
   * @readonly
   */
  private readonly phoneKept: Signal<Set<string>> = computed(() => {
    const first: string | undefined = this.visibleColumns().at(0)?.key;
    return new Set<string>([...(first === undefined ? [] : [first]), ...this.phoneColumns()]);
  });

  /**
   * Property theadClasses
   *
   * @description
   * Classes of the header group: hidden below 768 px in the `cards` layout.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly theadClasses: Signal<string> = computed(
    () => `sticky top-0 z-10 bg-background${this.cards() ? ' max-md:hidden' : ''}`,
  );

  /**
   * Property groupRowClasses
   *
   * @description
   * Classes of a group header row at the current density and phone layout.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly groupRowClasses: Signal<string> = computed(
    () => `border-b bg-muted ${GROUP_HEIGHTS[this.density()]} ${this.phoneBlock()}`,
  );

  /**
   * Property addRowClasses
   *
   * @description
   * Classes of a trailing add row: one data row high.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly addRowClasses: Signal<string> = computed(
    () => `border-b ${ROW_HEIGHTS[this.density()]} ${this.phoneBlock()}`,
  );

  /**
   * Property addCellClasses
   *
   * @description
   * Classes of the cell of an add row: its label lines up with the first data column (40 px after
   * the selection column, as `px-10` in the mockup).
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly addCellClasses: Signal<string> = computed(
    () =>
      `align-middle ${this.selectable() ? 'pl-10' : 'pl-1'} pr-3 ${ɵFOCUS_INSET}${
        this.cards() ? ' max-md:block max-md:py-1' : ''
      } ${this.spanLine(PINNED_ADD_LINE, PINNED_ADD_LINE_DESKTOP)}`,
  );

  /**
   * Property spacerCellClasses
   *
   * @description
   * Classes of the full-width cell of a `virtual` gap or trailing spacer, and of the end row group:
   * a block on a phone in the `cards` layout, and with pinned columns the line under the rendered
   * row before it, which that row's clipped pinned cells cannot draw.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly spacerCellClasses: Signal<string> = computed(
    () => `${this.phoneBlock()} ${this.spanLine(PINNED_SEGMENT_LINE, PINNED_SEGMENT_LINE_DESKTOP)}`,
  );

  /**
   * Property endShown
   *
   * @description
   * Whether an empty row group, hidden from assistive technologies, ends the body to draw the line
   * under the grid's last row: in a collapsed grid with pinned columns, without a footer row or
   * filler, which draw that line themselves, and without a trailing `virtual` spacer, which draws
   * it under the last rendered row.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly endShown: Signal<boolean> = computed(
    () =>
      this.pinned().left.size > 0 &&
      !this.pinnedGrid() &&
      !this.footerShown() &&
      !this.fillShown() &&
      !(this.virtual() && this.virtualSegments().bottom > 0),
  );

  /**
   * Property addButtonClasses
   *
   * @description
   * Classes of the button of an add row.
   *
   * @type {string}
   * @readonly
   */
  protected readonly addButtonClasses: string = ADD_BUTTON;

  /**
   * Property addRowLabel
   *
   * @description
   * Label of the add rows, from the texts, “Add a task” by default.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly addRowLabel: Signal<string> = computed(
    () => this.copy().addRow ?? CW_DATA_TABLE_TEXTS.addRow,
  );

  /**
   * Property skeletonRowClasses
   *
   * @description
   * Classes of a loading row at the current density and phone layout.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly skeletonRowClasses: Signal<string> = computed(
    () =>
      `border-b ${ROW_HEIGHTS[this.density()]}${
        this.cards() ? ' max-md:flex max-md:h-auto max-md:gap-3 max-md:p-3' : ''
      }`,
  );

  /**
   * Property bodyMotion
   *
   * @description
   * Suppresses entry animation in virtual mode so recycled rows do not replay it.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly bodyMotion: Signal<string> = computed(
    () => `${this.virtual() ? '' : BODY_MOTION} ${this.phoneBlock()}`,
  );

  /**
   * Property skeletonRows
   *
   * @description
   * Indices of loading skeleton rows.
   *
   * @type {number[]}
   * @readonly
   */
  protected readonly skeletonRows: number[] = SKELETON_ROWS;

  /**
   * Property skeletonSelectClasses
   *
   * @description
   * Classes added to the selection cell of a loading row.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly skeletonSelectClasses: Signal<string> = computed(
    () => `${this.cards() ? 'max-md:p-0' : ''} ${this.edgeClasses(SELECT, 'body')}`,
  );

  /**
   * Property skeletonWidths
   *
   * @description
   * Widths used by loading skeleton cells.
   *
   * @type {string[]}
   * @readonly
   */
  protected readonly skeletonWidths: string[] = SKELETON_WIDTHS;

  /**
   * Property selectKey
   *
   * @description
   * Key of the selection column.
   *
   * @type {string}
   * @readonly
   */
  protected readonly selectKey: string = SELECT;

  /**
   * Property headerKey
   *
   * @description
   * Key of the header row.
   *
   * @type {string}
   * @readonly
   */
  protected readonly headerKey: string = HEADER;

  /**
   * Property selectCellClasses
   *
   * @description
   * Classes for a row selection cell.
   *
   * @type {string}
   * @readonly
   */
  protected readonly selectCellClasses: Signal<string> = computed(
    () =>
      `${this.cards() ? `${CELL} w-10 pr-1 pl-3 max-md:order-first` : `${CELL_BASE} w-10 pr-1 pl-3`} ${this.edgeClasses(SELECT, 'body')}`,
  );

  /**
   * Property selectHeadClasses
   *
   * @description
   * Classes for the header selection cell.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly selectHeadClasses: Signal<string> = computed(
    () => `w-10 pr-1 pl-3 align-middle ${ɵFOCUS_INSET} ${this.edgeClasses(SELECT, 'head')}`,
  );

  /**
   * Property groupCellClasses
   *
   * @description
   * Classes for a group row cell.
   *
   * @type {string}
   * @readonly
   */
  protected readonly groupCellClasses: Signal<string> = computed(
    () =>
      `px-2 align-middle ${ɵFOCUS_INSET}${this.cards() ? ' max-md:block max-md:py-1' : ''} ${this.spanLine(
        PINNED_GROUP_LINE,
        PINNED_GROUP_LINE_DESKTOP,
      )}`,
  );

  /**
   * Property groupButtonClasses
   *
   * @description
   * Classes for a group toggle button.
   *
   * @type {string}
   * @readonly
   */
  protected readonly groupButtonClasses: string = `relative isolate flex h-6 min-w-0 items-center gap-2 overflow-hidden rounded-md px-1.5 text-sm transition-colors hover:bg-accent motion-reduce:transition-none ${ɵFOCUS} [&_ng-icon]:[--ng-icon__size:0.875rem]`;

  /**
   * Property bannerCellClasses
   *
   * @description
   * Classes for the selection banner cell.
   *
   * @type {string}
   * @readonly
   */
  protected readonly bannerCellClasses: Signal<string> = computed(
    () =>
      `px-3 text-center align-middle text-sm ${ɵFOCUS_INSET}${
        this.cards() ? ' max-md:block max-md:py-2' : ''
      }`,
  );

  /**
   * Property stateCellClasses
   *
   * @description
   * Classes for the loading or error cell.
   *
   * @type {string}
   * @readonly
   */
  protected readonly stateCellClasses: Signal<string> = computed(
    () => `p-3 ${ɵFOCUS_INSET} ${this.phoneBlock()}`,
  );

  /**
   * Property linkClasses
   *
   * @description
   * Classes for links in the grid.
   *
   * @type {string}
   * @readonly
   */
  protected readonly linkClasses: string = `rounded-sm font-medium text-primary underline-offset-4 hover:underline ${ɵFOCUS}`;

  /**
   * Property copy
   *
   * @description
   * Provided texts merged with `texts`.
   *
   * @type {Signal<CwDataTableTexts>}
   * @readonly
   */
  public readonly copy: Signal<CwDataTableTexts> = computed<CwDataTableTexts>(() => ({
    ...this.providedTexts,
    ...this.texts(),
  }));

  /**
   * Property resolvedColumns
   *
   * @description
   * Column settings merged with projected templates.
   *
   * @type {Signal<readonly ResolvedColumn<T>[]>}
   * @readonly
   */
  private readonly resolvedColumns: Signal<readonly ResolvedColumn<T>[]> = computed<
    readonly ResolvedColumn<T>[]
  >(() => {
    // A column the consumer just created has no `key` until its first binding (`ɵbound`).
    const children: readonly CwDataTableColumn[] = this.columnChildren().filter((child) =>
      child.ɵbound(),
    );
    const byKey: Map<string, CwDataTableColumn> = new Map<string, CwDataTableColumn>(
      children.map((child) => [child.key(), child]),
    );
    const base: readonly Partial<CwColumnDef<T>>[] =
      this.columns() ?? children.map((child) => child.definition() as Partial<CwColumnDef<T>>);
    const editable: boolean = this.editable();
    return base.map((given) => {
      const child: CwDataTableColumn | undefined =
        given.key === undefined ? undefined : byKey.get(given.key);
      const def: CwColumnDef<T> = { ...given, ...(child?.definition() ?? {}) } as CwColumnDef<T>;
      const editor: TemplateRef<CwCellEditorContext<T>> | undefined = child?.editor()?.template as
        TemplateRef<CwCellEditorContext<T>> | undefined;
      const key: string = def.key;
      return {
        key,
        header: def.header ?? key,
        headerHidden: def.headerHidden ?? false,
        headerTitle: def.headerTitle ?? null,
        width: def.width,
        minWidth: def.minWidth ?? DEFAULT_MIN_WIDTH,
        maxWidth: def.maxWidth ?? DEFAULT_MAX_WIDTH,
        align: def.align ?? 'start',
        sortable: def.sortable ?? false,
        resizable: def.resizable ?? true,
        hideable: def.hideable ?? true,
        editable: editable && !!editor && def.editable !== false,
        value: def.value ?? ((row: T) => (row as Record<string, unknown> | null)?.[key]),
        cell: child?.cell()?.template as TemplateRef<CwCellContext<T>> | undefined,
        editor,
        footer: def.footer,
        footerCell: (child?.ɵfooterCell() ?? undefined) as
          TemplateRef<CwFooterCellContext<T>> | undefined,
        headerCell: child?.ɵheaderCell() ?? undefined,
      };
    });
  });

  /**
   * Property columnByKey
   *
   * @description
   * Resolved columns indexed by key.
   *
   * @type {Signal<Map<string, ResolvedColumn<T>>>}
   * @readonly
   */
  private readonly columnByKey: Signal<Map<string, ResolvedColumn<T>>> = computed(
    () => new Map(this.resolvedColumns().map((column) => [column.key, column])),
  );

  /**
   * Property visibleColumns
   *
   * @description
   * Columns in `columnOrder`, the first definition pinned first, then the visible ones.
   *
   * @type {Signal<ResolvedColumn<T>[]>}
   * @readonly
   */
  protected readonly visibleColumns: Signal<ResolvedColumn<T>[]> = computed(() => {
    const columns: readonly ResolvedColumn<T>[] = this.resolvedColumns();
    if (columns.length === 0) return [];
    const [first, ...rest]: readonly ResolvedColumn<T>[] = columns;
    const byKey: Map<string, ResolvedColumn<T>> = this.columnByKey();
    const order: string[] = this.columnOrder().filter((key) => byKey.has(key) && key !== first.key);
    const ordered: ResolvedColumn<T>[] = [
      ...order.flatMap((key) => {
        const column: ResolvedColumn<T> | undefined = byKey.get(key);
        return column ? [column] : [];
      }),
      ...rest.filter((column) => !order.includes(column.key)),
    ];
    const visibility: Readonly<Record<string, boolean>> = this.columnVisibility();
    // A column is visible unless its key is explicitly `false`.
    return [
      first,
      ...ordered.filter(
        (c) => !c.hideable || !Object.hasOwn(visibility, c.key) || visibility[c.key],
      ),
    ];
  });

  /**
   * Property allOrderedKeys
   *
   * @description
   * Every column key in display order, hidden ones included.
   *
   * @type {Signal<string[]>}
   * @readonly
   */
  private readonly allOrderedKeys: Signal<string[]> = computed(() => {
    const columns: readonly ResolvedColumn<T>[] = this.resolvedColumns();
    if (columns.length === 0) return [];
    const [first, ...rest]: readonly ResolvedColumn<T>[] = columns;
    const known: Set<string> = new Set<string>(rest.map((column) => column.key));
    const order: string[] = this.columnOrder().filter((key) => known.has(key));
    return [first.key, ...order, ...rest.map((c) => c.key).filter((k) => !order.includes(k))];
  });

  /**
   * Property colCount
   *
   * @description
   * Number of rendered columns.
   *
   * @type {Signal<number>}
   * @readonly
   */
  protected readonly colCount: Signal<number> = computed(
    () => this.visibleColumns().length + (this.selectable() ? 1 : 0),
  );

  /**
   * Property spanCount
   *
   * @description
   * Physical column span in the active layout; ARIA retains the full column count.
   *
   * @type {Signal<number>}
   * @readonly
   */
  protected readonly spanCount: Signal<number> = computed(() =>
    this.phoneViewport() && this.phoneGrid()
      ? this.navigationColumns().length + (this.selectable() ? 1 : 0)
      : this.colCount(),
  );

  /**
   * Property totalCount
   *
   * @description
   * Number of rows matching the current filters.
   *
   * @type {Signal<number>}
   * @readonly
   */
  public readonly totalCount: Signal<number> = computed(() => this.total() ?? this.data().length);

  /**
   * Property pageCount
   *
   * @description
   * Number of pages, at least one.
   *
   * @type {Signal<number>}
   * @readonly
   */
  public readonly pageCount: Signal<number> = computed(() =>
    Math.max(1, Math.ceil(this.totalCount() / Math.max(1, this.pageSize()))),
  );

  /**
   * Property pageOffset
   *
   * @description
   * Offset of the current page.
   *
   * @type {Signal<number>}
   * @readonly
   */
  private readonly pageOffset: Signal<number> = computed(() => {
    const page: number | null = this.page();
    return page === null
      ? 0
      : (Math.min(Math.max(1, page), this.pageCount()) - 1) * this.pageSize();
  });

  /**
   * Property sortedRows
   *
   * @description
   * Locally sorted rows, or source rows in manual mode.
   *
   * @type {Signal<readonly T[]>}
   * @readonly
   */
  private readonly sortedRows: Signal<readonly T[]> = computed<readonly T[]>(() => {
    const data: readonly T[] = this.data();
    const byKey: Map<string, ResolvedColumn<T>> = this.columnByKey();
    const criteria: { column: ResolvedColumn<T>; sign: number }[] = this.sort().flatMap(
      (criterion) => {
        const column: ResolvedColumn<T> | undefined = byKey.get(criterion.key);
        return column ? [{ column, sign: criterion.dir === 'asc' ? 1 : -1 }] : [];
      },
    );
    if (this.manual() || criteria.length === 0) return data;
    return [...data].sort((x, y) => {
      for (const { column, sign } of criteria) {
        const a: unknown = column.value(x);
        const b: unknown = column.value(y);
        // Empty values stay last whatever the direction.
        if (isEmpty(a) || isEmpty(b)) {
          if (isEmpty(a) && isEmpty(b)) continue;
          return isEmpty(a) ? 1 : -1;
        }
        const result: number = compareValues(a, b, this.collator) * sign;
        if (result !== 0) return result;
      }
      return 0;
    });
  });
  // #endregion

  // #region Methods
  /**
   * Method groupKeyOf
   *
   * @description
   * Reads the group key of a row.
   *
   * @param {T} row - Source row.
   * @returns {string} Group key of the row.
   */
  private groupKeyOf(row: T): string {
    const by: string | null = this.groupBy();
    const value: unknown = by === null ? undefined : (row as Record<string, unknown> | null)?.[by];
    return toText(value, this.locale);
  }
  // #endregion

  // #region Properties
  /**
   * Property declaredGroups
   *
   * @description
   * Declared groups by value, in their order; empty without `groupBy`.
   *
   * @type {Signal<Map<string, CwGroupDef>>}
   * @readonly
   */
  private readonly declaredGroups: Signal<Map<string, CwGroupDef>> = computed(() =>
    this.groupBy() === null
      ? new Map<string, CwGroupDef>()
      : new Map(this.groups().map((group) => [toText(group.value, this.locale), group])),
  );

  /**
   * Property groupIndex
   *
   * @description
   * Group values in display order (declared groups, `groupOrder`, then order of appearance) with
   * their counts over every loaded row.
   *
   * @type {Signal<Map<string, number>>}
   * @readonly
   */
  private readonly groupIndex: Signal<Map<string, number>> = computed(() => {
    const counts: Map<string, number> = new Map<string, number>();
    if (this.groupBy() === null) return counts;
    for (const key of this.declaredGroups().keys()) counts.set(key, 0);
    for (const key of this.groupOrder()) counts.set(key, 0);
    for (const row of this.sortedRows()) {
      const key: string = this.groupKeyOf(row);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  });

  /**
   * Property pageRows
   *
   * @description
   * The rows of the page, in group order when grouped.
   *
   * @type {Signal<readonly T[]>}
   * @readonly
   */
  private readonly pageRows: Signal<readonly T[]> = computed<readonly T[]>(() => {
    let rows: readonly T[] = this.sortedRows();
    if (this.groupBy() !== null) {
      const order: string[] = [...this.groupIndex().keys()];
      const rank: Map<string, number> = new Map<string, number>(
        order.map((key, index) => [key, index]),
      );
      rows = [...rows].sort(
        (a, b) => (rank.get(this.groupKeyOf(a)) ?? 0) - (rank.get(this.groupKeyOf(b)) ?? 0),
      );
    }
    if (this.page() === null || this.manual()) return rows;
    const offset: number = this.pageOffset();
    return rows.slice(offset, offset + this.pageSize());
  });

  /**
   * Property groupEntries
   *
   * @description
   * Rendered groups and their rows: declared groups (`groups`) first and even when empty, then the
   * values of the loaded rows; each with its trailing add row when `addRow` applies.
   *
   * @type {Signal<readonly GroupEntry<T>[]>}
   * @readonly
   */
  protected readonly groupEntries: Signal<readonly GroupEntry<T>[]> = computed<
    readonly GroupEntry<T>[]
  >(() => {
    const rows: readonly T[] = this.pageRows();
    const trackBy: (row: T) => string = this.trackBy();
    const adds: boolean = this.addRow() && this.editable();
    // aria-rowindex: the header is row 1; rows of earlier pages count before this page.
    let index: number = 1 + this.pageOffset();
    const entry: (row: T) => RowEntry<T> = (row: T): RowEntry<T> => {
      const id: string = trackBy(row);
      index += 1;
      return { row, id, key: `r:${id}`, rowIndex: index };
    };
    const addIndex: () => number = (): number => {
      if (!adds) return 0;
      index += 1;
      return index;
    };
    if (this.groupBy() === null) {
      const entries: RowEntry<T>[] = rows.map(entry);
      return [
        {
          key: null,
          rowKey: '',
          label: '',
          count: rows.length,
          collapsed: false,
          rowIndex: 0,
          rows: entries,
          addKey: 'a:',
          addIndex: addIndex(),
        },
      ];
    }
    const declared: Map<string, CwGroupDef> = this.declaredGroups();
    const buckets: Map<string, T[]> = new Map<string, T[]>();
    for (const key of declared.keys()) buckets.set(key, []);
    for (const row of rows) {
      const key: string = this.groupKeyOf(row);
      const bucket: T[] | undefined = buckets.get(key);
      if (bucket) bucket.push(row);
      else buckets.set(key, [row]);
    }
    const collapsed: Set<string> = new Set<string>(this.collapsed());
    const label: (key: string) => string = this.groupLabel();
    const counts: Map<string, number> = this.groupIndex();
    return [...buckets.entries()].map(([key, members]: [string, T[]]) => {
      index += 1;
      const rowIndex: number = index;
      const folded: boolean = collapsed.has(key);
      const definition: CwGroupDef | undefined = declared.get(key);
      const entries: RowEntry<T>[] = folded ? [] : members.map(entry);
      return {
        key,
        rowKey: `g:${key}`,
        label: definition?.label ?? label(key),
        count:
          definition?.count ??
          (this.manual() ? members.length : (counts.get(key) ?? members.length)),
        collapsed: folded,
        rowIndex,
        rows: entries,
        addKey: `a:${key}`,
        addIndex: folded ? 0 : addIndex(),
      };
    });
  });

  /**
   * Property foldGroups
   *
   * @description
   * Fold state before viewport slicing, so recycling virtual rows never counts as a fold.
   *
   * @type {Signal<readonly TableFoldGroup[]>}
   * @readonly
   */
  private readonly foldGroups: Signal<readonly TableFoldGroup[]> = computed(
    (): readonly TableFoldGroup[] => {
      const accessor: ((row: T) => number) | null = this.rowDepth();
      if (!this.foldMotion() || (!accessor && this.groupBy() === null)) return [];
      const depth: (row: T) => number = accessor ?? defaultRowDepth;
      return this.groupEntries().map((group: GroupEntry<T>): TableFoldGroup => {
        const roots: string[] = [];
        const children: string[] = [];
        for (const entry of group.rows) {
          if (depth(entry.row) > 0) children.push(entry.key);
          else roots.push(entry.key);
        }
        return {
          key: group.rowKey,
          collapsed: group.collapsed,
          roots,
          children,
          addRow: group.addIndex > 0 ? group.addKey : null,
        };
      });
    },
  );

  /**
   * Property scheduleVirtualMeasurement
   *
   * @description
   * Schedules browser measurements after rendered density or window changes.
   *
   * @type {(() => void) | null}
   */
  private scheduleVirtualMeasurement: (() => void) | null = null;

  /**
   * Property viewport
   *
   * @description
   * Last coalesced scroller measurements in pixels and responsive layout state.
   *
   * @type {WritableSignal<VirtualViewport>}
   * @readonly
   */
  private readonly viewport: WritableSignal<VirtualViewport> = signal({
    top: 0,
    height: 0,
    mobile: false,
    banner: 0,
  });

  /**
   * Property mobileLayout
   *
   * @description
   * Responsive layout state isolated from scroll position.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  private readonly mobileLayout: Signal<boolean> = computed(() => this.viewport().mobile);

  /**
   * Property measuredHeights
   *
   * @description
   * Measured line heights in pixels, keyed by navigation identity.
   *
   * @type {WritableSignal<ReadonlyMap<string, number>>}
   * @readonly
   */
  private readonly measuredHeights: WritableSignal<ReadonlyMap<string, number>> = signal<
    ReadonlyMap<string, number>
  >(new Map<string, number>());

  /**
   * Property focusedRow
   *
   * @description
   * Row containing browser focus, retained while it lies outside the window.
   *
   * @type {WritableSignal<string | null>}
   * @readonly
   */
  private readonly focusedRow: WritableSignal<string | null> = signal<string | null>(null);

  /**
   * Property lineIndices
   *
   * @description
   * Model positions by navigation key, rebuilt only when the line model changes.
   *
   * @type {Signal<Map<string, number>>}
   * @readonly
   */
  private readonly lineIndices: Signal<Map<string, number>> = computed(
    () => new Map(this.virtualModel().lines.map((line, index) => [line.key, index])),
  );

  /**
   * Property virtualModel
   *
   * @description
   * Ordered lines and cumulative pixel offsets, rebuilt only when groups or height estimates change.
   *
   * @type {Signal<VirtualModel<T>>}
   * @readonly
   */
  private readonly virtualModel: Signal<VirtualModel<T>> = computed(() => {
    const mobile: boolean = this.mobileLayout();
    const measured: ReadonlyMap<string, number> = this.measuredHeights();
    const heights: { row: number; group: number } = VIRTUAL_HEIGHTS[this.density()];
    const lines: VirtualLine<T>[] = [];
    const offsets: number[] = [0];
    for (const group of this.groupEntries()) {
      if (group.key !== null)
        lines.push({
          group,
          entry: null,
          kind: 'group',
          key: group.rowKey,
          height: heights.group,
        });
      for (const entry of group.rows)
        lines.push({
          group,
          entry,
          kind: 'row',
          key: entry.key,
          height: heights.row,
        });
      if (group.addIndex > 0)
        lines.push({ group, entry: null, kind: 'add', key: group.addKey, height: heights.row });
    }
    if (mobile && measured.size > 0) {
      let rowSum: number = 0;
      let rowCount: number = 0;
      let groupSum: number = 0;
      let groupCount: number = 0;
      for (const line of lines) {
        const height: number | undefined = measured.get(line.key);
        if (height === undefined || line.kind === 'add') continue;
        if (line.entry) {
          rowSum += height;
          rowCount += 1;
        } else {
          groupSum += height;
          groupCount += 1;
        }
      }
      // An add row keeps its one-line height on a phone; rows and group headers take the mean of
      // their measured kind, cards wrapping to unknown heights.
      for (const line of lines)
        line.height =
          measured.get(line.key) ??
          (line.kind === 'add'
            ? heights.row
            : line.entry
              ? rowCount
                ? rowSum / rowCount
                : heights.row
              : groupCount
                ? groupSum / groupCount
                : heights.group);
    }
    if (!mobile) {
      for (const line of lines) line.height = measured.get(line.key) ?? line.height;
    }
    for (const line of lines) offsets.push(offsets[offsets.length - 1] + line.height);
    return { lines, offsets };
  });

  /**
   * Property virtualWindow
   *
   * @description
   * Window boundaries and spacer heights, found by binary search over cumulative heights.
   *
   * @type {Signal<VirtualWindow>}
   * @readonly
   */
  protected readonly virtualWindow: Signal<VirtualWindow> = computed(
    () => {
      const { lines, offsets }: VirtualModel<T> = this.virtualModel();
      const viewport: VirtualViewport = this.viewport();
      const top: number = Math.max(0, viewport.top - viewport.banner);
      const bottom: number = Math.max(
        top,
        viewport.top + viewport.height - this.headerOffset(viewport) - viewport.banner,
      );
      const find: (value: number) => number = (value: number): number => {
        let low: number = 0;
        let high: number = lines.length;
        while (low < high) {
          const mid: number = Math.floor((low + high) / 2);
          if (offsets[mid + 1] <= value) low = mid + 1;
          else high = mid;
        }
        return low;
      };
      const start: number = Math.max(0, find(top) - 10);
      const end: number = Math.min(lines.length, Math.max(start + 20, find(bottom) + 11));
      return { start, end, top: offsets[start], bottom: offsets[lines.length] - offsets[end] };
    },
    {
      equal: (a, b) =>
        a.start === b.start && a.end === b.end && a.top === b.top && a.bottom === b.bottom,
    },
  );

  /**
   * Property virtualSegments
   *
   * @description
   * Ordered window and pinned lines, with the gaps before each disjoint line.
   *
   * @type {Signal<{ indices: number[]; top: number; gaps: Map<string, number>; bottom: number }>}
   * @readonly
   */
  protected readonly virtualSegments: Signal<{
    indices: number[];
    top: number;
    gaps: Map<string, number>;
    bottom: number;
  }> = computed(() => {
    const model: VirtualModel<T> = this.virtualModel();
    const window: VirtualWindow = this.virtualWindow();
    const editing: EditState | null = this.editing();
    const keys: (string | null | undefined)[] = [
      this.focusedRow(),
      this.active()?.row,
      editing ? `r:${editing.rowId}` : null,
    ];
    const pinned: number[] = [
      ...new Set(
        keys
          .map((key) => (key == null ? undefined : this.lineIndices().get(key)))
          .filter(
            (index): index is number =>
              index !== undefined && (index < window.start || index >= window.end),
          ),
      ),
    ].sort((a, b) => a - b);
    const indices: number[] = pinned.filter((index) => index < window.start);
    for (let index: number = window.start; index < window.end; index += 1) indices.push(index);
    indices.push(...pinned.filter((index) => index >= window.end));
    const gaps: Map<string, number> = new Map<string, number>();
    for (let index: number = 1; index < indices.length; index += 1) {
      if (indices[index] > indices[index - 1] + 1)
        gaps.set(
          model.lines[indices[index]].key,
          model.offsets[indices[index]] - model.offsets[indices[index - 1] + 1],
        );
    }
    const first: number = indices[0] ?? 0;
    const last: number = indices.at(-1) ?? -1;
    return {
      indices,
      top: model.offsets[first],
      gaps,
      bottom: model.offsets[model.lines.length] - model.offsets[last + 1],
    };
  });

  /**
   * Property visibleLineKeys
   *
   * @description
   * Keys in the window and the focused line.
   *
   * @type {Signal<Set<string>>}
   * @readonly
   */
  protected readonly visibleLineKeys: Signal<Set<string>> = computed(
    () =>
      new Set(this.virtualSegments().indices.map((index) => this.virtualModel().lines[index].key)),
  );

  /**
   * Property displayedGroups
   *
   * @description
   * Groups restricted to visible and focused lines, preserving rowgroup structure.
   *
   * @type {Signal<readonly GroupEntry<T>[]>}
   * @readonly
   */
  protected readonly displayedGroups: Signal<readonly GroupEntry<T>[]> = computed(() => {
    if (!this.virtual()) return this.groupEntries();
    const lines: VirtualLine<T>[] = this.virtualModel().lines;
    const groups: GroupEntry<T>[] = [];
    for (const index of this.virtualSegments().indices) {
      const line: VirtualLine<T> = lines[index];
      let group: GroupEntry<T> | undefined = groups.at(-1);
      if (group?.rowKey !== line.group.rowKey) {
        group = { ...line.group, rows: [] };
        groups.push(group);
      }
      if (line.entry) (group.rows as RowEntry<T>[]).push(line.entry);
    }
    return groups;
  });

  /**
   * Property renderedRows
   *
   * @description
   * Rendered data rows in order: ranges and arrow selection follow it.
   *
   * @type {Signal<RowEntry<T>[]>}
   * @readonly
   */
  private readonly renderedRows: Signal<RowEntry<T>[]> = computed(() =>
    this.groupEntries().flatMap((group) => group.rows),
  );

  /**
   * Property rowByKey
   *
   * @description
   * Rendered rows indexed by grid key.
   *
   * @type {Signal<Map<string, RowEntry<T>>>}
   * @readonly
   */
  private readonly rowByKey: Signal<Map<string, RowEntry<T>>> = computed(
    () => new Map(this.renderedRows().map((entry) => [entry.key, entry])),
  );

  /**
   * Property pageIds
   *
   * @description
   * Ids of the rows of the page, folded groups included: the header checkbox covers them.
   *
   * @type {Signal<string[]>}
   * @readonly
   */
  protected readonly pageIds: Signal<string[]> = computed(() => {
    const trackBy: (row: T) => string = this.trackBy();
    return this.pageRows().map((row) => trackBy(row));
  });

  /**
   * Property selectedSet
   *
   * @description
   * Explicitly selected row identifiers.
   *
   * @type {Signal<Set<string>>}
   * @readonly
   */
  private readonly selectedSet: Signal<Set<string>> = computed(() => {
    const selection: CwDataTableSelection = this.selection();
    return new Set(selection === 'all' ? this.pageIds() : selection);
  });

  /**
   * Property selectedCount
   *
   * @description
   * Number of selected rows.
   *
   * @type {Signal<number>}
   * @readonly
   */
  public readonly selectedCount: Signal<number> = computed(() => {
    const selection: CwDataTableSelection = this.selection();
    return selection === 'all' ? this.totalCount() : selection.length;
  });

  /**
   * Property headerState
   *
   * @description
   * Selection checkbox state for the page.
   *
   * @type {Signal<"checked" | "unchecked" | "indeterminate">}
   * @readonly
   */
  protected readonly headerState: Signal<'checked' | 'unchecked' | 'indeterminate'> = computed(
    () => {
      const ids: string[] = this.pageIds();
      if (this.selection() === 'all') return ids.length ? 'checked' : 'unchecked';
      const selected: Set<string> = this.selectedSet();
      const count: number = ids.filter((id) => selected.has(id)).length;
      if (count === 0) return 'unchecked';
      return count === ids.length ? 'checked' : 'indeterminate';
    },
  );

  /**
   * Property bannerState
   *
   * @description
   * “Select all 128 tasks” once the page is ticked and more rows match.
   *
   * @type {Signal<"all" | "offer" | null>}
   * @readonly
   */
  protected readonly bannerState: Signal<'all' | 'offer' | null> = computed<'offer' | 'all' | null>(
    () => {
      if (!this.selectable() || this.loading()) return null;
      if (this.selection() === 'all') return 'all';
      const more: boolean = this.totalCount() > this.pageIds().length;
      return more && this.headerState() === 'checked' ? 'offer' : null;
    },
  );

  /**
   * Property rangeFirst
   *
   * @description
   * One-based position of the first page row.
   *
   * @type {Signal<number>}
   * @readonly
   */
  public readonly rangeFirst: Signal<number> = computed(() =>
    this.totalCount() === 0 ? 0 : this.pageOffset() + 1,
  );

  /**
   * Property rangeLast
   *
   * @description
   * One-based position of the last page row.
   *
   * @type {Signal<number>}
   * @readonly
   */
  public readonly rangeLast: Signal<number> = computed(() =>
    Math.min(this.totalCount(), this.pageOffset() + this.pageRows().length),
  );

  /**
   * Property isEmpty
   *
   * @description
   * Whether the empty state replaces the body, including an empty consumer-filtered result.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly isEmpty: Signal<boolean> = computed(
    () =>
      this.pageRows().length === 0 &&
      (this.filtered() ||
        (this.declaredGroups().size === 0 &&
          !(this.groupBy() === null && this.addRow() && this.editable()))),
  );

  /**
   * Property hasProjectedEmpty
   *
   * @description
   * Whether custom empty-state content is projected.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly hasProjectedEmpty: Signal<boolean> = computed(() => !!this.projectedEmpty());

  /**
   * Property groupHeader
   *
   * @description
   * Projected group header template, if present.
   *
   * @type {Signal<TemplateRef<CwGroupContext> | null>}
   * @readonly
   */
  protected readonly groupHeader: Signal<TemplateRef<CwGroupContext> | null> = computed(
    () => this.groupTemplate()?.template ?? null,
  );

  /**
   * Property bulkBarVisible
   *
   * @description
   * Whether the selection toolbar is shown.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly bulkBarVisible: Signal<boolean> = computed(
    () => this.selectedCount() > 0 && (this.bulkActions().length > 0 || !!this.projectedBulkBar()),
  );

  /**
   * Property ariaRowCount
   *
   * @description
   * Total row count reported by the grid.
   *
   * @type {Signal<number>}
   * @readonly
   */
  protected readonly ariaRowCount: Signal<number> = computed(() => {
    const entries: readonly GroupEntry<T>[] = this.groupEntries();
    const groups: number = this.groupBy() === null ? 0 : entries.length;
    const adds: number = entries.filter((group) => group.addIndex > 0).length;
    return this.totalCount() + 1 + groups + adds + (this.footerShown() ? 1 : 0);
  });

  /**
   * Property footerShown
   *
   * @description
   * Whether the footer row renders: a visible column has a `footer` function or a `cwFooterCell` template, and the grid shows rows (not loading, not in error, not empty).
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly footerShown: Signal<boolean> = computed(
    () =>
      this.visibleColumns().some((column) => !!column.footer || !!column.footerCell) &&
      !this.loading() &&
      this.error() === null &&
      !this.isEmpty(),
  );

  /**
   * Property footerValues
   *
   * @description
   * Result of each visible column's `footer` function over every row of `data`.
   *
   * @type {Signal<ReadonlyMap<string, unknown>>}
   * @readonly
   */
  private readonly footerValues: Signal<ReadonlyMap<string, unknown>> = computed(() => {
    if (!this.footerShown()) return new Map<string, unknown>();
    const rows: readonly T[] = this.data();
    return new Map<string, unknown>(
      this.visibleColumns().flatMap((column) =>
        column.footer ? [[column.key, column.footer(rows)] as [string, unknown]] : [],
      ),
    );
  });

  /**
   * Property endFlush
   *
   * @description
   * Whether the bottom of the table meets the bottom of the scroller's client area, with no
   * horizontal scrollbar in between: measured on scroll and on any change of the scroller's or
   * the table's size.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  private readonly endFlush: WritableSignal<boolean> = signal(false);

  /**
   * Property fillSpace
   *
   * @description
   * Whether the `fillHeight` filler takes more than 1 px of height, measured with `endFlush`: rows
   * that fill or overflow the scroll area leave it no spare height, and the last row's line then
   * meets the bottom edge. True until measured, so that the server-rendered and first frames draw
   * the filler of a grid with free space as it will stay.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  private readonly fillSpace: WritableSignal<boolean> = signal(true);

  /**
   * Property fillDisplayed
   *
   * @description
   * Whether the `fillHeight` filler is rendered and displayed at the current breakpoint: below
   * 768 px the `cards` layout hides it (`max-md:hidden`, the same `(width < 48rem)` query as
   * `phoneViewport`) and the table keeps the height of its cards.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  private readonly fillDisplayed: Signal<boolean> = computed(
    () => this.fillShown() && !(this.cards() && this.phoneViewport()),
  );

  /**
   * Property bottomFlush
   *
   * @description
   * Whether the line under the grid's last row meets the frame's bottom border or the
   * pagination's top border (`data-cw-flush` on the scroller): the table meets the bottom of the
   * scroller, and its rows end with a line, which a footer row and the error and empty states do
   * not draw; nor does a `fillHeight` filler that is displayed and takes spare height between the
   * last row and that edge.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly bottomFlush: Signal<boolean> = computed(
    () =>
      this.endFlush() &&
      !this.footerShown() &&
      !(this.fillDisplayed() && this.fillSpace()) &&
      (this.loading() || (this.error() === null && !this.isEmpty())),
  );

  /**
   * Property footerGroupClasses
   *
   * @description
   * Classes of the footer group: sticky at the bottom of the scroller; a static block under the cards below 768 px.
   * A separated grid uses a single rule across the group. In the collapsed layout its footer
   * keeps its own compositing layer so Chromium retains the cell rules at fractional scaling.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly footerGroupClasses: Signal<string> = computed(() => {
    const cards: string = this.cards() ? 'max-md:static max-md:block' : '';
    const rule: string = this.pinnedGrid()
      ? this.cards()
        ? PINNED_GRID_FOOT_RULE_DESKTOP
        : PINNED_GRID_FOOT_RULE
      : `will-change-transform ${this.cards() ? 'max-md:will-change-auto' : ''}`;
    return `sticky bottom-0 z-10 bg-background ${cards} ${rule}`;
  });

  /**
   * Property footerRowClasses
   *
   * @description
   * Classes of the footer row: one header row high, small medium muted text (mockup `App.dc.html`, sheet footer); a wrapping line under the cards below 768 px.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly footerRowClasses: Signal<string> = computed(
    () =>
      `h-9 border-t text-xs font-medium text-muted-foreground${
        this.cards()
          ? ' max-md:flex max-md:h-auto max-md:flex-wrap max-md:items-center max-md:gap-x-3 max-md:gap-y-1 max-md:px-3 max-md:py-2'
          : ''
      }`,
  );

  /**
   * Property footerSelectClasses
   *
   * @description
   * Classes of the footer cell under the selection column.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly footerSelectClasses: Signal<string> = computed(
    () =>
      `w-10 pr-1 pl-3 align-middle ${ɵFOCUS_INSET}${this.cards() ? ' max-md:hidden' : ''} ${this.edgeClasses(SELECT, 'foot')}`,
  );
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Maintains grid focus and range selection, and wires virtual scrolling and measurements.
   *
   * @constructor
   */
  public constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.cancelLongPress();
      this.menuClosing?.unsubscribe();
      if (this.menuRow() !== null) this.rowContextMenu()?.close();
    });
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      this.observeFolds();
      this.observeBottomEdge();
      // nearEnd: once per approach of the end; a new `data` (the next page) or leaving the zone arms
      // it again, so a consumer that has no more rows is not called on every scroll frame.
      let armed: boolean = true;
      let lastData: readonly T[] | null = null;
      effect(() => {
        if (!this.virtual() || this.loading() || this.error() !== null) return;
        const data: readonly T[] = this.data();
        const total: number = this.virtualModel().lines.length;
        const near: boolean =
          total > 0 && total - this.virtualWindow().end <= this.nearEndThreshold();
        if (data !== lastData) {
          lastData = data;
          armed = true;
        }
        if (!near) {
          armed = true;
          return;
        }
        if (!armed) return;
        armed = false;
        untracked(() => {
          this.nearEnd.emit();
        });
      });
      effect((onCleanup) => {
        const view: Window | null = this.host.ownerDocument.defaultView;
        if (!view) return;
        const update: () => void = (): void => {
          const browser: Partial<Window> = view;
          this.phoneViewport.set(
            typeof browser.matchMedia === 'function' &&
              browser.matchMedia('(width < 48rem)').matches,
          );
        };
        update();
        view.addEventListener('resize', update);
        onCleanup(() => {
          view.removeEventListener('resize', update);
        });
      });
      afterNextRender(() => {
        effect(
          (onCleanup) => {
            if (!this.virtual()) return;
            const scroller: HTMLElement = this.scroller().nativeElement;
            let frame: number = 0;
            let layout: string = '';
            let lastData: readonly T[] | null = null;
            let lastWidths: Readonly<Record<string, number>> | null = null;
            const observed: Set<HTMLElement> = new Set<HTMLElement>();
            const update: () => void = (): void => {
              frame = 0;
              const view: Partial<Window> | null = scroller.ownerDocument.defaultView;
              const mobile: boolean =
                typeof view?.matchMedia === 'function' &&
                view.matchMedia('(width < 48rem)').matches;
              const signature: string = JSON.stringify([
                mobile,
                this.density(),
                scroller.clientWidth,
                this.visibleColumns().map((column) => column.key),
              ]);
              const old: VirtualViewport = this.viewport();
              const model: VirtualModel<T> = this.virtualModel();
              const scrollTop: number = scroller.scrollTop;
              const banner: number =
                scroller.querySelector<HTMLElement>('tr[data-cw-row="banner"]')?.offsetHeight ?? 0;
              const current: ReadonlyMap<string, number> = this.measuredHeights();
              // New data or column widths can change the height of rows that are not rendered, which
              // the row observer cannot see: drop every cached height and measure again.
              const data: readonly T[] = this.data();
              const widths: Readonly<Record<string, number>> = this.columnWidths();
              const reset: boolean =
                signature !== layout || data !== lastData || widths !== lastWidths;
              layout = signature;
              lastData = data;
              lastWidths = widths;
              let measured: Map<string, number> | null = reset ? new Map<string, number>() : null;
              const rows: HTMLElement[] = Array.from(
                scroller.querySelectorAll<HTMLElement>(
                  'tr[data-cw-row^="r:"], tr[data-cw-row^="g:"], tr[data-cw-row^="a:"]',
                ),
              );
              const currentRows: Set<HTMLElement> = new Set<HTMLElement>(rows);
              for (const row of observed) {
                if (!currentRows.has(row)) {
                  observer?.unobserve(row);
                  observed.delete(row);
                }
              }
              for (const row of rows) {
                if (!observed.has(row)) {
                  observer?.observe(row);
                  observed.add(row);
                }
                const key: string | undefined = row.dataset['cwRow'];
                const height: number = row.offsetHeight;
                if (!key || height <= 0) continue;
                const estimate: number = key.startsWith('g:')
                  ? VIRTUAL_HEIGHTS[this.density()].group
                  : VIRTUAL_HEIGHTS[this.density()].row;
                const previous: number = (measured ?? current).get(key) ?? (mobile ? 0 : estimate);
                if (Math.abs(height - previous) >= 1) {
                  measured ??= new Map<string, number>(current);
                  if (!mobile && Math.abs(height - estimate) < 1) measured.delete(key);
                  else measured.set(key, height);
                }
              }
              const changed: boolean = reset
                ? current.size > 0 || (measured?.size ?? 0) > 0
                : measured !== null;
              let anchor: number = 0;
              if (changed || mobile !== old.mobile) {
                const position: number = Math.max(0, scrollTop - old.banner);
                let high: number = model.lines.length;
                while (anchor < high) {
                  const middle: number = Math.floor((anchor + high) / 2);
                  if (model.offsets[middle + 1] <= position) anchor = middle + 1;
                  else high = middle;
                }
              }
              if (changed && measured) this.measuredHeights.set(measured);
              const next: VirtualViewport = {
                top: scrollTop,
                height: scroller.clientHeight,
                mobile,
                banner,
              };
              if (
                Object.keys(next).some(
                  (key) => next[key as keyof VirtualViewport] !== old[key as keyof VirtualViewport],
                )
              )
                this.viewport.set(next);
              if ((changed || mobile !== old.mobile) && anchor < model.lines.length) {
                const updated: VirtualModel<T> = this.virtualModel();
                const delta: number = updated.offsets[anchor] - model.offsets[anchor];
                if (delta !== 0) {
                  scroller.scrollTop = Math.max(0, scrollTop + delta);
                  this.viewport.update((viewport) => ({ ...viewport, top: scroller.scrollTop }));
                }
              }
            };
            const schedule: () => void = (): void => {
              if (!frame) frame = requestAnimationFrame(update);
            };
            this.scheduleVirtualMeasurement = schedule;
            scroller.addEventListener('scroll', schedule, { passive: true });
            scroller.ownerDocument.defaultView?.addEventListener('resize', schedule);
            const observer: ResizeObserver | null =
              typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
            observer?.observe(scroller);
            untracked(update);
            onCleanup(() => {
              this.scheduleVirtualMeasurement = null;
              scroller.removeEventListener('scroll', schedule);
              scroller.ownerDocument.defaultView?.removeEventListener('resize', schedule);
              observer?.disconnect();
              observed.clear();
              if (frame) cancelAnimationFrame(frame);
            });
          },
          { injector: this.injector },
        );
      });
    }
    afterRenderEffect({
      read: () => {
        if (!this.virtual()) return;
        this.density();
        this.virtualSegments();
        this.visibleColumns();
        this.columnWidths();
        this.data();
        this.bannerState();
        this.loading();
        this.error();
        this.isEmpty();
        this.scheduleVirtualMeasurement?.();
      },
    });
    // Shift + click on a row checkbox selects a range: caught in the capture phase, before the
    // checkbox toggles itself, so the box never shows a state the selection does not have.
    this.host.addEventListener(
      'click',
      (event) => {
        // The click that ends a long press belongs to the menu it opened, not to the row.
        if (this.pressOpened) {
          this.pressOpened = false;
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        const target: Element | null = event.target as Element | null;
        if (!event.shiftKey || !target?.closest('[data-cw-select]')) return;
        const rowKey: string | undefined =
          target.closest<HTMLElement>('[data-cw-row]')?.dataset['cwRow'];
        const entry: RowEntry<T> | undefined = rowKey ? this.rowByKey().get(rowKey) : undefined;
        if (!entry) return;
        event.preventDefault();
        event.stopPropagation();
        this.selectRange(entry.id);
      },
      { capture: true },
    );

    // One tab stop for the whole grid: the active cell has tabindex 0, every other cell and every
    // control inside a cell -1, except the controls of the active cell (reached with Tab) and of
    // an open editor.
    afterRenderEffect({
      write: () => {
        this.groupEntries();
        this.groupSelection();
        if (this.virtual()) this.virtualSegments();
        this.navigationColumns();
        this.loading();
        this.error();
        this.bannerState();
        this.editing();
        const active: ActiveCell | null = this.active();
        const table: HTMLTableElement = this.tableRef().nativeElement;
        const activeRow: HTMLElement | undefined = active
          ? this.navRows().find((row) => row.dataset['cwRow'] === active.row)
          : undefined;
        const hiddenActive: boolean =
          !!active &&
          !!activeRow &&
          this.phoneViewport() &&
          this.phoneGrid() &&
          this.visibleColumns().some(
            (column) => column.key === active.col && !this.phoneKept().has(column.key),
          );
        const target: HTMLElement | null =
          this.cellElement(active) ??
          (hiddenActive && activeRow && active ? this.nearestCell(activeRow, active.col) : null) ??
          this.defaultCell();
        if (active && target && hiddenActive) {
          const col: string | undefined = target.dataset['cwCol'];
          if (col) this.active.set({ row: active.row, col });
          if (
            table.contains(table.ownerDocument.activeElement) &&
            (table.ownerDocument.activeElement as HTMLElement)
              .closest('[data-cw-cell]')
              ?.getAttribute('data-cw-col') === active.col
          )
            target.focus();
        }
        // A handle without an explicit width reports the rendered one (aria-valuenow is required).
        for (const handle of Array.from(table.querySelectorAll<HTMLElement>('[data-cw-resize]'))) {
          if (!handle.hasAttribute('aria-valuenow')) {
            const width: number = handle.parentElement?.getBoundingClientRect().width ?? 0;
            handle.setAttribute('aria-valuenow', String(Math.round(width)));
          }
        }
        for (const cell of Array.from(table.querySelectorAll<HTMLElement>('[data-cw-cell]'))) {
          const isActive: boolean = cell === target;
          cell.tabIndex = isActive ? 0 : -1;
          const free: boolean = isActive || cell.hasAttribute('data-editing');
          for (const control of Array.from(cell.querySelectorAll<HTMLElement>(FOCUSABLE))) {
            if (!control.hasAttribute('data-cw-tabindex')) {
              control.setAttribute('data-cw-tabindex', control.getAttribute('tabindex') ?? '');
            }
            const original: string = control.getAttribute('data-cw-tabindex') ?? '';
            if (!free) control.setAttribute('tabindex', '-1');
            else if (original === '') control.removeAttribute('tabindex');
            else control.setAttribute('tabindex', original);
          }
        }
      },
    });
  }
  // #endregion

  // Template helpers -------------------------------------------------------------------------

  // #region Methods
  /**
   * Method observeBottomEdge
   *
   * @description
   * Keeps `endFlush` up to date: whether the table's bottom lies within 1 px of the bottom of the
   * scroller's client area, where the line under the last row meets the frame's or the
   * pagination's border; and `fillSpace`: whether the `fillHeight` filler still takes height
   * there. Read on scroll, which browsers dispatch once per frame at most, when the scroller, the
   * table or the filler changes size, and after a render that shows or hides the filler or
   * changes the rows; always after layout, never during a render, and without scheduling a frame.
   * A horizontal scrollbar that takes room under the rows separates that line from the border, so
   * the table is not flush then.
   */
  private observeBottomEdge(): void {
    let stop: (() => void) | null = null;
    let measureEdge: (() => void) | null = null;
    inject(DestroyRef).onDestroy((): void => {
      stop?.();
    });
    // Rows that fill the table's height shrink the filler without resizing the table.
    afterRenderEffect({
      read: (): void => {
        this.fillShown();
        this.displayedGroups();
        measureEdge?.();
      },
    });
    afterNextRender((): void => {
      const scroller: HTMLElement = this.scroller().nativeElement;
      const table: HTMLTableElement = this.tableRef().nativeElement;
      let observedFill: HTMLElement | null = null;
      const measure: () => void = (): void => {
        const filler: HTMLElement | null = table.querySelector<HTMLElement>('tbody[data-cw-fill]');
        if (filler !== observedFill) {
          if (observedFill) observer?.unobserve(observedFill);
          if (filler) observer?.observe(filler);
          observedFill = filler;
        }
        this.fillSpace.set(filler !== null && filler.getBoundingClientRect().height > 1);
        const bottom: number =
          scroller.getBoundingClientRect().top + scroller.clientTop + scroller.clientHeight;
        // A classic horizontal scrollbar takes room under the client area; an overlay one does not.
        const scrollbar: boolean =
          scroller.offsetHeight - scroller.clientTop * 2 - scroller.clientHeight > 2;
        // A scroller that is not laid out (hidden, or no layout engine) has no bottom edge.
        this.endFlush.set(
          scroller.clientHeight > 0 &&
            !scrollbar &&
            Math.abs(table.getBoundingClientRect().bottom - bottom) < 1,
        );
      };
      scroller.addEventListener('scroll', measure, { passive: true });
      const observer: ResizeObserver | null =
        typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
      observer?.observe(scroller);
      observer?.observe(table);
      measure();
      measureEdge = measure;
      stop = (): void => {
        measureEdge = null;
        scroller.removeEventListener('scroll', measure);
        observer?.disconnect();
      };
    });
  }

  /**
   * Method observeFolds
   *
   * @description
   * Animates rendered rows only when their logical fold state changes. Row geometry is read twice
   * per fold, just before and just after the DOM update, and never on scroll, on a virtual
   * window move or on a data change that folds nothing. Measurements and any outgoing copies stay
   * outside the virtual row model.
   */
  private observeFolds(): void {
    const motion: TableFoldMotion = new TableFoldMotion();
    inject(DestroyRef).onDestroy((): void => {
      motion.stop();
    });
    // Fold state of the last render; null until the rows can be animated.
    let rendered: readonly TableFoldGroup[] | null = null;
    let pending: {
      groups: readonly TableFoldGroup[];
      frame: TableFoldFrame;
      changes: ReturnType<typeof tableFoldChanges>;
    } | null = null;
    // A component effect runs before this table's template refresh, so the DOM still shows the
    // rows of the last render: the one moment the old positions can be read without keeping a
    // baseline up to date on every scroll frame or virtual window move.
    effect((): void => {
      const groups: readonly TableFoldGroup[] = this.foldGroups();
      untracked((): void => {
        if (rendered === null || rendered === groups || this.loading() || this.error() !== null) {
          return;
        }
        const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges(rendered, groups);
        if (changes.entered.size === 0 && changes.exited.size === 0) return;
        const table: HTMLTableElement = this.tableRef().nativeElement;
        // A preference turned on during a fold must also end the effects of that fold now,
        // since no new fold will replace them.
        if (ɵprefersReducedMotion(table.ownerDocument)) {
          motion.stop();
          return;
        }
        pending = {
          groups,
          frame: measureTableFold(this.scroller().nativeElement, table),
          changes,
        };
      });
    });
    afterRenderEffect({
      mixedReadWrite: (): void => {
        const groups: readonly TableFoldGroup[] = this.foldGroups();
        const fold: typeof pending = pending;
        pending = null;
        if (groups.length === 0 || this.loading() || this.error() !== null) {
          rendered = null;
          motion.stop();
          return;
        }
        rendered = groups;
        if (fold?.groups !== groups) return;
        const table: HTMLTableElement = this.tableRef().nativeElement;
        if (ɵprefersReducedMotion(table.ownerDocument)) {
          motion.stop();
          return;
        }
        const frame: TableFoldFrame = measureTableFold(this.scroller().nativeElement, table);
        motion.play(fold.frame, frame, fold.changes.entered, fold.changes.exited);
      },
    });
  }

  /**
   * Method cellClasses
   *
   * @description
   * Builds classes for a data cell.
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @param {boolean} first - Whether the column is the first data column.
   * @returns {string} Classes for the cell.
   */
  protected cellClasses(column: ResolvedColumn<T>, first: boolean): string {
    const edge: string = this.edgeClasses(column.key, 'body');
    if (!this.cards())
      return `${CELL_BASE} ${CELL_ALIGN[column.align]}${this.phoneHidden(column) ? ' max-md:hidden' : ''} ${edge}`;
    const card:
      'max-md:min-w-0 max-md:flex-1 max-md:basis-[calc(100%-2.5rem)]' | 'max-md:last:ml-auto' =
      first
        ? 'max-md:min-w-0 max-md:flex-1 max-md:basis-[calc(100%-2.5rem)]'
        : 'max-md:last:ml-auto';
    return `${CELL} ${CELL_ALIGN[column.align]} ${card} ${edge}`;
  }

  /**
   * Method headClasses
   *
   * @description
   * Builds classes for a column header.
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @returns {string} Classes for the header.
   */
  protected headClasses(column: ResolvedColumn<T>): string {
    return `${HEAD} ${HEAD_ALIGN[column.align]}${this.phoneHidden(column) ? ' max-md:hidden' : ''} ${this.edgeClasses(column.key, 'head')}`;
  }

  /**
   * Method phoneHidden
   *
   * @description
   * Whether the `grid` phone layout hides a column below 768 px.
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @returns {boolean} Whether the column is hidden on a phone.
   */
  protected phoneHidden(column: ResolvedColumn<T>): boolean {
    return this.phoneGrid() && !this.phoneKept().has(column.key);
  }

  /**
   * Method colClasses
   *
   * @description
   * Builds classes for the `col` of a data column: in the `grid` phone layout, below 768 px, a
   * hidden column drops out and the first one gives up its width to take the remaining space
   * (`!important` beats the inline width of the desktop layout).
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @param {boolean} first - Whether the column is the first data column.
   * @returns {string} Classes for the column element.
   */
  protected colClasses(column: ResolvedColumn<T>, first: boolean): string {
    if (!this.phoneGrid()) return '';
    if (first) return 'max-md:w-auto!';
    return this.phoneHidden(column) ? 'max-md:hidden' : '';
  }

  /**
   * Method skeletonCellClasses
   *
   * @description
   * Builds classes for a loading cell of a data column.
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @returns {string} Classes for the loading cell.
   */
  protected skeletonCellClasses(column: ResolvedColumn<T>): string {
    const edge: string = this.edgeClasses(column.key, 'body');
    if (this.cards()) return `px-3 align-middle max-md:flex-1 max-md:p-0 ${edge}`;
    return `px-3 align-middle${this.phoneHidden(column) ? ' max-md:hidden' : ''} ${edge}`;
  }

  /**
   * Method fillCellClasses
   *
   * @description
   * Builds classes for the `fillHeight` filler cell of a data column: no padding, the column's
   * right line and, for a pinned column, its sticky fill.
   *
   * @param {ResolvedColumn<T>} column - Column of the filler cell.
   * @returns {string} Classes for the filler cell.
   */
  protected fillCellClasses(column: ResolvedColumn<T>): string {
    return `p-0${this.phoneHidden(column) ? ' max-md:hidden' : ''} ${this.edgeClasses(column.key, 'fill')}`;
  }

  /**
   * Method rowClassesOf
   *
   * @description
   * Builds classes for a data row: the density and phone layout classes, and the requested row entrance animation.
   *
   * @param {RowEntry<T>} entry - Rendered row.
   * @returns {string} Classes for the row.
   */
  protected rowClassesOf(entry: RowEntry<T>): string {
    return this.rowMotion()?.(entry.row) === 'in'
      ? `${this.rowClasses()} animate-row-in`
      : this.rowClasses();
  }

  /**
   * Method footerCellClasses
   *
   * @description
   * Builds classes for the footer cell of a data column, aligned as its cells.
   *
   * @param {ResolvedColumn<T>} column - Column of the footer cell.
   * @returns {string} Classes for the footer cell.
   */
  protected footerCellClasses(column: ResolvedColumn<T>): string {
    const edge: string = this.edgeClasses(column.key, 'foot');
    if (this.cards())
      return `${CELL_BASE} ${CELL_ALIGN[column.align]} max-md:p-0 max-md:empty:hidden ${edge}`;
    return `${CELL_BASE} ${CELL_ALIGN[column.align]}${this.phoneHidden(column) ? ' max-md:hidden' : ''} ${edge}`;
  }

  /**
   * Method headerLabelClasses
   *
   * @description
   * Builds classes for the wrapper of a `cwHeaderCell` template: the icon and label on one line,
   * or kept for assistive technologies only with `headerHidden`.
   *
   * @param {ResolvedColumn<T>} column - Column of the header.
   * @returns {string} Classes for the label wrapper.
   */
  protected headerLabelClasses(column: ResolvedColumn<T>): string {
    return column.headerHidden ? 'sr-only' : 'inline-flex min-w-0 items-center gap-1';
  }

  /**
   * Method headerContext
   *
   * @description
   * Builds the context of a `cwHeaderCell` template.
   *
   * @param {ResolvedColumn<T>} column - Column of the header.
   * @returns {CwHeaderCellContext} The header label, the column key and its sort direction.
   */
  protected headerContext(column: ResolvedColumn<T>): CwHeaderCellContext {
    return {
      $implicit: column.header,
      header: column.header,
      key: column.key,
      sort: this.sortDir(column.key),
    };
  }

  /**
   * Method edgeClasses
   *
   * @description
   * Builds the cell's column rule and sticky fill. Separated grids use native borders. In a
   * collapsed table the sticky cells draw their own row or column rules so they move with the cells:
   * a pinned body cell draws the line above it, never the line under it, which its clipped edge
   * could lose. Without spare height (`fillSpace`), the pinned filler cell draws the line along the
   * last row on the edge above it rather than inside it.
   *
   * @param {string} key - Key of the cell's column (the selection column's key included).
   * @param {'head' | 'body' | 'foot' | 'fill'} part - Row group of the cell (`fill`: the `fillHeight` filler, its pinned cell drawing the line along the last row).
   * @returns {string} Classes to add to the cell, empty for a body or filler cell without either option.
   */
  private edgeClasses(key: string, part: 'head' | 'body' | 'foot' | 'fill'): string {
    const border: string = this.cellBorder();
    const pinned: PinnedLayout = this.pinned();
    const isPinned: boolean = pinned.left.has(key);
    const fill: string = part === 'body' ? PINNED_BODY : 'bg-background';
    if (this.pinnedGrid()) {
      const gridBorder: string = `${border} border-border`;
      return isPinned ? `${this.pinnedPosition()} ${fill} ${gridBorder}` : gridBorder;
    }

    const groupLines: Record<'head' | 'body' | 'foot' | 'fill', string> = this.cards()
      ? { head: HEAD_LINE_DESKTOP, body: '', foot: FOOT_LINE_DESKTOP, fill: '' }
      : { head: HEAD_LINE, body: '', foot: FOOT_LINE, fill: '' };
    const groupLine: string = groupLines[part];
    if (!isPinned) return `${border} ${groupLine}`;
    const right: boolean = key === pinned.last;
    const scroll: boolean = this.phoneLayout() === 'scroll';
    const lines: string = right ? (scroll ? PINNED_RIGHT_LINE : PINNED_RIGHT_LINE_DESKTOP) : '';
    const space: boolean = this.fillSpace();
    const rowLines: Record<'head' | 'body' | 'foot' | 'fill', string> = scroll
      ? {
          head: '',
          body: PINNED_ROW_LINE,
          foot: '',
          fill: space ? PINNED_FILL_LINE : PINNED_FILL_EDGE_LINE,
        }
      : {
          head: '',
          body: PINNED_ROW_LINE_DESKTOP,
          foot: '',
          fill: space ? PINNED_FILL_LINE_DESKTOP : PINNED_FILL_EDGE_LINE_DESKTOP,
        };
    return `${this.pinnedPosition()} ${fill} ${lines} ${rowLines[part]} ${groupLine}`;
  }

  /**
   * Method spanLine
   *
   * @description
   * Line above a full-width add, group header, spacer or end cell in a collapsed grid with pinned
   * columns, where the pinned cell of the row before cannot draw the line under it. Empty without
   * pinned columns and in the separated grid of `cellBorders`, whose native borders already draw it.
   *
   * @param {string} line - Classes of the line where pinned cells stick on every width.
   * @param {string} desktop - Classes of the line from 768 px up, where the other layouts pin.
   * @returns {string} The line's classes, or an empty string.
   */
  private spanLine(line: string, desktop: string): string {
    if (this.pinned().left.size === 0 || this.pinnedGrid()) return '';
    return this.phoneLayout() === 'scroll' ? line : desktop;
  }

  /**
   * Method pinnedLeft
   *
   * @description
   * Left offset of a pinned column's cells, in pixels.
   *
   * @param {string} key - Key of the cell's column (the selection column's key included).
   * @returns {number | null} The offset, or null for a column that scrolls.
   */
  protected pinnedLeft(key: string): number | null {
    return this.pinned().left.get(key) ?? null;
  }

  /**
   * Method scrollMarginOf
   *
   * @description
   * Left scroll margin of a cell that scrolls under the pinned columns, in pixels: focusing it, or
   * scrolling it into view, brings it out from under them.
   *
   * @param {string} key - Key of the cell's column (the selection column's key included).
   * @returns {number | null} The pinned columns' width, or null without pinned columns or for a pinned cell.
   */
  protected scrollMarginOf(key: string): number | null {
    const pinned: PinnedLayout = this.pinned();
    return pinned.width === 0 || pinned.left.has(key) ? null : pinned.width;
  }

  /**
   * Method footerContext
   *
   * @description
   * Builds the context of a `cwFooterCell` template.
   *
   * @param {ResolvedColumn<T>} column - Column of the footer cell.
   * @returns {CwFooterCellContext<T>} Every row of `data` and the column's `footer` result.
   */
  protected footerContext(column: ResolvedColumn<T>): CwFooterCellContext<T> {
    const rows: readonly T[] = this.data();
    return { $implicit: rows, rows, value: this.footerValues().get(column.key) };
  }

  /**
   * Method footerText
   *
   * @description
   * Text of a footer cell without template: the `footer` result as text, empty without one.
   *
   * @param {ResolvedColumn<T>} column - Column of the footer cell.
   * @returns {string} Text written in the footer cell.
   */
  protected footerText(column: ResolvedColumn<T>): string {
    return toText(this.footerValues().get(column.key), this.locale);
  }

  /**
   * Method headerOffset
   *
   * @description
   * Height of the sticky header inside the scroller, in pixels: none when the `cards` layout hides
   * it on a phone.
   *
   * @param {VirtualViewport} viewport - Last scroller measurements.
   * @returns {number} Header height in pixels.
   */
  private headerOffset(viewport: VirtualViewport): number {
    return viewport.mobile && this.cards() ? 0 : HEADER_HEIGHT;
  }

  /**
   * Method sortButtonClasses
   *
   * @description
   * Builds classes for a sort button.
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @returns {string} Classes for the sort button.
   */
  protected sortButtonClasses(column: ResolvedColumn<T>): string {
    const tone: 'text-foreground' | 'text-muted-foreground' =
      this.sortRank(column.key) > 0 ? 'text-foreground' : 'text-muted-foreground';
    return `${SORT_BUTTON} ${SORT_BUTTON_ALIGN[column.align]} ${tone}`;
  }

  /**
   * Method renderedWidth
   *
   * @description
   * Width the column is drawn at: its configured width; a pinned column is fixed-width, drawn at
   * its `width` or else its `minWidth`, the value the pinned offsets use, and on a phone with the
   * `scroll` layout it is held to 176 px (`w-44`, as the mockup `App.dc.html` narrows its pinned
   * columns on a phone) so the scrolled columns stay in view beside it.
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @returns {number | null} Column width in pixels, or null when flexible.
   */
  protected renderedWidth(column: ResolvedColumn<T>): number | null {
    const width: number | null = this.widthOf(column);
    if (!this.pinnedKeys().has(column.key)) return width;
    // A pinned column is fixed-width: the width it is drawn at is the one its successors' offsets
    // add up, so pinned cells neither overlap nor leave a gap.
    const fixed: number = width ?? column.minWidth;
    return this.phoneLayout() === 'scroll' && this.phoneViewport()
      ? Math.min(fixed, PHONE_PINNED_WIDTH)
      : fixed;
  }

  /**
   * Method widthOf
   *
   * @description
   * Finds the configured width of a column.
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @returns {number | null} Column width, or null when flexible.
   */
  protected widthOf(column: ResolvedColumn<T>): number | null {
    const resizing: ResizeState | null = this.resizing();
    if (resizing?.key === column.key) return resizing.width;
    const widths: Readonly<Record<string, number>> = this.columnWidths();
    if (Object.hasOwn(widths, column.key)) return widths[column.key];
    return column.width ?? null;
  }

  /**
   * Method sortRank
   *
   * @description
   * Finds the priority of a sort criterion.
   *
   * @param {string} key - Column or row key.
   * @returns {number} Sort criterion position.
   */
  protected sortRank(key: string): number {
    return this.sort().findIndex((criterion) => criterion.key === key) + 1;
  }

  /**
   * Method sortDir
   *
   * @description
   * Finds the sort direction of a column.
   *
   * @param {string} key - Column or row key.
   * @returns {CwSortDirection | null} Sort direction, or null.
   */
  protected sortDir(key: string): CwSortDirection | null {
    return this.sort().find((criterion) => criterion.key === key)?.dir ?? null;
  }

  /**
   * Method ariaSort
   *
   * @description
   * Returns the ARIA sort state of a column.
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @returns {string | null} ARIA sort state, or null.
   */
  protected ariaSort(column: ResolvedColumn<T>): string | null {
    if (!column.sortable) return null;
    const primary: CwSort | undefined = this.sort().at(0);
    if (primary?.key !== column.key) return this.sortRank(column.key) > 0 ? null : 'none';
    return primary.dir === 'asc' ? 'ascending' : 'descending';
  }

  /**
   * Method isSelected
   *
   * @description
   * Checks whether a row is selected.
   *
   * @param {string} id - Row identifier.
   * @returns {boolean} Whether the row is selected.
   */
  protected isSelected(id: string): boolean {
    return this.selectedSet().has(id);
  }

  /**
   * Method labelOf
   *
   * @description
   * Builds the accessible label of a row.
   *
   * @param {RowEntry<T>} entry - Rendered row entry.
   * @returns {string} Accessible row label.
   */
  protected labelOf(entry: RowEntry<T>): string {
    return this.rowLabel()?.(entry.row) ?? entry.id;
  }

  /**
   * Method display
   *
   * @description
   * Formats a cell value for default rendering.
   *
   * @param {RowEntry<T>} entry - Rendered row entry.
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @returns {string} Formatted cell text.
   */
  protected display(entry: RowEntry<T>, column: ResolvedColumn<T>): string {
    return toText(column.value(entry.row), this.locale);
  }

  /**
   * Method isEditing
   *
   * @description
   * Checks whether a cell is being edited.
   *
   * @param {RowEntry<T>} entry - Rendered row entry.
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @returns {boolean} Whether the cell is being edited.
   */
  protected isEditing(entry: RowEntry<T>, column: ResolvedColumn<T>): boolean {
    const editing: EditState | null = this.editing();
    return editing?.rowId === entry.id && editing.key === column.key;
  }

  /**
   * Method cellContext
   *
   * @description
   * Builds the context for a cell template.
   *
   * @param {RowEntry<T>} entry - Rendered row entry.
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @returns {CwCellContext<T>} Context supplied to the cell template.
   */
  protected cellContext(entry: RowEntry<T>, column: ResolvedColumn<T>): CwCellContext<T> {
    return {
      $implicit: entry.row,
      row: entry.row,
      value: column.value(entry.row),
      open: () => {
        this.rowOpen.emit(entry.row);
      },
    };
  }

  /**
   * Method editorContext
   *
   * @description
   * Builds the context for an inline editor template.
   *
   * @param {RowEntry<T>} entry - Rendered row entry.
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @returns {CwCellEditorContext<T>} Context supplied to the editor template.
   */
  protected editorContext(entry: RowEntry<T>, column: ResolvedColumn<T>): CwCellEditorContext<T> {
    const session: number = this.editing()?.session ?? -1;
    const previous: unknown = column.value(entry.row);
    return {
      $implicit: entry.row,
      row: entry.row,
      value: previous,
      commit: (value: unknown) => {
        if (this.editing()?.session !== session) return;
        this.closeEditor(entry, column);
        this.cellEdit.emit({ row: entry.row, key: column.key, value, previous });
      },
      cancel: () => {
        if (this.editing()?.session !== session) return;
        this.closeEditor(entry, column);
      },
    };
  }

  /**
   * Method groupContext
   *
   * @description
   * Builds the context for a group template.
   *
   * @param {GroupEntry<T>} group - Rendered row group.
   * @returns {CwGroupContext} Context supplied to the group template.
   */
  protected groupContext(group: GroupEntry<T>): CwGroupContext {
    const key: string = group.key ?? '';
    return { $implicit: key, key, label: group.label, count: group.count };
  }

  /**
   * Method toggleSort
   *
   * @description
   * Changes the sort criterion of a column.
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @param {boolean} additive - Whether to retain existing sort criteria.
   */
  protected toggleSort(column: ResolvedColumn<T>, additive: boolean): void {
    if (!column.sortable) return;
    const current: CwSortDirection | null = this.sortDir(column.key);
    // Click: ascending, then descending, then no sort (sheet DataTableComplete, "Sorting").
    const next: CwSortDirection | null =
      current === null ? 'asc' : current === 'asc' ? 'desc' : null;
    let sort: CwSort[];
    if (additive) {
      sort = this.sort().filter((criterion) => criterion.key !== column.key || next !== null);
      if (current === null) sort.push({ key: column.key, dir: 'asc' });
      else if (next) sort = sort.map((c) => (c.key === column.key ? { key: c.key, dir: next } : c));
    } else {
      sort = next === null ? [] : [{ key: column.key, dir: next }];
    }
    this.sort.set(sort);
    const byKey: Map<string, ResolvedColumn<T>> = this.columnByKey();
    this.announce(
      this.copy().sorted(
        sort.map((criterion) => ({
          header: byKey.get(criterion.key)?.header ?? criterion.key,
          dir: criterion.dir,
        })),
      ),
    );
  }

  /**
   * Method onSortClick
   *
   * @description
   * Handles a sort button click.
   *
   * @param {MouseEvent} event - Browser event from the interaction.
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   */
  protected onSortClick(event: MouseEvent, column: ResolvedColumn<T>): void {
    this.toggleSort(column, event.shiftKey);
  }

  /**
   * Method onSortKeydown
   *
   * @description
   * Handles keyboard sorting and column movement.
   *
   * @param {KeyboardEvent} event - Browser event from the interaction.
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   */
  protected onSortKeydown(event: KeyboardEvent, column: ResolvedColumn<T>): void {
    // Shift + Enter adds a criterion: browsers do not all pass Shift to the click of a key press.
    if (event.key === 'Enter' && event.shiftKey) {
      event.preventDefault();
      event.stopPropagation();
      this.toggleSort(column, true);
    }
  }

  /**
   * Method setSelection
   *
   * @description
   * Updates the selection and announces it.
   *
   * @param {CwDataTableSelection} next - New selection.
   */
  private setSelection(next: CwDataTableSelection): void {
    this.selection.set(next);
    this.announce(this.copy().selected(next === 'all' ? this.totalCount() : next.length));
  }

  /**
   * Method currentIds
   *
   * @description
   * Returns selected identifiers for the current selection.
   * @returns {string[]} Identifiers in the current selection.
   */
  private currentIds(): string[] {
    const selection: CwDataTableSelection = this.selection();
    return selection === 'all' ? [...this.pageIds()] : [...selection];
  }

  /**
   * Method toggleRow
   *
   * @description
   * Updates selection of one row.
   *
   * @param {string} id - Row identifier.
   * @param {boolean} checked - Whether the row or page should be selected.
   */
  protected toggleRow(id: string, checked: boolean): void {
    const ids: string[] = this.currentIds().filter((existing) => existing !== id);
    if (checked) ids.push(id);
    this.anchor.set(id);
    this.setSelection(ids);
  }

  /**
   * Method selectRange
   *
   * @description
   * Selects rows between the anchor and a target.
   *
   * @param {string} toId - Identifier of the range endpoint.
   */
  private selectRange(toId: string): void {
    const order: string[] = this.renderedRows().map((entry) => entry.id);
    const from: number = order.indexOf(this.anchor() ?? toId);
    const to: number = order.indexOf(toId);
    if (to < 0) return;
    const [start, end]: [number, number] =
      from < 0 ? [to, to] : [Math.min(from, to), Math.max(from, to)];
    const ids: Set<string> = new Set<string>(this.currentIds());
    for (const id of order.slice(start, end + 1)) ids.add(id);
    if (this.anchor() === null) this.anchor.set(toId);
    this.setSelection([...ids]);
  }

  /**
   * Method toggleAll
   *
   * @description
   * Updates selection of all rows on the page.
   *
   * @param {boolean} checked - Whether the row or page should be selected.
   */
  protected toggleAll(checked: boolean): void {
    if (!checked) {
      this.setSelection([]);
      return;
    }
    const ids: Set<string> = new Set<string>(this.currentIds());
    for (const id of this.pageIds()) ids.add(id);
    this.setSelection([...ids]);
  }

  /**
   * Method selectAllMatching
   *
   * @description
   * Selects every matching row.
   */
  protected selectAllMatching(): void {
    this.setSelection('all');
  }

  /**
   * Method clearSelection
   *
   * @description
   * Empties the selection and moves the focus back into the grid.
   */
  public clearSelection(): void {
    this.setSelection([]);
    this.anchor.set(null);
    this.focusCell(this.active() ?? this.firstBodyCell());
  }

  /**
   * Method runBulkAction
   *
   * @description
   * Emits `bulkAction` for the current selection.
   *
   * @param {CwBulkAction} action - Bulk action to run.
   * @param {HTMLElement} trigger - Button that triggered the action, if present.
   */
  public runBulkAction(action: CwBulkAction, trigger?: HTMLElement): void {
    this.bulkAction.emit({ action: action.id, ids: this.selection(), trigger });
  }

  /**
   * Method onRowClick
   *
   * @description
   * Handles row selection or opening on click.
   *
   * @param {MouseEvent} event - Browser event from the interaction.
   * @param {RowEntry<T>} entry - Rendered row entry.
   */
  protected onRowClick(event: MouseEvent, entry: RowEntry<T>): void {
    const target: Element = event.target as Element;
    const cell: HTMLElement | null = target.closest<HTMLElement>('[data-cw-cell]');
    const interactive: Element | null = target.closest(INTERACTIVE);
    // A click on a control of the row (checkbox, link, “…”) belongs to that control.
    if (interactive && interactive !== cell && cell?.contains(interactive)) return;
    if (event.shiftKey && this.selectable()) {
      this.selectRange(entry.id);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && this.selectable()) {
      this.toggleRow(entry.id, !this.isSelected(entry.id));
      return;
    }
    if (this.editOn() === 'click' && cell) {
      const column: ResolvedColumn<T> | undefined = this.visibleColumns().find(
        (candidate) => candidate.key === cell.dataset['cwCol'],
      );
      if (column && (this.isEditing(entry, column) || this.startEdit(entry, column))) return;
    }
    if (cell?.dataset['cwCol'] === this.visibleColumns()[0]?.key) {
      this.rowOpen.emit(entry.row);
    }
  }

  /**
   * Method toggleGroup
   *
   * @description
   * Folds or unfolds a row group.
   *
   * @param {GroupEntry<T>} group - Rendered row group.
   * @param {boolean} collapse - Requested collapsed state, if specified.
   */
  protected toggleGroup(group: GroupEntry<T>, collapse?: boolean): void {
    if (group.key === null) return;
    const folded: boolean = collapse ?? !group.collapsed;
    if (folded === group.collapsed) return;
    const others: string[] = this.collapsed().filter((key) => key !== group.key);
    this.collapsed.set(folded ? [...others, group.key] : others);
    this.announce(this.copy().groupToggled(group.label, folded));
  }

  /**
   * Method setPage
   *
   * @description
   * Goes to a page (clamped) and scrolls the grid back to its top.
   *
   * @param {number} page - One-based page to display.
   */
  public setPage(page: number): void {
    const next: number = Math.min(Math.max(1, page), this.pageCount());
    if (next === this.page()) return;
    this.page.set(next);
    this.scroller().nativeElement.scrollTop = 0;
    if (this.virtual()) this.viewport.update((viewport) => ({ ...viewport, top: 0 }));
  }

  /**
   * Method setPageSize
   *
   * @description
   * Changes the page size and goes back to page 1.
   *
   * @param {number} size - Number of rows per page.
   */
  public setPageSize(size: number): void {
    if (size === this.pageSize()) return;
    this.pageSize.set(size);
    if (this.page() !== null) this.page.set(1);
    this.scroller().nativeElement.scrollTop = 0;
    if (this.virtual()) this.viewport.update((viewport) => ({ ...viewport, top: 0 }));
  }

  /**
   * Method startEdit
   *
   * @description
   * Opens an editor for an editable cell.
   *
   * @param {RowEntry<T>} entry - Rendered row entry.
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @returns {boolean} Whether an editor was opened.
   */
  private startEdit(entry: RowEntry<T>, column: ResolvedColumn<T>): boolean {
    if (!column.editable || this.loading()) return false;
    this.session += 1;
    this.editing.set({ rowId: entry.id, key: column.key, session: this.session });
    this.revealAndFocus({ row: entry.key, col: column.key }, true);
    return true;
  }

  /**
   * Method closeEditor
   *
   * @description
   * Closes a cell editor and returns focus.
   *
   * @param {RowEntry<T>} entry - Rendered row entry.
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   */
  private closeEditor(entry: RowEntry<T>, column: ResolvedColumn<T>): void {
    const session: number = this.session;
    this.editing.set(null);
    const cell: { row: string; col: string } = { row: entry.key, col: column.key };
    afterNextRender(
      () => {
        // A blur commit during Tab must leave focus in the editor opened by that key event.
        if (this.session !== session) return;
        // A click outside the table keeps its focus target.
        const focused: Element | null = this.host.ownerDocument.activeElement;
        if (!focused || focused === this.host.ownerDocument.body || this.host.contains(focused)) {
          this.focusCell(cell);
        }
      },
      { injector: this.injector },
    );
  }

  /**
   * Method editNext
   *
   * @description
   * Moves editing to an adjacent editable cell.
   *
   * @param {RowEntry<T>} entry - Rendered row entry.
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @param {boolean} backwards - Whether to move to the previous editor.
   */
  private editNext(entry: RowEntry<T>, column: ResolvedColumn<T>, backwards: boolean): void {
    const rows: RowEntry<T>[] = this.renderedRows();
    const columns: ResolvedColumn<T>[] = this.navigationColumns();
    const cells: { entry: RowEntry<T>; column: ResolvedColumn<T> }[] = [];
    for (const row of rows)
      for (const c of columns) if (c.editable) cells.push({ entry: row, column: c });
    const index: number = cells.findIndex(
      (cell) => cell.entry.id === entry.id && cell.column.key === column.key,
    );
    const next: { entry: RowEntry<T>; column: ResolvedColumn<T> } | undefined =
      index < 0 ? undefined : cells.at(index + (backwards ? -1 : 1));
    if (next) this.startEdit(next.entry, next.column);
  }

  /**
   * Method onCellDblclick
   *
   * @description
   * Starts editing a cell on double click.
   *
   * @param {RowEntry<T>} entry - Rendered row entry.
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   */
  protected onCellDblclick(entry: RowEntry<T>, column: ResolvedColumn<T>): void {
    if (!this.isEditing(entry, column)) this.startEdit(entry, column);
  }

  /**
   * Method clampWidth
   *
   * @description
   * Constrains a column width to its limits.
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @param {number} width - Column width in pixels.
   * @returns {number} Width constrained to column limits.
   */
  private clampWidth(column: ResolvedColumn<T>, width: number): number {
    return Math.round(Math.min(column.maxWidth, Math.max(column.minWidth, width)));
  }

  /**
   * Method setWidth
   *
   * @description
   * Updates and reports a column width.
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @param {number} width - Column width in pixels.
   */
  private setWidth(column: ResolvedColumn<T>, width: number): void {
    const clamped: number = this.clampWidth(column, width);
    this.columnWidths.update((widths) => ({ ...widths, [column.key]: clamped }));
    this.columnResize.emit({ key: column.key, width: clamped });
    this.announce(this.copy().columnResized(column.header, clamped));
  }

  /**
   * Method currentWidth
   *
   * @description
   * Reads the configured or rendered column width.
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @param {HTMLElement} handle - Resize handle element.
   * @returns {number} Current column width in pixels.
   */
  protected currentWidth(column: ResolvedColumn<T>, handle: HTMLElement): number {
    return (
      this.widthOf(column) ?? Math.round(handle.parentElement?.getBoundingClientRect().width ?? 0)
    );
  }

  /**
   * Method onResizeStart
   *
   * @description
   * Starts a pointer column resize.
   *
   * @param {PointerEvent} event - Browser event from the interaction.
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   */
  protected onResizeStart(event: PointerEvent, column: ResolvedColumn<T>): void {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const handle: HTMLElement = event.currentTarget as HTMLElement;
    const th: HTMLElement | null = handle.parentElement;
    if (!th) return;
    const width: number = this.currentWidth(column, handle);
    // jsdom and old engines lack pointer capture; the drag still works while the pointer stays on the handle.
    if ('setPointerCapture' in handle) handle.setPointerCapture(event.pointerId);
    this.resizing.set({
      key: column.key,
      width,
      startX: event.clientX,
      startWidth: width,
      guide: th.offsetLeft + width,
    });
  }

  /**
   * Method onResizeMove
   *
   * @description
   * Updates the resize guide during a drag.
   *
   * @param {PointerEvent} event - Browser event from the interaction.
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   */
  protected onResizeMove(event: PointerEvent, column: ResolvedColumn<T>): void {
    const resizing: ResizeState | null = this.resizing();
    if (resizing?.key !== column.key) return;
    const th: HTMLElement | null = (event.currentTarget as HTMLElement).parentElement;
    if (!th) return;
    const width: number = this.clampWidth(
      column,
      resizing.startWidth + event.clientX - resizing.startX,
    );
    this.resizing.set({ ...resizing, width, guide: th.offsetLeft + width });
  }

  /**
   * Method onResizeEnd
   *
   * @description
   * Commits the column width after dragging.
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   */
  protected onResizeEnd(column: ResolvedColumn<T>): void {
    const resizing: ResizeState | null = this.resizing();
    if (resizing?.key !== column.key) return;
    this.resizing.set(null);
    if (resizing.width !== resizing.startWidth) this.setWidth(column, resizing.width);
  }

  /**
   * Method onResizeKeydown
   *
   * @description
   * Resizes or fits a column using the keyboard.
   *
   * @param {KeyboardEvent} event - Browser event from the interaction.
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   */
  protected onResizeKeydown(event: KeyboardEvent, column: ResolvedColumn<T>): void {
    const handle: HTMLElement = event.currentTarget as HTMLElement;
    const width: number = this.currentWidth(column, handle);
    const step: 8 | 32 = event.shiftKey ? RESIZE_STEP_LARGE : RESIZE_STEP;
    let next: number;
    switch (event.key) {
      case 'ArrowLeft':
        next = width - step;
        break;
      case 'ArrowRight':
        next = width + step;
        break;
      case 'Home':
        next = column.minWidth;
        break;
      case 'End':
        next = column.maxWidth;
        break;
      case 'Enter':
        next = this.contentWidth(column);
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.setWidth(column, next);
  }

  /**
   * Method fitColumn
   *
   * @description
   * Width of the widest loaded cell and of the header (double click or Enter on the handle).
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   */
  protected fitColumn(column: ResolvedColumn<T>): void {
    this.setWidth(column, this.contentWidth(column));
  }

  /**
   * Method contentWidth
   *
   * @description
   * Measures the width needed for a column.
   *
   * @param {ResolvedColumn<T>} column - Column involved in the operation.
   * @returns {number} Measured content width in pixels.
   */
  private contentWidth(column: ResolvedColumn<T>): number {
    let widest: number = column.minWidth;
    for (const cell of Array.from(
      this.tableRef().nativeElement.querySelectorAll<HTMLElement>('[data-cw-cell]'),
    )) {
      if (cell.dataset['cwCol'] === column.key) widest = Math.max(widest, cell.scrollWidth);
    }
    return widest;
  }

  /**
   * Method stopDrag
   *
   * @description
   * Prevents column dragging from an interactive control.
   *
   * @param {Event} event - Browser event from the interaction.
   */
  protected stopDrag(event: Event): void {
    // The handle sits on the draggable header: a press on it resizes, it never moves the column.
    event.stopPropagation();
  }
  // #endregion

  // #region Properties
  /**
   * Property firstFixed
   *
   * @description
   * Drop predicate of the header list: nothing goes before the first column.
   *
   * @type {(index: number) => boolean}
   * @readonly
   */
  protected readonly firstFixed: (index: number) => boolean = (index: number): boolean => index > 0;
  // #endregion

  // #region Methods
  /**
   * Method onColumnDrop
   *
   * @description
   * Moves a column after a drag.
   *
   * @param {CdkDragDrop<unknown>} event - Browser event from the interaction.
   */
  protected onColumnDrop(event: CdkDragDrop<unknown>): void {
    if (event.previousIndex === event.currentIndex) return;
    const key: string = this.visibleColumns()[event.previousIndex]?.key;
    if (key) this.moveColumn(key, event.currentIndex);
  }

  /**
   * Method moveColumn
   *
   * @description
   * Updates the order of a column.
   *
   * @param {string} key - Column or row key.
   * @param {number} to - Destination column index.
   */
  private moveColumn(key: string, to: number): void {
    const visible: string[] = this.visibleColumns().map((column) => column.key);
    const from: number = visible.indexOf(key);
    const target: number = Math.min(Math.max(1, to), visible.length - 1);
    if (from <= 0 || from === target) return;
    moveItemInArray(visible, from, target);
    const shown: Set<string> = new Set<string>(visible);
    let next: number = 0;
    this.columnOrder.set(
      this.allOrderedKeys().map((existing) => (shown.has(existing) ? visible[next++] : existing)),
    );
  }

  /**
   * Method onFocusin
   *
   * @description
   * Records the grid cell receiving focus.
   *
   * @param {FocusEvent} event - Browser event from the interaction.
   */
  protected onFocusin(event: FocusEvent): void {
    const cell: HTMLElement | null = (event.target as Element).closest<HTMLElement>(
      '[data-cw-cell]',
    );
    const row: string | undefined = cell?.closest<HTMLElement>('[data-cw-row]')?.dataset['cwRow'];
    const col: string | undefined = cell?.dataset['cwCol'];
    if (!cell || row === undefined || col === undefined) return;
    this.focusedRow.set(row);
    const active: ActiveCell | null = this.active();
    if (active?.row === row && (row.startsWith('g:') || row === 'banner')) return;
    if (active?.row !== row || active.col !== col) this.active.set({ row, col });
  }

  /**
   * Method onFocusout
   *
   * @description
   * Releases the pinned row when focus leaves the grid.
   *
   * @param {FocusEvent} event - Focus transition from the grid.
   */
  protected onFocusout(event: FocusEvent): void {
    if (
      !(event.relatedTarget instanceof Node) ||
      !this.tableRef().nativeElement.contains(event.relatedTarget)
    )
      this.focusedRow.set(null);
  }

  /**
   * Method onKeydown
   *
   * @description
   * Handles keyboard navigation and shortcuts in the grid.
   *
   * @param {KeyboardEvent} event - Browser event from the interaction.
   */
  protected onKeydown(event: KeyboardEvent): void {
    const target: HTMLElement = event.target as HTMLElement;
    const cell: HTMLElement | null = target.closest<HTMLElement>('[data-cw-cell]');
    if (!cell) return;
    const rowEl: HTMLElement | null = cell.closest<HTMLElement>('[data-cw-row]');
    const rowKey: string = rowEl?.dataset['cwRow'] ?? '';
    const colKey: string = cell.dataset['cwCol'] ?? '';
    // Overlays open as native popovers next to their trigger, so the keys of one opened from a
    // cell (a select in an editor, a popover) bubble through here: they belong to the overlay.
    const pane: Element | null = target.closest('.cdk-overlay-pane');
    if (pane && cell.contains(pane)) return;

    if (cell.hasAttribute('data-editing')) {
      this.onEditorKeydown(event, rowKey, colKey);
      return;
    }
    if (target !== cell && target.closest(OWNS_KEYS)) return;

    const onCell: boolean = target === cell;
    const entry: RowEntry<T> | undefined = this.rowByKey().get(rowKey);
    const column: ResolvedColumn<T> | undefined = this.columnByKey().get(colKey);
    const group: GroupEntry<T> | undefined = rowKey.startsWith('g:')
      ? this.groupEntries().find((g) => g.rowKey === rowKey)
      : undefined;
    const adder: GroupEntry<T> | undefined = rowKey.startsWith('a:')
      ? this.groupEntries().find((g) => g.addKey === rowKey)
      : undefined;
    const ctrl: boolean = event.ctrlKey || event.metaKey;

    if (
      entry &&
      (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) &&
      this.rowContextMenu() &&
      !event.defaultPrevented &&
      !isEditableTarget(target)
    ) {
      event.preventDefault();
      // ContextMenu sheet, "Keyboard": the menu opens on the focused element's top-left corner.
      const { left, top }: DOMRect = target.getBoundingClientRect();
      this.swallowUntil = performance.now() + SWALLOW_AFTER_OPEN;
      this.openRowMenu({ x: left, y: top }, target, 'first', entry);
      return;
    }

    if (
      rowKey === HEADER &&
      ctrl &&
      event.shiftKey &&
      column &&
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
    ) {
      event.preventDefault();
      const visible: string[] = this.visibleColumns().map((c) => c.key);
      const position: number = visible.indexOf(colKey) + (event.key === 'ArrowLeft' ? -1 : 1);
      if (position < 1 || position >= visible.length || visible.indexOf(colKey) === 0) return;
      this.moveColumn(colKey, position);
      this.announce(this.copy().columnMoved(column.header, position + 1));
      afterNextRender(
        () => {
          this.focusCell({ row: HEADER, col: colKey });
        },
        {
          injector: this.injector,
        },
      );
      return;
    }

    if (group && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      this.toggleGroup(group, event.key === 'ArrowLeft');
      return;
    }

    if (this.navigate(event, rowKey, colKey)) {
      event.preventDefault();
      return;
    }

    switch (event.key) {
      case ' ':
        if (!onCell) return;
        event.preventDefault();
        if (adder) this.rowAdd.emit(adder.key);
        else if (group) this.toggleGroup(group);
        else if (rowKey === HEADER && colKey === SELECT)
          this.toggleAll(this.headerState() !== 'checked');
        else if (rowKey === HEADER && column) this.toggleSort(column, event.shiftKey);
        else if (entry && this.selectable()) {
          if (event.shiftKey) this.selectRange(entry.id);
          else this.toggleRow(entry.id, !this.isSelected(entry.id));
        }
        return;
      case 'Enter':
        if (!onCell) return;
        event.preventDefault();
        if (adder) this.rowAdd.emit(adder.key);
        else if (group) this.toggleGroup(group);
        else if (rowKey === HEADER && column) this.toggleSort(column, event.shiftKey);
        else if (entry && column) {
          // The first cell opens the row, unless cells edit on a single click: then Enter edits
          // an editable first cell too, as the pointer does, and only a read-only one opens.
          const first: boolean = this.visibleColumns()[0]?.key === column.key;
          const opens: boolean = first && this.editOn() !== 'click';
          if (opens || !this.startEdit(entry, column)) this.rowOpen.emit(entry.row);
        }
        return;
      case 'F2':
        if (entry && column) {
          event.preventDefault();
          this.startEdit(entry, column);
        }
        return;
      case 'Escape':
        if (this.selectedCount() > 0) {
          event.preventDefault();
          this.setSelection([]);
          this.anchor.set(null);
        }
        return;
      case 'a':
      case 'A':
        if (ctrl && this.selectable() && !event.altKey) {
          event.preventDefault();
          this.toggleAll(true);
          return;
        }
        break;
    }

    if (!ctrl && !event.altKey && this.selectedCount() > 0) {
      const action: CwBulkAction | undefined = this.bulkActions().find(
        (candidate) => candidate.shortcut?.toLowerCase() === event.key.toLowerCase(),
      );
      if (action) {
        event.preventDefault();
        const trigger: HTMLElement | null = this.host.querySelector<HTMLElement>(
          `[data-cw-bulk-action="${action.id.replace(/"/g, '')}"]`,
        );
        this.runBulkAction(action, trigger ?? undefined);
      }
    }
  }

  /**
   * Method onEditorKeydown
   *
   * @description
   * Handles keyboard actions while editing a cell.
   *
   * @param {KeyboardEvent} event - Browser event from the interaction.
   * @param {string} rowKey - Grid row key.
   * @param {string} colKey - Grid column key.
   */
  private onEditorKeydown(event: KeyboardEvent, rowKey: string, colKey: string): void {
    const entry: RowEntry<T> | undefined = this.rowByKey().get(rowKey);
    const column: ResolvedColumn<T> | undefined = this.columnByKey().get(colKey);
    if (!entry || !column) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.closeEditor(entry, column);
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const session: number | undefined = this.editing()?.session;
      // The editor validates on blur (its contract): blur first, then open the next cell.
      (this.host.ownerDocument.activeElement as HTMLElement | null)?.blur();
      if (this.editing()?.session === session) this.editing.set(null);
      this.editNext(entry, column, event.shiftKey);
    }
  }

  /**
   * Method navigate
   *
   * @description
   * Arrow, Home, End and Page keys between the cells. Returns whether the key moved the focus.
   *
   * @param {KeyboardEvent} event - Browser event from the interaction.
   * @param {string} rowKey - Grid row key.
   * @param {string} colKey - Grid column key.
   * @returns {boolean} Whether the keyboard event was handled.
   */
  private navigate(event: KeyboardEvent, rowKey: string, colKey: string): boolean {
    if (this.virtual() && !this.loading() && !this.error() && !this.isEmpty())
      return this.navigateVirtual(event, rowKey, colKey);
    const rows: HTMLElement[] = this.navRows();
    const rowIndex: number = rows.findIndex((row) => row.dataset['cwRow'] === rowKey);
    if (rowIndex < 0) return false;
    const ctrl: boolean = event.ctrlKey || event.metaKey;
    const cellsOf: (row: HTMLElement) => HTMLElement[] = (row: HTMLElement): HTMLElement[] =>
      Array.from(row.children).filter(
        (child): child is HTMLElement =>
          child.hasAttribute('data-cw-cell') && this.navigableCell(child as HTMLElement),
      );
    const cells: HTMLElement[] = cellsOf(rows[rowIndex]);
    const colIndex: number = Math.max(
      0,
      cells.findIndex((cell) => cell.dataset['cwCol'] === colKey),
    );
    const rtl: boolean =
      this.host.ownerDocument.dir === 'rtl' || getComputedStyle(this.host).direction === 'rtl';
    let nextRow: number = rowIndex;
    let nextCol: number | 'first' | 'last' | null = null;
    switch (event.key) {
      case 'ArrowDown':
        nextRow = rowIndex + 1;
        break;
      case 'ArrowUp':
        nextRow = rowIndex - 1;
        break;
      case 'ArrowRight':
        if (event.shiftKey) return false;
        nextCol = colIndex + (rtl ? -1 : 1);
        break;
      case 'ArrowLeft':
        if (event.shiftKey) return false;
        nextCol = colIndex + (rtl ? 1 : -1);
        break;
      case 'Home':
        if (ctrl) nextRow = 0;
        nextCol = 'first';
        break;
      case 'End':
        if (ctrl) nextRow = rows.length - 1;
        nextCol = 'last';
        break;
      case 'PageDown':
        nextRow = rowIndex + PAGE_STEP;
        break;
      case 'PageUp':
        nextRow = rowIndex - PAGE_STEP;
        break;
      default:
        return false;
    }
    if (event.altKey || (ctrl && event.key.startsWith('Arrow'))) return false;
    nextRow = Math.min(rows.length - 1, Math.max(0, nextRow));
    const targetCells: HTMLElement[] = cellsOf(rows[nextRow]);
    if (targetCells.length === 0) return true;
    let target: HTMLElement | undefined;
    if (nextCol === 'first') target = targetCells[0];
    else if (nextCol === 'last') target = targetCells[targetCells.length - 1];
    else if (nextCol !== null)
      target = targetCells[Math.min(targetCells.length - 1, Math.max(0, nextCol))];
    else {
      // Same column when the row has it (a group row has a single cell); the column is remembered.
      target =
        targetCells.find((cell) => cell.dataset['cwCol'] === colKey) ??
        targetCells[Math.min(colIndex, targetCells.length - 1)];
    }
    const nextKey: string = rows[nextRow].dataset['cwRow'] ?? '';
    const keepCol: string =
      targetCells.length === 1 && cells.length > 1 ? colKey : (target.dataset['cwCol'] ?? colKey);

    // Shift + ↑ ↓ extends the selection to the next row.
    if (
      event.shiftKey &&
      (event.key === 'ArrowDown' || event.key === 'ArrowUp') &&
      this.selectable()
    ) {
      const from: RowEntry<T> | undefined = this.rowByKey().get(rowKey);
      const to: RowEntry<T> | undefined = this.rowByKey().get(nextKey);
      if (from && to) {
        const ids: Set<string> = new Set<string>(this.currentIds());
        ids.add(from.id);
        ids.add(to.id);
        this.anchor.set(this.anchor() ?? from.id);
        this.setSelection([...ids]);
      }
    }
    this.active.set({ row: nextKey, col: keepCol });
    target.focus();
    if ('scrollIntoView' in target) target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    return true;
  }

  /**
   * Method navigateVirtual
   *
   * @description
   * Resolves keyboard movement against the complete expanded line model.
   *
   * @param {KeyboardEvent} event - Keyboard interaction.
   * @param {string} rowKey - Current row key.
   * @param {string} colKey - Current column key.
   * @returns {boolean} Whether the key was handled.
   */
  private navigateVirtual(event: KeyboardEvent, rowKey: string, colKey: string): boolean {
    const model: VirtualModel<T> = this.virtualModel();
    const banner: boolean = this.bannerState() !== null;
    const offset: number = banner ? 2 : 1;
    // The footer row follows the last line of the model.
    const footerIndex: number = this.footerShown() ? model.lines.length + offset : -1;
    const last: number = Math.max(footerIndex, model.lines.length + offset - 1);
    const isLine: (position: number) => boolean = (position: number): boolean =>
      position >= offset && position !== footerIndex;
    const index: number =
      rowKey === HEADER
        ? 0
        : rowKey === 'banner' && banner
          ? 1
          : rowKey === FOOTER && footerIndex >= 0
            ? footerIndex
            : (this.lineIndices().get(rowKey) ?? -offset - 1) + offset;
    if (index < 0) return false;
    const ctrl: boolean = event.ctrlKey || event.metaKey;
    if (event.altKey || (ctrl && event.key.startsWith('Arrow'))) return false;
    const columns: string[] = [
      ...(this.selectable() ? [SELECT] : []),
      ...this.navigationColumns().map((column) => column.key),
    ];
    const currentGroup: boolean = isLine(index) && model.lines[index - offset].entry === null;
    const currentSingle: boolean = currentGroup || (banner && index === 1);
    const currentColumns: string[] = currentSingle ? ['group'] : columns;
    const rememberedCol: string =
      currentSingle && this.active()?.row === rowKey ? (this.active()?.col ?? colKey) : colKey;
    const columnIndex: number = Math.max(0, currentColumns.indexOf(colKey));
    const rtl: boolean =
      this.host.ownerDocument.dir === 'rtl' || getComputedStyle(this.host).direction === 'rtl';
    let next: number = index;
    let column: number | 'first' | 'last' | null = null;
    switch (event.key) {
      case 'ArrowDown':
        next += 1;
        break;
      case 'ArrowUp':
        next -= 1;
        break;
      case 'PageDown':
        next += PAGE_STEP;
        break;
      case 'PageUp':
        next -= PAGE_STEP;
        break;
      case 'Home':
        if (ctrl) next = 0;
        column = 'first';
        break;
      case 'End':
        if (ctrl) next = last;
        column = 'last';
        break;
      case 'ArrowRight':
        if (event.shiftKey) return false;
        column = columnIndex + (rtl ? -1 : 1);
        break;
      case 'ArrowLeft':
        if (event.shiftKey) return false;
        column = columnIndex + (rtl ? 1 : -1);
        break;
      default:
        return false;
    }
    next = Math.max(0, Math.min(last, next));
    const nextKey: string =
      next === 0
        ? HEADER
        : banner && next === 1
          ? 'banner'
          : next === footerIndex
            ? FOOTER
            : model.lines[next - offset].key;
    const targetGroup: boolean =
      (banner && next === 1) || (isLine(next) && model.lines[next - offset].entry === null);
    const targetColumns: string[] = targetGroup ? ['group'] : columns;
    if (targetColumns.length === 0) return true;
    let targetCol: string = rememberedCol;
    if (column === 'first') targetCol = targetColumns[0];
    else if (column === 'last') targetCol = targetColumns[targetColumns.length - 1];
    else if (column !== null)
      targetCol = targetColumns[Math.max(0, Math.min(targetColumns.length - 1, column))];
    else if (!targetGroup && !targetColumns.includes(targetCol))
      targetCol = targetColumns[Math.min(columnIndex, targetColumns.length - 1)];
    if (
      event.shiftKey &&
      (event.key === 'ArrowDown' || event.key === 'ArrowUp') &&
      this.selectable()
    ) {
      const from: RowEntry<T> | undefined = this.rowByKey().get(rowKey);
      const to: RowEntry<T> | undefined = this.rowByKey().get(nextKey);
      if (from && to) {
        const ids: Set<string> = new Set<string>(this.currentIds());
        ids.add(from.id);
        ids.add(to.id);
        this.anchor.set(this.anchor() ?? from.id);
        this.setSelection([...ids]);
      }
    }
    const cell: ActiveCell = { row: nextKey, col: targetCol };
    this.revealAndFocus(cell, false);
    return true;
  }

  /**
   * Method navRows
   *
   * @description
   * Returns grid rows available for navigation.
   * @returns {HTMLElement[]} Navigable grid row elements.
   */
  private navRows(): HTMLElement[] {
    return Array.from(
      this.tableRef().nativeElement.querySelectorAll<HTMLElement>('tr[data-cw-row]'),
    );
  }

  /**
   * Method nearestCell
   *
   * @description
   * Finds the closest visible data column to a hidden active column, preferring the preceding one on ties.
   *
   * @param {HTMLElement} row - Row containing the hidden cell.
   * @param {string} key - Hidden column key.
   * @returns {HTMLElement | null} Nearest visible data cell.
   */
  private nearestCell(row: HTMLElement, key: string): HTMLElement | null {
    const columns: ResolvedColumn<T>[] = this.visibleColumns();
    const index: number = columns.findIndex((column) => column.key === key);
    const candidates: ResolvedColumn<T>[] = this.navigationColumns();
    const nearest: ResolvedColumn<T> | undefined = candidates.reduce<ResolvedColumn<T> | undefined>(
      (best, column) =>
        !best || Math.abs(columns.indexOf(column) - index) < Math.abs(columns.indexOf(best) - index)
          ? column
          : best,
      undefined,
    );
    return (
      (Array.from(row.children).find(
        (cell) => (cell as HTMLElement).dataset['cwCol'] === nearest?.key,
      ) as HTMLElement | undefined) ?? null
    );
  }

  /**
   * Method navigableCell
   *
   * @description
   * Excludes phone-hidden data columns from the rendered navigation model.
   *
   * @param {HTMLElement} cell - Rendered grid cell.
   * @returns {boolean} Whether the cell is available for navigation.
   */
  private navigableCell(cell: HTMLElement): boolean {
    return !(this.phoneViewport() && this.phoneGrid() && cell.classList.contains('max-md:hidden'));
  }

  /**
   * Method cellElement
   *
   * @description
   * Finds the DOM element for an active cell.
   *
   * @param {ActiveCell | null} active - Current active cell, if any.
   * @returns {HTMLElement | null} Matching cell element, or null.
   */
  private cellElement(active: ActiveCell | null): HTMLElement | null {
    if (!active) return null;
    const row: HTMLElement | undefined = this.navRows().find(
      (candidate) => candidate.dataset['cwRow'] === active.row,
    );
    if (!row) return null;
    const cells: HTMLElement[] = Array.from(row.children).filter(
      (child): child is HTMLElement =>
        child.hasAttribute('data-cw-cell') && this.navigableCell(child as HTMLElement),
    );
    return (
      cells.find((cell) => cell.dataset['cwCol'] === active.col) ??
      (cells.length === 1 ? cells[0] : null)
    );
  }

  /**
   * Method firstBodyCell
   *
   * @description
   * Finds the first navigable body cell.
   * @returns {ActiveCell | null} First body cell, or null.
   */
  private firstBodyCell(): ActiveCell | null {
    if (this.virtual() && !this.loading() && !this.error() && !this.isEmpty()) {
      if (this.bannerState()) return { row: 'banner', col: 'banner' };
      const line: VirtualLine<T> | undefined = this.virtualModel().lines.at(0);
      return line ? { row: line.key, col: line.entry ? this.firstHeaderKey() : 'group' } : null;
    }
    return this.firstRenderedBodyCell();
  }

  /**
   * Method firstRenderedBodyCell
   *
   * @description
   * Finds the first body cell present in the DOM, in document order.
   *
   * @returns {ActiveCell | null} First rendered body cell, or null.
   */
  private firstRenderedBodyCell(): ActiveCell | null {
    const first: HTMLElement | undefined = this.navRows().find(
      (row) => row.dataset['cwRow'] !== HEADER,
    );
    const cell: Element | null | undefined = first
      ? Array.from(first.children).find((child) => child.hasAttribute('data-cw-cell'))
      : null;
    const row: string | undefined = first?.dataset['cwRow'];
    const col: string | undefined = (cell as HTMLElement | null)?.dataset['cwCol'];
    return row !== undefined && col !== undefined ? { row, col } : null;
  }

  /**
   * Method defaultCell
   *
   * @description
   * Finds the default grid focus target: the first body cell, else (in `virtual` mode, once that
   * line has left the window) the first rendered body cell, else the header. The rendered fallback
   * keeps a reachable tab stop below 48rem, where the header row is hidden.
   *
   * @returns {HTMLElement | null} Default focus target, or null.
   */
  private defaultCell(): HTMLElement | null {
    return (
      this.cellElement(this.firstBodyCell()) ??
      (this.virtual() ? this.cellElement(this.firstRenderedBodyCell()) : null) ??
      this.cellElement({ row: HEADER, col: this.firstHeaderKey() })
    );
  }

  /**
   * Method firstHeaderKey
   *
   * @description
   * Finds the first navigable header key.
   * @returns {string} First navigable header key.
   */
  private firstHeaderKey(): string {
    return this.selectable() ? SELECT : (this.visibleColumns()[0]?.key ?? '');
  }

  /**
   * Method focusCell
   *
   * @description
   * Moves focus to a grid cell.
   *
   * @param {ActiveCell | null} cell - Grid cell to focus, if any.
   */
  private focusCell(cell: ActiveCell | null): void {
    if (!cell) return;
    if (this.virtual()) {
      this.revealAndFocus(cell, false);
    } else {
      this.active.set(cell);
      this.cellElement(cell)?.focus();
    }
  }

  /**
   * Method revealAndFocus
   *
   * @description
   * Reveals a virtual line and focuses its cell or editor after rendering.
   *
   * @param {ActiveCell} cell - Grid cell to reveal.
   * @param {boolean} editor - Whether to focus the editor inside the cell.
   */
  private revealAndFocus(cell: ActiveCell, editor: boolean): void {
    if (this.virtual()) {
      const index: number | undefined = this.lineIndices().get(cell.row);
      if (index !== undefined) {
        const model: VirtualModel<T> = this.virtualModel();
        const viewport: VirtualViewport = this.viewport();
        const scroller: HTMLElement = this.scroller().nativeElement;
        const header: number = this.headerOffset(viewport);
        const top: number = model.offsets[index] + viewport.banner;
        const footer: number =
          this.footerShown() && !(viewport.mobile && this.cards()) ? FOOTER_HEIGHT : 0;
        const bottom: number =
          model.offsets[index + 1] + viewport.banner + header + footer - viewport.height;
        const scrollTop: number = Math.max(
          0,
          top < viewport.top ? top : bottom > viewport.top ? bottom : viewport.top,
        );
        if (scrollTop !== viewport.top) {
          scroller.scrollTop = scrollTop;
          this.viewport.set({ ...viewport, top: scroller.scrollTop });
        }
      }
    }
    this.active.set(cell);
    afterNextRender(
      () => {
        const target: HTMLElement | null = this.cellElement(cell);
        if (editor) target?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
        else target?.focus();
      },
      { injector: this.injector },
    );
  }

  /**
   * Method onContextMenu
   *
   * @description
   * Opens the row context menu at the pointer on a right click in a data row.
   *
   * @param {MouseEvent} event - Native `contextmenu` event from the grid.
   */
  protected onContextMenu(event: MouseEvent): void {
    // An inner trigger already handled it, or the browser's menu stays.
    if (!this.rowContextMenu() || event.defaultPrevented || isEditableTarget(event.target)) return;
    const located: { entry: RowEntry<T>; trigger: HTMLElement } | null = this.menuTarget(
      event.target,
    );
    if (!located) return;
    event.preventDefault();
    this.cancelLongPress();
    if (performance.now() < this.swallowUntil) return;
    this.pressOpened = event instanceof PointerEvent && event.pointerType === 'touch';
    this.openRowMenu(
      { x: event.clientX, y: event.clientY },
      located.trigger,
      'panel',
      located.entry,
      event,
    );
  }

  /**
   * Method onPointerDown
   *
   * @description
   * Starts the touch hold that opens the row context menu.
   *
   * @param {PointerEvent} event - Pointer event from the grid.
   */
  protected onPointerDown(event: PointerEvent): void {
    this.cancelLongPress();
    // A new press starts clean, even when the previous one ended without a click.
    this.pressOpened = false;
    if (event.pointerType !== 'touch' || !this.rowContextMenu()) return;
    if (isEditableTarget(event.target)) return;
    const located: { entry: RowEntry<T>; trigger: HTMLElement } | null = this.menuTarget(
      event.target,
    );
    if (!located || !ɵclaimContextMenuHold(event)) return;
    const { clientX: x, clientY: y }: PointerEvent = event;
    const timer: ReturnType<typeof setTimeout> = setTimeout(() => {
      this.longPress = null;
      if (!this.rowContextMenu()) return;
      const current: { entry: RowEntry<T>; trigger: HTMLElement } | null = this.menuTarget(
        located.trigger,
        located.entry.key,
      );
      if (!current) return;
      this.swallowUntil = performance.now() + SWALLOW_AFTER_OPEN;
      this.pressOpened = true;
      this.openRowMenu({ x, y }, current.trigger, 'panel', current.entry);
    }, LONG_PRESS);
    this.longPress = { timer, x, y };
  }

  /**
   * Method onTouchRelease
   *
   * @description
   * Cancels the compatibility click at its source, before the browser can deliver it to the overlay.
   *
   * @param {TouchEvent} event - End or cancellation of the originating touch.
   */
  protected onTouchRelease(event: TouchEvent): void {
    if (this.pressOpened && event.type === 'touchend') event.preventDefault();
    this.pressOpened = false;
  }

  /**
   * Method onPointerMove
   *
   * @description
   * Cancels a touch hold when the pointer moves too far.
   *
   * @param {PointerEvent} event - Pointer event from the grid.
   */
  protected onPointerMove(event: PointerEvent): void {
    const press: { timer: ReturnType<typeof setTimeout>; x: number; y: number } | null =
      this.longPress;
    if (!press) return;
    if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > LONG_PRESS_SLOP) {
      this.cancelLongPress();
    }
  }

  /**
   * Method cancelLongPress
   *
   * @description
   * Cancels any pending touch hold.
   */
  protected cancelLongPress(): void {
    if (!this.longPress) return;
    clearTimeout(this.longPress.timer);
    this.longPress = null;
  }

  /**
   * Method menuTarget
   *
   * @description
   * Finds the data row of an event and the element the menu returns the focus to: its cell, made the active cell, or the row itself (a card's padding).
   *
   * @param {EventTarget | null} target - Event target inside the grid.
   * @param {string} [expectedKey] - Original row key when resolving a touch hold after its delay.
   * @returns {{ entry: RowEntry<T>; trigger: HTMLElement } | null} The row and the focus return target, or null outside the expected data row.
   */
  private menuTarget(
    target: EventTarget | null,
    expectedKey?: string,
  ): { entry: RowEntry<T>; trigger: HTMLElement } | null {
    if (!(target instanceof Element)) return null;
    const row: HTMLElement | null = target.closest<HTMLElement>('tr[data-cw-row]');
    const entry: RowEntry<T> | undefined = row
      ? this.rowByKey().get(row.dataset['cwRow'] ?? '')
      : undefined;
    if (!row || !entry || !this.tableRef().nativeElement.contains(row)) return null;
    if (expectedKey !== undefined && entry.key !== expectedKey) return null;
    const cell: HTMLElement | null = target.closest<HTMLElement>('[data-cw-cell]');
    const col: string | undefined = cell?.dataset['cwCol'];
    if (cell && col !== undefined) {
      this.active.set({ row: entry.key, col });
      return { entry, trigger: cell };
    }
    return { entry, trigger: row };
  }

  /**
   * Method openRowMenu
   *
   * @description
   * Opens `rowContextMenu` for a row and tracks it until the menu closes.
   *
   * @param {CwMenuPoint} point - Viewport point the menu's corner sits on.
   * @param {HTMLElement} trigger - Element that gets the focus back when the menu closes.
   * @param {CwMenuFocus} focus - Initial focus target within the menu.
   * @param {RowEntry<T>} entry - Row the menu acts on.
   * @param {MouseEvent} [event] - The `contextmenu` event of a right click, whose release the menu
   * holds back.
   */
  private openRowMenu(
    point: CwMenuPoint,
    trigger: HTMLElement,
    focus: CwMenuFocus,
    entry: RowEntry<T>,
    event?: MouseEvent,
  ): void {
    const menu: CwMenu | null = this.rowContextMenu();
    if (!menu) return;
    // Opening again (another point, another row) closes the previous session first. Its `closed`
    // handlers may destroy the menu, which then stays closed: no row marked, no subscription.
    const opened: boolean = menu.open({
      origin: point,
      trigger,
      focus,
      positions: MENU_POSITIONS,
      data: entry.row,
      event,
    });
    if (!opened) return;
    this.menuRow.set(entry.key);
    this.menuClosing?.unsubscribe();
    this.menuClosing = menu.closed.subscribe(() => {
      this.menuClosing?.unsubscribe();
      this.menuClosing = null;
      this.menuRow.set(null);
    });
  }

  /**
   * Method announce
   *
   * @description
   * Announces a message politely.
   *
   * @param {string} message - Message to announce.
   */
  private announce(message: string): void {
    void this.announcer.announce(message, 'polite');
  }
  // #endregion
}
