import { Directive } from '@angular/core';

/**
 * Class CwTableEmpty
 * @class CwTableEmpty
 *
 * @description
 * The empty state of a table: one cell spanning the columns (set `colspan`), 64 px high, centered
 * muted text (“No time logged this week.”).
 */
@Directive({
  selector: 'td[cwTableEmpty]',
  host: { class: 'h-16 px-3 text-center align-middle text-sm text-muted-foreground' },
})
export class CwTableEmpty {}
