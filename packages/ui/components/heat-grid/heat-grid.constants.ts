import type { CwHeatGridCellLabelContext, CwHeatGridLabels } from './heat-grid.types';

/**
 * Constant CW_HEAT_GRID_LABELS
 *
 * @description
 * The English default texts of `cw-heat-grid`, from the mockup (`App.dc.html`, workload view), in one place so that a later `@angular/localize` extraction is mechanical. `totalHeader` is “Total” without the mockup's capacity (“Total · 60 h”), which the consumer adds.
 *
 * @type {CwHeatGridLabels}
 */
export const CW_HEAT_GRID_LABELS: CwHeatGridLabels = {
  rowHeader: 'Person',
  totalHeader: 'Total',
  available: 'Available',
  high: 'High load',
  over: 'Overloaded',
  placeholderNote: 'To assign',
  emptyCell: 'No tasks that day.',
  emptyText: 'No tasks match the search or filters.',
  loading: 'Loading workload',
  more: (hidden: number): string => `+${String(hidden)}`,
  moreLabel: (count: number): string => `View ${String(count)} ${count === 1 ? 'task' : 'tasks'}`,
  cell: ({ row, column, value, capacity, level, count }: CwHeatGridCellLabelContext): string => {
    if (count === 0 && level === 'none') return `${row}, ${column}: no tasks`;
    const load: string = capacity === null ? value : `${value} of ${capacity}`;
    const zone: string = level === 'over' ? ', overloaded' : level === 'high' ? ', high load' : '';
    return `${row}, ${column}: ${load}${zone}, ${String(count)} ${count === 1 ? 'task' : 'tasks'}`;
  },
  popoverTitle: (row: string, column: string): string => `${row} · ${column}`,
  popoverSum: (value: string, capacity: string | null): string =>
    capacity === null ? value : `${value} of ${capacity}`,
  meter: (row: string, total: string, capacity: string): string =>
    `Workload for ${row}: ${total} of ${capacity}`,
  // The mockup has no keyboard move: the three texts below follow the board's keyboard move copy.
  moveStart: 'Moving: choose a cell with the arrow keys, Enter to drop, Esc to cancel.',
  moveDone: (row: string, column: string): string => `Dropped in ${row} · ${column}.`,
  moveCancel: 'Move canceled.',
};

/**
 * Constant CW_HEAT_GRID_HIGH
 *
 * @description
 * Default share of the capacity above which a load is high: 85 % (mockup `App.dc.html`, workload legend “Over 85%”).
 *
 * @type {number}
 */
export const CW_HEAT_GRID_HIGH: number = 0.85;
