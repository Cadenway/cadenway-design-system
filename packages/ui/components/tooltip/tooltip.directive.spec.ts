import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { provideCwTooltip } from './tooltip.providers';
import { CwTooltip } from './tooltip.directive';

/**
 * Component Host
 *
 * @description
 * Exercises tooltip content, delays and focus interactions.
 */
@Component({
  imports: [CwTooltip],
  template: `
    <button
      type="button"
      aria-label="Create a task"
      cwTooltip="Create a task"
      [cwTooltipShortcut]="['C']"
    >
      +
    </button>
    <button type="button" aria-label="Search" cwTooltip="Search" aria-describedby="search-hint">
      R
    </button>
    <span id="search-hint">Ctrl K</span>
    <button type="button" cwTooltip="Copy link" [cwTooltipOpenDelay]="200">Copy</button>
    <button type="button" cwTooltip="Hidden" [cwTooltipDisabled]="hidden()">Visible</button>
    <button type="button" [cwTooltip]="due" [cwTooltipArrow]="false">Due date</button>
    <ng-template #due><strong>Thursday, November 12, 2026</strong>, 6:00 PM</ng-template>
  `,
})
class Host {
  // #region Properties
  /**
   * Property hidden
   * @readonly
   *
   * @description
   * Whether the example tooltip is disabled.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly hidden: WritableSignal<boolean> = signal(true);
  // #endregion
}

/**
 * Function button
 *
 * @description
 * Finds a trigger button by its accessible name or text.
 *
 * @param {HTMLElement} host - Container holding the trigger.
 * @param {string} name - Expected accessible name or text.
 *
 * @returns {HTMLButtonElement} Matching button element.
 */
function button(host: HTMLElement, name: string): HTMLButtonElement {
  const found: HTMLButtonElement | undefined = Array.from(host.querySelectorAll('button')).find(
    (element) => (element.getAttribute('aria-label') ?? element.textContent.trim()) === name,
  );
  if (!found) throw new Error(`No button named ${name}`);
  return found;
}

/**
 * Function tooltips
 *
 * @description
 * Returns all rendered tooltip bubbles.
 *
 * @returns {HTMLElement[]} Tooltip elements currently rendered in the document.
 */
function tooltips(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[role="tooltip"]'));
}

/**
 * Function tooltip
 *
 * @description
 * Finds a tooltip containing the requested text.
 *
 * @param {string} text - Text expected within the tooltip.
 *
 * @returns {HTMLElement | undefined} Matching tooltip, or undefined when absent.
 */
function tooltip(text: string): HTMLElement | undefined {
  return tooltips().find((element) => element.textContent.includes(text));
}

/**
 * Function hover
 *
 * @description
 * Dispatches a pointer-enter event.
 *
 * @param {HTMLElement} element - Trigger receiving the pointer-enter event.
 */
function hover(element: HTMLElement): void {
  element.dispatchEvent(new MouseEvent('pointerenter'));
}

/**
 * Function leave
 *
 * @description
 * Dispatches a pointer-leave event.
 *
 * @param {HTMLElement} element - Trigger receiving the pointer-leave event.
 */
function leave(element: HTMLElement): void {
  element.dispatchEvent(new MouseEvent('pointerleave'));
}

/**
 * Function focusWithKeyboard
 *
 * @description
 * Focuses a trigger using a keyboard focus origin.
 *
 * @param {HTMLElement} element - Trigger to focus after a keyboard event.
 */
function focusWithKeyboard(element: HTMLElement): void {
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
  element.focus();
}

describe('CwTooltip', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;

  /**
   * Function render
   *
   * @description
   * Runs change detection for the test application.
   */
  function render(): void {
    TestBed.tick();
  }

  beforeEach(() => {
    vi.useFakeTimers();
    fixture = TestBed.createComponent(Host);
    host = fixture.nativeElement as HTMLElement;
    render();
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
  });

  it('opens after 700 ms of hover and describes its trigger without naming it', () => {
    const create: HTMLButtonElement = button(host, 'Create a task');
    hover(create);
    vi.advanceTimersByTime(699);
    render();
    expect(tooltips()).toHaveLength(0);

    vi.advanceTimersByTime(1);
    render();
    const bubble: HTMLElement | undefined = tooltip('Create a task');
    expect(bubble?.dataset['state']).toBe('delayed-open');
    expect(create.getAttribute('aria-describedby')).toBe(bubble?.id);
    expect(create.getAttribute('aria-label')).toBe('Create a task');
  });

  it('shows the shortcut as keys', () => {
    hover(button(host, 'Create a task'));
    vi.advanceTimersByTime(700);
    render();

    const keys: HTMLElement[] = Array.from(tooltip('Create a task')?.querySelectorAll('kbd') ?? []);
    expect(keys.map((key) => key.textContent.trim())).toEqual(['C']);
  });

  it('closes when the pointer leaves and restores the other descriptions', () => {
    const search: HTMLButtonElement = button(host, 'Search');
    hover(search);
    vi.advanceTimersByTime(700);
    render();
    const bubble: HTMLElement | undefined = tooltip('Search');
    expect(search.getAttribute('aria-describedby')).toBe(`search-hint ${bubble?.id ?? ''}`);

    leave(search);
    vi.advanceTimersByTime(100);
    render();
    expect(tooltips()).toHaveLength(0);
    expect(search.getAttribute('aria-describedby')).toBe('search-hint');
  });

  it('stays open while the pointer moves onto the bubble', () => {
    const create: HTMLButtonElement = button(host, 'Create a task');
    hover(create);
    vi.advanceTimersByTime(700);
    render();
    const bubble: HTMLElement | undefined = tooltip('Create a task');
    const pane: HTMLElement | null | undefined = bubble?.parentElement;
    if (!pane) throw new Error('No overlay pane');

    leave(create);
    hover(pane);
    vi.advanceTimersByTime(500);
    render();
    expect(tooltip('Create a task')).toBeDefined();

    leave(pane);
    vi.advanceTimersByTime(100);
    render();
    expect(tooltips()).toHaveLength(0);
  });

  it('opens at once on keyboard focus and closes on Escape, the focus staying', () => {
    const create: HTMLButtonElement = button(host, 'Create a task');
    focusWithKeyboard(create);
    render();
    expect(tooltip('Create a task')?.dataset['state']).toBe('instant-open');

    create.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    render();
    expect(tooltips()).toHaveLength(0);
    expect(document.activeElement).toBe(create);
  });

  it('does not open on a programmatic focus and closes on blur', () => {
    const create: HTMLButtonElement = button(host, 'Create a task');
    create.focus();
    render();
    expect(tooltips()).toHaveLength(0);

    create.blur();
    focusWithKeyboard(create);
    render();
    expect(tooltips()).toHaveLength(1);
    create.blur();
    render();
    expect(tooltips()).toHaveLength(0);
  });

  it('closes on a press of the trigger', () => {
    const create: HTMLButtonElement = button(host, 'Create a task');
    hover(create);
    vi.advanceTimersByTime(700);
    render();

    create.dispatchEvent(new MouseEvent('pointerdown'));
    render();
    expect(tooltips()).toHaveLength(0);
  });

  it('keeps one bubble open and skips the delay within 300 ms of the previous one', () => {
    const create: HTMLButtonElement = button(host, 'Create a task');
    const search: HTMLButtonElement = button(host, 'Search');
    hover(create);
    vi.advanceTimersByTime(700);
    render();

    leave(create);
    hover(search);
    render();
    expect(tooltips().map((element) => element.textContent.trim())).toEqual(['Search']);
    expect(tooltip('Search')?.dataset['state']).toBe('instant-open');

    leave(search);
    vi.advanceTimersByTime(100 + 300);
    render();
    hover(create);
    render();
    expect(tooltips()).toHaveLength(0);
  });

  it('takes the open delay of its trigger', () => {
    hover(button(host, 'Copy'));
    vi.advanceTimersByTime(200);
    render();
    expect(tooltip('Copy link')).toBeDefined();
  });

  it('shows nothing while disabled', () => {
    const visible: HTMLButtonElement = button(host, 'Visible');
    hover(visible);
    vi.advanceTimersByTime(700);
    render();
    expect(tooltips()).toHaveLength(0);

    fixture.componentInstance.hidden.set(false);
    render();
    leave(visible);
    hover(visible);
    vi.advanceTimersByTime(700);
    render();
    expect(tooltip('Hidden')).toBeDefined();
  });
});

describe('CwTooltip with a template', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the template in the bubble', () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    TestBed.tick();

    hover(button(fixture.nativeElement as HTMLElement, 'Due date'));
    vi.advanceTimersByTime(700);
    TestBed.tick();
    expect(tooltip('Thursday, November 12, 2026')?.querySelector('strong')?.textContent).toBe(
      'Thursday, November 12, 2026',
    );
    fixture.destroy();
  });
});

describe('provideCwTooltip', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('sets the open delay of every tooltip below it', () => {
    TestBed.configureTestingModule({ providers: [provideCwTooltip({ openDelay: 400 })] });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    TestBed.tick();

    hover(button(fixture.nativeElement as HTMLElement, 'Create a task'));
    vi.advanceTimersByTime(400);
    TestBed.tick();
    expect(tooltip('Create a task')).toBeDefined();
    fixture.destroy();
  });
});
