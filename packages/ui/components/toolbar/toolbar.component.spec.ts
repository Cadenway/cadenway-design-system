import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { CwToolbarGroup } from './toolbar-group/toolbar-group.component';
import { CwToolbarItem } from './toolbar-item/toolbar-item.directive';
import { CwToolbarOverflow } from './toolbar-overflow/toolbar-overflow.component';
import { CwToolbarSeparator } from './toolbar-separator/toolbar-separator.component';
import { CwToolbarSpacer } from './toolbar-spacer/toolbar-spacer.component';
import { CwToolbar } from './toolbar.component';
import { provideCwToolbarLabels } from './toolbar.providers';

/**
 * Class Host
 *
 * @description
 * Hosts grouped toolbar controls and records overflow events.
 */
@Component({
  imports: [
    CwToolbar,
    CwToolbarGroup,
    CwToolbarItem,
    CwToolbarOverflow,
    CwToolbarSeparator,
    CwToolbarSpacer,
  ],
  template: `
    <cw-toolbar
      ariaLabel="List view"
      [size]="size()"
      [wrap]="wrap()"
      (overflowChange)="counts.push($event)"
    >
      <cw-toolbar-group ariaLabel="Display">
        <button type="button" cwToolbarItem pinned>Filter</button>
        <button type="button" cwToolbarItem>Sort</button>
        <button type="button" cwToolbarItem overflowLabel="Group by" (click)="log.push('group')">
          Group
        </button>
      </cw-toolbar-group>
      <cw-toolbar-separator />
      <button type="button" cwToolbarItem disabled>Export</button>
      <cw-toolbar-spacer />
      <input aria-label="Search the list" />
      <cw-toolbar-overflow />
      <button type="button" cwToolbarItem pinned>Create a task</button>
    </cw-toolbar>
  `,
})
class Host {
  // #region Properties
  /**
   * Property size
   * @readonly
   *
   * @description
   * Toolbar size controlled by the fixture.
   *
   * @type {WritableSignal<'default' | 'sm'>}
   */
  public readonly size: WritableSignal<'default' | 'sm'> = signal<'default' | 'sm'>('default');

  /**
   * Property wrap
   *
   * @description
   * Whether the bar wraps its controls instead of moving them into “More”.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly wrap: WritableSignal<boolean> = signal(false);

  /**
   * Property counts
   * @readonly
   *
   * @description
   * Recorded overflow counts.
   *
   * @type {number[]}
   */
  public readonly counts: number[] = [];

  /**
   * Property log
   * @readonly
   *
   * @description
   * Recorded control activations.
   *
   * @type {string[]}
   */
  public readonly log: string[] = [];
  // #endregion
}

/**

 * Function key

 *

 * @description

 * Dispatches a keyboard event to a control.

 *
 * @param {Element} target - Control receiving the event.
 * @param {string} value - Keyboard key to dispatch.
 *
 * @returns {KeyboardEvent} Dispatched keyboard event.
 */
function key(target: Element, value: string): KeyboardEvent {
  const event: KeyboardEvent = new KeyboardEvent('keydown', {
    key: value,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
}

/**

 * Function active

 *

 * @description

 * Returns the currently focused element.

 *
 * @returns {Element} Currently focused element.
 */
function active(): Element {
  const element: Element | null = document.activeElement;
  if (!element) throw new Error('No focused element');
  return element;
}

/**

 * Function button

 *

 * @description

 * Finds a button by accessible label or text.

 *
 * @param {HTMLElement} host - Fixture containing buttons.
 * @param {string} name - Accessible label or text to match.
 *
 * @returns {HTMLButtonElement} Matching button.
 */
function button(host: HTMLElement, name: string): HTMLButtonElement {
  const found: HTMLButtonElement | undefined = Array.from(
    host.querySelectorAll<HTMLButtonElement>('button'),
  ).find((element) => (element.getAttribute('aria-label') ?? element.textContent.trim()) === name);
  if (!found) throw new Error(`No button named ${name}`);
  return found;
}

/**
 * Function queued
 *
 * @description
 * Delivers a key press as incremental hydration hands it over once its `@defer` block hydrated:
 * after its browser dispatch ended, so its phase reads `Event.NONE` (0).
 *
 * @param {HTMLElement} target - Element the key was pressed on.
 * @param {string} key - Key pressed.
 * @param {number} keyCode - Legacy key code the CDK key manager reads.
 */
function queued(target: HTMLElement, key: string, keyCode: number): void {
  const event: KeyboardEvent = new KeyboardEvent('keydown', {
    key,
    keyCode,
    bubbles: true,
    cancelable: true,
  });
  Object.defineProperty(event, 'eventPhase', { value: 0 });
  target.dispatchEvent(event);
}

describe('CwToolbar', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('renders a named horizontal toolbar with groups and a vertical separator', async () => {
    const toolbar: Element | null = host.querySelector('[role="toolbar"]');
    expect(toolbar?.getAttribute('aria-label')).toBe('List view');
    expect(toolbar?.getAttribute('aria-orientation')).toBe('horizontal');
    expect(toolbar?.getAttribute('data-size')).toBe('default');
    expect(host.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe('Display');
    expect(host.querySelector('[role="separator"]')?.getAttribute('aria-orientation')).toBe(
      'vertical',
    );

    fixture.componentInstance.size.set('sm');
    await fixture.whenStable();
    expect(toolbar?.getAttribute('data-size')).toBe('sm');
  });

  it('gives one Tab stop to its controls and leaves the other fields alone', () => {
    const stops: HTMLElement[] = Array.from(host.querySelectorAll<HTMLElement>('button')).filter(
      (element) => element.tabIndex === 0,
    );
    expect(stops.map((element) => element.textContent.trim())).toEqual(['Filter']);
    expect(
      host.querySelector<HTMLInputElement>('input[aria-label="Search the list"]')?.tabIndex,
    ).toBe(0);
  });

  it('moves with the arrows in a loop, skipping disabled and hidden controls', () => {
    const filter: HTMLButtonElement = button(host, 'Filter');
    filter.focus();

    expect(key(filter, 'ArrowRight').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(button(host, 'Sort'));
    key(active(), 'ArrowRight');
    expect(document.activeElement).toBe(button(host, 'Group'));
    // Export is disabled and the “More” button is not shown.
    key(active(), 'ArrowRight');
    expect(document.activeElement).toBe(button(host, 'Create a task'));
    key(active(), 'ArrowRight');
    expect(document.activeElement).toBe(filter);
    key(filter, 'ArrowLeft');
    expect(document.activeElement).toBe(button(host, 'Create a task'));
    key(active(), 'Home');
    expect(document.activeElement).toBe(filter);
    key(filter, 'End');
    expect(document.activeElement).toBe(button(host, 'Create a task'));
  });

  it('leaves the focus on another control when a key queued before hydration replays', () => {
    const filter: HTMLButtonElement = button(host, 'Filter');
    filter.focus();
    const outside: HTMLInputElement = document.body.appendChild(document.createElement('input'));
    outside.focus();
    try {
      queued(filter, 'ArrowRight', 39);
      expect(document.activeElement).toBe(outside);

      // While the focus is still in the group, a queued key moves it as a live one does.
      filter.focus();
      queued(filter, 'ArrowRight', 39);
      expect(document.activeElement).toBe(button(host, 'Sort'));
    } finally {
      outside.remove();
    }
  });

  it('leaves the focus on its own field when a key queued before hydration replays', () => {
    const filter: HTMLButtonElement = button(host, 'Filter');
    filter.focus();
    const search: HTMLInputElement | null = host.querySelector<HTMLInputElement>(
      'input[aria-label="Search the list"]',
    );
    search?.focus();
    expect(document.activeElement).toBe(search);

    queued(filter, 'ArrowRight', 39);

    expect(document.activeElement).toBe(search);
  });

  it('keeps the last focused control as the Tab stop', async () => {
    button(host, 'Group').focus();
    await fixture.whenStable();
    expect(button(host, 'Group').tabIndex).toBe(0);
    expect(button(host, 'Filter').tabIndex).toBe(-1);
  });

  it('leaves the arrows of the search field to its caret', () => {
    const search: HTMLInputElement | null = host.querySelector<HTMLInputElement>('input');
    if (!search) throw new Error('No search field');
    search.focus();
    expect(key(search, 'ArrowLeft').defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(search);
  });
});

describe('CwToolbar overflow', () => {
  /**
   * Constant WIDTH
   *
   * @description
   * Simulated width of each visible button in pixels.
   */
  const WIDTH: number = 100;
  let callbacks: (() => void)[];
  let available: number;
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;

  /* jsdom has no layout: every visible button is 100 px wide, the bar `available` px wide. */
  /**
   * Function visible
   *
   * @description
   * Checks visibility of a control within the fixture hierarchy.
   *
   * @param {HTMLElement} element - Control to inspect.
   * @param {HTMLElement} root - Root of the fixture hierarchy.
   *
   * @returns {boolean} Whether the control is visible within the fixture.
   */
  function visible(element: HTMLElement, root: HTMLElement): boolean {
    for (let node: HTMLElement | null = element; node && node !== root; node = node.parentElement) {
      if (node.style.display === 'none') return false;
    }
    return true;
  }

  beforeEach(async () => {
    callbacks = [];
    available = 450;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        public constructor(callback: () => void) {
          callbacks.push(callback);
        }
        public observe(): void {
          // The test calls the callback itself.
        }
        public disconnect(): void {
          // Nothing to release.
        }
      },
    );

    fixture = TestBed.createComponent(Host);
    host = fixture.nativeElement as HTMLElement;
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const toolbar: HTMLElement | null = host.querySelector<HTMLElement>('[role="toolbar"]');
    if (!toolbar) throw new Error('No toolbar');
    Object.defineProperty(toolbar, 'clientWidth', { get: () => available });
    Object.defineProperty(toolbar, 'scrollWidth', {
      get: () =>
        Array.from(toolbar.querySelectorAll<HTMLElement>('button')).filter((element) =>
          visible(element, toolbar),
        ).length * WIDTH,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  /**
   * Function resize
   *
   * @description
   * Changes the simulated width and invokes resize observers.
   *
   * @param {number} width - Simulated container width in pixels.
   */
  function resize(width: number): void {
    available = width;
    for (const callback of callbacks) callback();
  }

  it('moves the last movable controls into the “More” menu and back', async () => {
    resize(450);
    await fixture.whenStable();

    const toolbar: HTMLElement | null = host.querySelector<HTMLElement>('[role="toolbar"]');
    expect(toolbar?.hasAttribute('data-overflowing')).toBe(true);
    expect(button(host, 'Export').style.display).toBe('none');
    expect(button(host, 'Group').style.display).toBe('none');
    expect(button(host, 'Sort').style.display).toBe('');
    // The separator right before a hidden control hides with it.
    expect(host.querySelector<HTMLElement>('[role="separator"]')?.style.display).toBe('none');
    expect(fixture.componentInstance.counts).toEqual([2]);

    const more: HTMLButtonElement = button(host, 'More options');
    expect(more.getAttribute('aria-haspopup')).toBe('menu');
    more.click();
    await fixture.whenStable();

    const menu: Element | null = document.querySelector('[role="menu"]');
    expect(menu?.getAttribute('aria-label')).toBe('More options');
    const entries: Element[] = Array.from(menu?.querySelectorAll('[role="menuitem"]') ?? []);
    expect(entries.map((entry) => entry.textContent.trim())).toEqual(['Group by', 'Export']);

    (entries[0] as HTMLElement).click();
    await fixture.whenStable();
    expect(fixture.componentInstance.log).toEqual(['group']);

    resize(1000);
    await fixture.whenStable();
    expect(toolbar?.hasAttribute('data-overflowing')).toBe(false);
    expect(button(host, 'Group').style.display).toBe('');
    expect(fixture.componentInstance.counts).toEqual([2, 0]);
  });

  it('wraps its controls instead of moving them into “More” with wrap', async () => {
    fixture.componentInstance.wrap.set(true);
    await fixture.whenStable();
    resize(250);
    await fixture.whenStable();

    const toolbar: HTMLElement | null = host.querySelector<HTMLElement>('[role="toolbar"]');
    expect(toolbar?.hasAttribute('data-overflowing')).toBe(false);
    expect(toolbar?.classList).toContain('flex-wrap');
    // A group wider than the bar shrinks and wraps its own controls.
    expect(toolbar?.classList).toContain('[&_cw-toolbar-group]:shrink');
    expect(toolbar?.classList).toContain('[&_cw-toolbar-group]:flex-wrap');
    expect(button(host, 'Group').style.display).toBe('');
    expect(button(host, 'Export').style.display).toBe('');
  });

  it('shows the controls held in “More” when wrap turns on, without a resize', async () => {
    resize(250);
    await fixture.whenStable();
    expect(button(host, 'Group').style.display).toBe('none');

    fixture.componentInstance.wrap.set(true);
    await fixture.whenStable();

    const toolbar: HTMLElement | null = host.querySelector<HTMLElement>('[role="toolbar"]');
    expect(toolbar?.hasAttribute('data-overflowing')).toBe(false);
    expect(button(host, 'Group').style.display).toBe('');
    expect(button(host, 'Sort').style.display).toBe('');
  });

  it('moves the controls that do not fit into “More” when wrap turns off, without a resize', async () => {
    fixture.componentInstance.wrap.set(true);
    await fixture.whenStable();
    resize(250);
    await fixture.whenStable();
    expect(button(host, 'Group').style.display).toBe('');

    fixture.componentInstance.wrap.set(false);
    await fixture.whenStable();

    const toolbar: HTMLElement | null = host.querySelector<HTMLElement>('[role="toolbar"]');
    expect(toolbar?.hasAttribute('data-overflowing')).toBe(true);
    expect(button(host, 'Group').style.display).toBe('none');
  });

  it('never moves pinned controls', async () => {
    resize(150);
    await fixture.whenStable();
    expect(button(host, 'Filter').style.display).toBe('');
    expect(button(host, 'Create a task').style.display).toBe('');
    expect(button(host, 'Sort').style.display).toBe('none');
    expect(fixture.componentInstance.counts).toEqual([3]);
  });

  it('lets the arrows reach the “More” button once it shows', async () => {
    resize(450);
    await fixture.whenStable();
    const sort: HTMLButtonElement = button(host, 'Sort');
    sort.focus();
    key(sort, 'ArrowRight');
    expect(document.activeElement).toBe(button(host, 'More options'));
  });
});

describe('provideCwToolbarLabels', () => {
  it('replaces the overflow button accessible name', () => {
    TestBed.configureTestingModule({
      providers: [provideCwToolbarLabels({ overflow: 'Other actions' })],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('button[aria-label="Other actions"]'),
    ).not.toBeNull();
  });
});
