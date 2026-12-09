import type {
  CwDataTableProvidedTexts,
  CwDataTableTexts,
  CwSortDirection,
} from './data-table.types';

/**
 * Constant CW_DATA_TABLE_TEXTS
 *
 * @description
 * The English default texts of `cw-data-table`, after the DataTable sheets and the mockup (`App.dc.html`, `Organisation.dc.html`). One place, so a translation is mechanical; `provideCwDataTableTexts` or the `texts` input overrides any of them (“members” instead of “tasks”).
 *
 * @type {Required<CwDataTableTexts>}
 */
export const CW_DATA_TABLE_TEXTS: Required<CwDataTableTexts> = {
  selectAll: 'Select all on this page',
  selectRow: (label) => `Select ${label}`,
  selected: (count) => (count === 1 ? '1 task selected' : `${String(count)} tasks selected`),
  selectAllMatching: (total) => `Select all ${String(total)} tasks`,
  allSelected: (total) => `All ${String(total)} tasks are selected`,
  clearSelection: 'Clear selection',
  sortState: (dir, rank) =>
    `, ${rank === 1 ? 'primary sort' : rank === 2 ? 'secondary sort' : `sort ${String(rank)}`} ${
      dir === 'asc' ? 'ascending' : 'descending'
    }`,
  sorted: (criteria) =>
    criteria.length === 0
      ? 'Sort removed'
      : `Sorted by ${criteria
          .map(
            ({ header, dir }: { header: string; dir: CwSortDirection }) =>
              `${header}, ${dir === 'asc' ? 'ascending' : 'descending'}`,
          )
          .join(', then by ')}`,
  groupToggled: (label, collapsed) => `Group ${label} ${collapsed ? 'collapsed' : 'expanded'}`,
  groupAdd: (label) => `Add a task to ${label}`,
  addRow: 'Add a task',
  columnWidth: (header) => `Width of the ${header} column`,
  columnResized: (header, width) => `${header} column: ${String(width)} pixels`,
  columnMoved: (header, position) => `${header} column moved to position ${String(position)}`,
  loading: 'Loading',
  retry: 'Retry',
  bulkBar: 'Selection actions',
  deselect: 'Deselect',
  pagination: 'Pagination',
  range: (first, last, total) =>
    total === 0
      ? '0 tasks'
      : `${String(first)}–${String(last)} of ${String(total)} ${total === 1 ? 'task' : 'tasks'}`,
};

/**
 * Constant CW_DATA_TABLE_PROVIDED_TEXTS
 *
 * @description
 * Complete provider defaults, including the empty-state text.
 *
 * @type {Required<CwDataTableProvidedTexts>}
 */
export const CW_DATA_TABLE_PROVIDED_TEXTS: Required<CwDataTableProvidedTexts> = {
  ...CW_DATA_TABLE_TEXTS,
  emptyText: 'No matching tasks',
};

/**
 * Constant CW_DATA_TABLE_PAGE_SIZES
 *
 * @description
 * Rows-per-page choices of the DataTableComplete sheet.
 *
 * @type {readonly number[]}
 */
export const CW_DATA_TABLE_PAGE_SIZES: readonly number[] = [25, 50, 100];
