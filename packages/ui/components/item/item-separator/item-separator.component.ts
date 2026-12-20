import { Component } from '@angular/core';

/**
 * Component CwItemSeparator
 *
 * @description
 * A 1 px line between two runs of items of a group, inset from the edges; decorative.
 */
@Component({
  selector: 'cw-item-separator',
  host: { class: 'mx-3 block h-0 shrink-0 border-t border-border', 'aria-hidden': 'true' },
  templateUrl: './item-separator.component.html',
})
export class CwItemSeparator {}
