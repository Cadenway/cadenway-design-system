import type { CwFilterBarLabels } from './filter-bar.types';

/**
 * Constant CW_FILTER_BAR_LABELS
 *
 * @description
 * The default English texts of the filter bar, after the mockup (`App.dc.html`, active filters)
 * and the Filter Bar sheet (adding, operators, saved filters, announcements). The bar counts no
 * tasks: `total` reads “results” unless the app names what it counts. One place for every string;
 * `provideCwFilterBarLabels` or the `labels` input replaces them.
 *
 * @type {CwFilterBarLabels}
 */
export const CW_FILTER_BAR_LABELS: CwFilterBarLabels = {
  region: 'Active filters',
  addFirst: 'Add a filter',
  add: 'Filter',
  fields: 'Fields',
  clear: 'Clear all',
  saveView: 'Save view',
  noFilter: 'No filters',
  total: (total) => `${String(total)} ${total === 1 ? 'result' : 'results'}`,
  savedFilters: 'Saved filters',
  savedGroup: 'My filters',
  saveCurrent: 'Save current filters…',
  manageSaved: 'Manage filters',
  chip: (field) => `${field} filter`,
  operator: (operator) => `Operator: ${operator}`,
  values: (field) => `${field} filter values`,
  emptyValue: 'Choose…',
  remove: (field) => `Remove ${field} filter`,
  added: (field) => `${field} filter added`,
  removed: (field) => `${field} filter removed`,
  cleared: 'Filters cleared',
};
