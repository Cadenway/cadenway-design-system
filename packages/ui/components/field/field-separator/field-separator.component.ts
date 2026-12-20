import { Component } from '@angular/core';

/**
 * Component CwFieldSeparator
 *
 * @description
 * A thin line between two sub-groups of a `cw-field-group`; `role="separator"`.
 */
@Component({
  selector: 'cw-field-separator',
  host: { role: 'separator', class: 'block h-0 w-full shrink-0 border-t border-border' },
  templateUrl: './field-separator.component.html',
})
export class CwFieldSeparator {}
