/* Exported types of @cadenway/ui/data-table (DataTable and DataTableComplete sheets of the Design
   System artifact). Rows are generic (`T`): the table knows nothing of what a row is. */

/**
 * Type CwDataTableEditTrigger
 *
 * @description
 * The pointer gesture that opens the editor of an editable cell: a double click (`dblclick`) or
 * a single click (`click`).
 *
 * @type {'dblclick' | 'click'}
 */
export type CwDataTableEditTrigger = 'dblclick' | 'click';

/**
 * Type CwSortDirection
 *
 * @description
 * Direction of one sort criterion.
 *
 * @type {'asc' | 'desc'}
 */
export type CwSortDirection = 'asc' | 'desc';

/**
 * Interface CwSort
 *
 * @description
 * One sort criterion: the column key and its direction. The `sort` model is an array of them in order of priority; an empty array means no sort.
 */
export interface CwSort {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Key of the sorted column.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property dir
   *
   * @description
   * Ascending or descending.
   *
   * @type {CwSortDirection}
   * @readonly
   */
  readonly dir: CwSortDirection;
  // #endregion
}

/**
 * Type CwDataTableDensity
 *
 * @description
 * Row height: 32, 36 or 44 px (group rows 28, 32 or 36 px).
 *
 * @type {'compact' | 'default' | 'comfortable'}
 */
export type CwDataTableDensity = 'compact' | 'default' | 'comfortable';

/**
 * Type CwColumnAlign
 *
 * @description
 * Horizontal alignment of a column: numbers are aligned at the end.
 *
 * @type {'start' | 'end'}
 */
export type CwColumnAlign = 'start' | 'end';

/**
 * Type CwDataTableSelection
 *
 * @description
 * The ids of the selected rows, or `'all'`: every row that matches the consumer's filters.
 *
 * @type {readonly string[] | 'all'}
 */
export type CwDataTableSelection = readonly string[] | 'all';

/**
 * Interface CwColumnDef
 *
 * @description
 * A column given through the `columns` input; a `cw-data-table-column` child with the same `key` adds its cell and editor templates to it.
 */
export interface CwColumnDef<T> {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Identity of the column, used by `sort`, `columnWidths`, `columnOrder` and `columnVisibility`.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property header
   *
   * @description
   * Header label (French copy from the consumer).
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly header?: string;

  /**
   * Property headerHidden
   *
   * @description
   * Keeps the label for assistive technologies only (status icon, actions column).
   *
   * @type {boolean | undefined}
   * @readonly
   */
  readonly headerHidden?: boolean;

  /**
   * Property headerTitle
   *
   * @description
   * Advisory text of the header, shown by the browser on hover as its `title` (mockup
   * `App.dc.html`, the sheet: « Trier par Statut », « Champ personnalisé · Points »). It never names
   * the header for assistive technologies, which read `header`.
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly headerTitle?: string;

  /**
   * Property width
   *
   * @description
   * Initial width in px; without it the column shares the remaining width.
   *
   * @type {number | undefined}
   * @readonly
   */
  readonly width?: number;

  /**
   * Property minWidth
   *
   * @description
   * Lower bound of the resize, in px (64 by default).
   *
   * @type {number | undefined}
   * @readonly
   */
  readonly minWidth?: number;

  /**
   * Property maxWidth
   *
   * @description
   * Upper bound of the resize, in px (480 by default).
   *
   * @type {number | undefined}
   * @readonly
   */
  readonly maxWidth?: number;

  /**
   * Property align
   *
   * @description
   * `end` for numbers: right-aligned, `tabular-nums`.
   *
   * @type {CwColumnAlign | undefined}
   * @readonly
   */
  readonly align?: CwColumnAlign;

  /**
   * Property sortable
   *
   * @description
   * Whether a click on the header sorts by this column.
   *
   * @type {boolean | undefined}
   * @readonly
   */
  readonly sortable?: boolean;

  /**
   * Property resizable
   *
   * @description
   * Whether the column has a resize handle (true by default when the table allows resizing).
   *
   * @type {boolean | undefined}
   * @readonly
   */
  readonly resizable?: boolean;

  /**
   * Property hideable
   *
   * @description
   * Whether `columnVisibility` may hide it (true by default; the first column never hides).
   *
   * @type {boolean | undefined}
   * @readonly
   */
  readonly hideable?: boolean;

  /**
   * Property editable
   *
   * @description
   * Whether its editor opens (true by default when the column has a `cwCellEditor` template).
   *
   * @type {boolean | undefined}
   * @readonly
   */
  readonly editable?: boolean;

  /**
   * Property value
   *
   * @description
   * Value of the cell, for the default rendering, the local sort and the editor; `row[key]` otherwise.
   *
   * @type {((row: T) => unknown) | undefined}
   * @readonly
   */
  readonly value?: (row: T) => unknown;

  /**
   * Property footer
   *
   * @description
   * Aggregate of the column for the footer row, computed over every row of `data` (all pages and groups): a count, a sum (« Σ 42 h »). Text is written as is; any other value goes to the `cwFooterCell` template as `value`. A column without `footer` nor `cwFooterCell` template has an empty footer cell; the footer row shows once a visible column has one.
   *
   * @type {((rows: readonly T[]) => unknown) | undefined}
   * @readonly
   */
  readonly footer?: (rows: readonly T[]) => unknown;
  // #endregion
}

/**
 * Interface CwFooterCellContext
 *
 * @description
 * Context of a `ng-template[cwFooterCell]`: `let-rows` (the implicit value, every row of `data`) and `let-value="value"` (the column's `footer` result, `undefined` without it).
 */
export interface CwFooterCellContext<T> {
  // #region Properties
  /**
   * Property $implicit
   *
   * @description
   * Every row of `data`.
   *
   * @type {readonly T[]}
   * @readonly
   */
  readonly $implicit: readonly T[];

  /**
   * Property rows
   *
   * @description
   * Every row of `data`, under a name.
   *
   * @type {readonly T[]}
   * @readonly
   */
  readonly rows: readonly T[];

  /**
   * Property value
   *
   * @description
   * Result of the column's `footer` function, `undefined` without it.
   *
   * @type {unknown}
   * @readonly
   */
  readonly value: unknown;
  // #endregion
}

/**
 * Interface CwCellContext
 *
 * @description
 * Context of a `ng-template[cwCell]`: `let-row` (the implicit value), `let-value="value"`, …
 */
export interface CwCellContext<T> {
  // #region Properties
  /**
   * Property $implicit
   *
   * @description
   * The row.
   *
   * @type {T}
   * @readonly
   */
  readonly $implicit: T;

  /**
   * Property row
   *
   * @description
   * The row, named.
   *
   * @type {T}
   * @readonly
   */
  readonly row: T;

  /**
   * Property value
   *
   * @description
   * The value of the cell (`value(row)` or `row[key]`).
   *
   * @type {unknown}
   * @readonly
   */
  readonly value: unknown;

  /**
   * Property open
   *
   * @description
   * Opens the row: emits `rowOpen` (a name link calls it on click).
   *
   * @type {() => void}
   * @readonly
   */
  readonly open: () => void;
  // #endregion
}

/**
 * Interface CwCellEditorContext
 *
 * @description
 * Context of a `ng-template[cwCellEditor]`: the row, its value and the two ways out.
 */
export interface CwCellEditorContext<T> {
  // #region Properties
  /**
   * Property $implicit
   *
   * @description
   * The row.
   *
   * @type {T}
   * @readonly
   */
  readonly $implicit: T;

  /**
   * Property row
   *
   * @description
   * The row, named.
   *
   * @type {T}
   * @readonly
   */
  readonly row: T;

  /**
   * Property value
   *
   * @description
   * The value before the edit.
   *
   * @type {unknown}
   * @readonly
   */
  readonly value: unknown;

  /**
   * Property commit
   *
   * @description
   * Validates: emits `cellEdit` and closes the editor. Bind it to Enter and to `(blur)`.
   *
   * @type {(value: unknown) => void}
   * @readonly
   */
  readonly commit: (value: unknown) => void;

  /**
   * Property cancel
   *
   * @description
   * Cancels: closes the editor and gives back the original value (Escape does it too).
   *
   * @type {() => void}
   * @readonly
   */
  readonly cancel: () => void;
  // #endregion
}

/**
 * Interface CwCellEditEvent
 *
 * @description
 * Payload of `cellEdit`: the row, the column, the new and the previous value.
 */
export interface CwCellEditEvent<T> {
  // #region Properties
  /**
   * Property row
   *
   * @description
   * The edited row.
   *
   * @type {T}
   * @readonly
   */
  readonly row: T;

  /**
   * Property key
   *
   * @description
   * Key of the edited column.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property value
   *
   * @description
   * Value given to `commit`.
   *
   * @type {unknown}
   * @readonly
   */
  readonly value: unknown;

  /**
   * Property previous
   *
   * @description
   * Value before the edit.
   *
   * @type {unknown}
   * @readonly
   */
  readonly previous: unknown;
  // #endregion
}

/**
 * Interface CwColumnResizeEvent
 *
 * @description
 * Payload of `columnResize`: emitted at the end of a drag, on a double click or a handle key.
 */
export interface CwColumnResizeEvent {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Key of the resized column.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property width
   *
   * @description
   * New width in px.
   *
   * @type {number}
   * @readonly
   */
  readonly width: number;
  // #endregion
}

/**
 * Interface CwBulkAction
 *
 * @description
 * An action of the selection bar, given by the consumer (no default: the table knows no task action). `shortcut` is a `KeyboardEvent.key` (`'S'`, `'Delete'`): pressed in the grid while rows are selected, it runs the action; the bar shows it in a `kbd`.
 */
export interface CwBulkAction {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Identity of the action, sent back in `bulkAction`.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property label
   *
   * @description
   * Button label (French copy from the consumer).
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property icon
   *
   * @description
   * Name of a registered `ng-icon` (the consumer provides it with `provideIcons`).
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly icon?: string;

  /**
   * Property shortcut
   *
   * @description
   * Keyboard shortcut, as `KeyboardEvent.key`.
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly shortcut?: string;

  /**
   * Property variant
   *
   * @description
   * `destructive` writes the label in `text-destructive` (Supprimer).
   *
   * @type {'default' | 'destructive' | undefined}
   * @readonly
   */
  readonly variant?: 'default' | 'destructive';
  // #endregion
}

/**
 * Interface CwBulkActionEvent
 *
 * @description
 * Payload of `bulkAction`: the action, the selected ids (`'all'` for every matching row), and the button that ran it, so the consumer anchors its picker (status, people, date) on it.
 */
export interface CwBulkActionEvent {
  // #region Properties
  /**
   * Property action
   *
   * @description
   * `id` of the action.
   *
   * @type {string}
   * @readonly
   */
  readonly action: string;

  /**
   * Property ids
   *
   * @description
   * Selected ids, or `'all'`.
   *
   * @type {CwDataTableSelection}
   * @readonly
   */
  readonly ids: CwDataTableSelection;

  /**
   * Property trigger
   *
   * @description
   * The bar button of the action, when it is rendered.
   *
   * @type {HTMLElement | undefined}
   * @readonly
   */
  readonly trigger?: HTMLElement;
  // #endregion
}

/**
 * Interface CwGroupDef
 *
 * @description
 * A group declared by the consumer through the `groups` input, with `groupBy`: it renders in the
 * declared order even when no loaded row has its value (the empty default groups of the mockup's
 * list view, `App.dc.html`), and its header shows the declared count instead of the number of
 * loaded rows, so a paged or windowed list reads its real size.
 */
export interface CwGroupDef {
  // #region Properties
  /**
   * Property value
   *
   * @description
   * The group value: null and undefined become an empty key, dates use the configured locale,
   * and other values use the same text conversion as the table cells. The resulting key is emitted
   * by `rowAdd`.
   *
   * @type {unknown}
   * @readonly
   */
  readonly value: unknown;

  /**
   * Property label
   *
   * @description
   * The label of its header; `groupLabel(value)` when omitted.
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly label?: string;

  /**
   * Property count
   *
   * @description
   * The number of rows the group holds, loaded or not; the loaded count when omitted.
   *
   * @type {number | undefined}
   * @readonly
   */
  readonly count?: number;
  // #endregion
}

/**
 * Type CwDataTablePhoneLayout
 *
 * @description
 * Layout of the table below 768 px: `cards` (default) wraps each row into a card and hides the
 * header; `grid` keeps a compact grid of the first data column and the `phoneColumns`, with its
 * header (the three-column list of the mockup `App.dc.html` on a phone); `scroll` keeps the
 * desktop grid, every column at its width, and scrolls it sideways (the sheet of the mockup
 * `App.dc.html` on a phone, with `stickyColumns` keeping the name in view).
 *
 * @type {'cards' | 'grid' | 'scroll'}
 */
export type CwDataTablePhoneLayout = 'cards' | 'grid' | 'scroll';

/**
 * Interface CwHeaderCellContext
 *
 * @description
 * Context of a `ng-template[cwHeaderCell]`: `let-header` (the implicit value, the column's
 * `header`), `let-key="key"` and `let-sort="sort"` (the column's current sort direction).
 */
export interface CwHeaderCellContext {
  // #region Properties
  /**
   * Property $implicit
   *
   * @description
   * The column's `header` label (its `key` without one).
   *
   * @type {string}
   * @readonly
   */
  readonly $implicit: string;

  /**
   * Property header
   *
   * @description
   * The column's `header` label, under a name.
   *
   * @type {string}
   * @readonly
   */
  readonly header: string;

  /**
   * Property key
   *
   * @description
   * Key of the column.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property sort
   *
   * @description
   * Direction the column is sorted in, `null` when it is not sorted.
   *
   * @type {CwSortDirection | null}
   * @readonly
   */
  readonly sort: CwSortDirection | null;
  // #endregion
}

/**
 * Interface CwGroupContext
 *
 * @description
 * Context of a `ng-template[cwDataTableGroup]`: what a group row shows before its count.
 */
export interface CwGroupContext {
  // #region Properties
  /**
   * Property $implicit
   *
   * @description
   * The formatted group key, as described by `CwGroupDef.value`.
   *
   * @type {string}
   * @readonly
   */
  readonly $implicit: string;

  /**
   * Property key
   *
   * @description
   * The group value, named.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property label
   *
   * @description
   * Its label (`groupLabel(key)`).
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
  // #endregion
}

/**
 * Interface CwDataTableTexts
 *
 * @description
 * The table texts, configurable by provider and overridable through the `texts` input. Defaults name tasks, as the mockup does (`App.dc.html`); another list passes its own nouns.
 */
export interface CwDataTableTexts {
  // #region Properties
  /**
   * Property selectAll
   *
   * @description
   * Name of the header checkbox.
   *
   * @type {string}
   * @readonly
   */
  readonly selectAll: string;

  /**
   * Property selectRow
   *
   * @description
   * Name of a row checkbox, from the row label (« Sélectionner CAD-482 »).
   *
   * @type {(label: string) => string}
   * @readonly
   */
  readonly selectRow: (label: string) => string;

  /**
   * Property selected
   *
   * @description
   * Selection count, in the bar and the announcement (« 3 tâches sélectionnées »).
   *
   * @type {(count: number) => string}
   * @readonly
   */
  readonly selected: (count: number) => string;

  /**
   * Property selectAllMatching
   *
   * @description
   * Offer to select beyond the page (« Sélectionner les 128 tâches »).
   *
   * @type {(total: number) => string}
   * @readonly
   */
  readonly selectAllMatching: (total: number) => string;

  /**
   * Property allSelected
   *
   * @description
   * Banner once everything is selected (« Les 128 tâches sont sélectionnées »).
   *
   * @type {(total: number) => string}
   * @readonly
   */
  readonly allSelected: (total: number) => string;

  /**
   * Property clearSelection
   *
   * @description
   * Link that empties the selection from the banner.
   *
   * @type {string}
   * @readonly
   */
  readonly clearSelection: string;

  /**
   * Property sortState
   *
   * @description
   * Hidden suffix of a sorted header (« , tri principal croissant »).
   *
   * @type {(dir: CwSortDirection, rank: number) => string}
   * @readonly
   */
  readonly sortState: (dir: CwSortDirection, rank: number) => string;

  /**
   * Property sorted
   *
   * @description
   * Announcement after a sort change (« Trié par Échéance, croissant, puis par Priorité, décroissant »).
   *
   * @type {(criteria: readonly { header: string; dir: CwSortDirection }[]) => string}
   * @readonly
   */
  readonly sorted: (criteria: readonly { header: string; dir: CwSortDirection }[]) => string;

  /**
   * Property groupToggled
   *
   * @description
   * Announcement after a group folds or unfolds (« Groupe À faire replié »).
   *
   * @type {(label: string, collapsed: boolean) => string}
   * @readonly
   */
  readonly groupToggled: (label: string, collapsed: boolean) => string;

  /**
   * Property groupAdd
   *
   * @description
   * Name of the « + » button of a group row.
   *
   * @type {(label: string) => string}
   * @readonly
   */
  readonly groupAdd: (label: string) => string;

  /**
   * Property addRow
   *
   * @description
   * Label of the trailing add row of a group (« Ajouter une tâche », mockup `App.dc.html`, list
   * view). Optional in the type so existing text objects stay valid; `CW_DATA_TABLE_TEXTS` always
   * defines it.
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly addRow?: string;

  /**
   * Property columnWidth
   *
   * @description
   * Name of a resize handle (« Largeur de la colonne Nom »).
   *
   * @type {(header: string) => string}
   * @readonly
   */
  readonly columnWidth: (header: string) => string;

  /**
   * Property columnResized
   *
   * @description
   * Announcement after a resize (« Colonne Nom : 320 pixels »).
   *
   * @type {(header: string, width: number) => string}
   * @readonly
   */
  readonly columnResized: (header: string, width: number) => string;

  /**
   * Property columnMoved
   *
   * @description
   * Announcement after a column moves with the keyboard.
   *
   * @type {(header: string, position: number) => string}
   * @readonly
   */
  readonly columnMoved: (header: string, position: number) => string;

  /**
   * Property loading
   *
   * @description
   * Name of the loading grid (`aria-busy`).
   *
   * @type {string}
   * @readonly
   */
  readonly loading: string;

  /**
   * Property retry
   *
   * @description
   * Retry button of the error state.
   *
   * @type {string}
   * @readonly
   */
  readonly retry: string;

  /**
   * Property bulkBar
   *
   * @description
   * Name of the selection toolbar.
   *
   * @type {string}
   * @readonly
   */
  readonly bulkBar: string;

  /**
   * Property deselect
   *
   * @description
   * Button that empties the selection in the bar.
   *
   * @type {string}
   * @readonly
   */
  readonly deselect: string;

  /**
   * Property pagination
   *
   * @description
   * Name of the pagination landmark (the other pagination texts belong to `cw-pagination`).
   *
   * @type {string}
   * @readonly
   */
  readonly pagination: string;

  /**
   * Property range
   *
   * @description
   * Range of the page (« 1–5 sur 23 tâches »).
   *
   * @type {(first: number, last: number, total: number) => string}
   * @readonly
   */
  readonly range: (first: number, last: number, total: number) => string;
  // #endregion
}

/**
 * Interface CwDataTableProvidedTexts
 *
 * @description
 * Complete provider texts, including the empty-state label.
 */
export interface CwDataTableProvidedTexts extends CwDataTableTexts {
  // #region Properties
  /**
   * Property emptyText
   *
   * @description
   * Text shown when the table has no rows.
   *
   * @type {string}
   * @readonly
   */
  readonly emptyText: string;
  // #endregion
}
