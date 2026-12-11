import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
  type WritableSignal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ɵFOCUS_INSET } from '@cadenway/ui/core';

/**
 * Class CwTableContainer
 * @class CwTableContainer
 *
 * @description
 * The scrolling frame of a table: full width, horizontal scrolling when the table is wider. It takes
 * the focus (Tab, then ← and → scroll) only while it overflows. Until it has been measured (server
 * rendering, before hydration, before the first browser render) it stays focusable, so a keyboard
 * user can always scroll a table that may overflow; the first measurement drops the stop if it fits.
 */
@Component({
  selector: 'cw-table-container',
  host: {
    '[class]': 'classes',
    '[attr.tabindex]': 'overflowing() === false ? null : 0',
  },
  templateUrl: './table-container.component.html',
})
export class CwTableContainer {
  // #region Properties
  /**
   * Property overflowing
   * @readonly
   *
   * @description
   * Whether the frame's scroll width exceeds its visible width, or null until it is first measured
   * in the browser. Only a measured `false` removes the tab stop: prerendered markup cannot know the
   * width, and Safari does not make a scroll container focusable on its own.
   *
   * @type {WritableSignal<boolean | null>}
   * @default null
   */
  protected readonly overflowing: WritableSignal<boolean | null> = signal<boolean | null>(null);

  /**
   * Property classes
   * @readonly
   *
   * @description
   * Full-width horizontal scrolling and inset keyboard-focus classes for the frame.
   *
   * @type {string}
   */
  protected readonly classes: string = `relative block w-full overflow-x-auto ${ɵFOCUS_INSET}`;
  // #endregion

  // #region Constructor
  /**
   * Constructor
   * @constructor
   *
   * @description
   * In the browser, measures overflow after rendering and observes the frame and table for size
   * changes when supported; on the server it measures nothing.
   */
  public constructor() {
    const element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // Only a browser can measure: a server render keeps the unmeasured, focusable frame.
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    // Table sheet, "Keyboard": tabindex="0" only when the frame overflows, so a table that fits
    // adds no stop to the tab order once measured.
    afterRenderEffect((onCleanup) => {
      const measure: () => void = (): void => {
        this.overflowing.set(element.scrollWidth > element.clientWidth);
      };
      measure();
      const view: (Window & typeof globalThis) | null = element.ownerDocument.defaultView;
      if (!view || typeof view.ResizeObserver !== 'function') return;
      const observer: ResizeObserver = new view.ResizeObserver(measure);
      observer.observe(element);
      const table: HTMLTableElement | null = element.querySelector('table');
      if (table) observer.observe(table);
      onCleanup(() => {
        observer.disconnect();
      });
    });
  }
  // #endregion
}
