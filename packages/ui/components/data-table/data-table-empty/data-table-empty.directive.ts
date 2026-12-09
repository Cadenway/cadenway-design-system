import { Directive } from '@angular/core';

/**
 * Directive CwDataTableEmpty
 *
 * @description
 * Marks the content of the empty state, projected in the body of the grid when there is no row and nothing loads (DataTable sheets, empty and no-filter-result states): usually a `cw-empty` `size="sm"` with its way out (“Clear filters”). Without it the table shows `emptyText`.
 */
@Directive({
  selector: '[cwDataTableEmpty]',
  host: { 'data-slot': 'data-table-empty' },
})
export class CwDataTableEmpty {}
