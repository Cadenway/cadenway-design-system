import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, type FieldTree } from '@angular/forms/signals';
import { provideCwLocale } from '@cadenway/ui/core';

import { provideCwCalendarLabels } from './calendar.providers';
import { CwCalendar } from './calendar.component';
import type {
  CwCalendarMode,
  CwCalendarSelection,
  CwDateDisabledFn,
  CwWeekday,
} from './calendar.types';

/**
 * Function day
 *
 * @description
 * Finds a day button by its accessible name.
 *
 * @param {HTMLElement} host - Fixture containing the calendar.
 * @param {string} name - Accessible day label.
 * @returns {HTMLButtonElement} Matching day button.
 */
function day(host: HTMLElement, name: string): HTMLButtonElement {
  const found: HTMLButtonElement | null = host.querySelector<HTMLButtonElement>(
    `button[aria-label="${name}"]`,
  );
  if (!found) throw new Error(`No day named ${name}`);
  return found;
}

/**
 * Function button
 *
 * @description
 * Finds a calendar control by its accessible label.
 *
 * @param {HTMLElement} host - Fixture containing the calendar.
 * @param {string} name - Accessible button label.
 * @returns {HTMLButtonElement} Matching button.
 */
function button(host: HTMLElement, name: string): HTMLButtonElement {
  const found: HTMLButtonElement | undefined = Array.from(host.querySelectorAll('button')).find(
    (element: HTMLButtonElement) => element.getAttribute('aria-label') === name,
  );
  if (!found) throw new Error(`No button named ${name}`);
  return found;
}

/**
 * Function grid
 *
 * @description
 * Finds the calendar grid in the fixture.
 *
 * @param {HTMLElement} host - Fixture containing the calendar.
 * @returns {HTMLTableElement} Calendar grid.
 */
function grid(host: HTMLElement): HTMLTableElement {
  const found: HTMLTableElement | null = host.querySelector<HTMLTableElement>('[role="grid"]');
  if (!found) throw new Error('No grid');
  return found;
}

/**
 * Function press
 *
 * @description
 * Dispatches a keyboard event to a calendar element.
 *
 * @param {HTMLElement} target - Element receiving the event.
 * @param {string} key - Keyboard key to dispatch.
 * @param {boolean} shiftKey - Whether Shift is held.
 */
function press(target: HTMLElement, key: string, shiftKey: boolean = false): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true }));
}

/**
 * Component Host
 *
 * @description
 * Hosts a model-driven calendar with configurable selection and display inputs.
 */
@Component({
  imports: [CwCalendar],
  template: `
    <cw-calendar
      [mode]="mode()"
      [(selected)]="selected"
      [(month)]="month"
      [min]="min()"
      [disabledDates]="holidays"
      [showWeekNumbers]="weekNumbers()"
      [captionLayout]="caption()"
    />
  `,
})
class Host {
  // #region Properties
  /**
   * Property mode
   *
   * @description
   * Selection mode used by the fixture.
   *
   * @type {WritableSignal<CwCalendarMode>}
   * @readonly
   */
  public readonly mode: WritableSignal<CwCalendarMode> = signal<CwCalendarMode>('single');

  /**
   * Property selected
   *
   * @description
   * Calendar selection controlled by the fixture.
   *
   * @type {WritableSignal<CwCalendarSelection>}
   * @readonly
   */
  public readonly selected: WritableSignal<CwCalendarSelection> = signal<CwCalendarSelection>(null);

  /**
   * Property month
   *
   * @description
   * Displayed calendar month.
   *
   * @type {WritableSignal<Date | null>}
   * @readonly
   */
  public readonly month: WritableSignal<Date | null> = signal<Date | null>(new Date(2026, 10, 1));

  /**
   * Property min
   *
   * @description
   * Optional earliest selectable day.
   *
   * @type {WritableSignal<Date | undefined>}
   * @readonly
   */
  public readonly min: WritableSignal<Date | undefined> = signal<Date | undefined>(undefined);

  /**
   * Property weekNumbers
   *
   * @description
   * Controls the ISO week-number column.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly weekNumbers: WritableSignal<boolean> = signal(false);

  /**
   * Property caption
   *
   * @description
   * Controls the calendar caption layout.
   *
   * @type {WritableSignal<'label' | 'dropdown'>}
   * @readonly
   */
  public readonly caption: WritableSignal<'label' | 'dropdown'> = signal<'label' | 'dropdown'>(
    'label',
  );
  // Mockup "Réglages de l'instance": 1 and 11 November are public holidays.
  /**
   * Property holidays
   *
   * @description
   * Disables the November holidays used in the fixture.
   *
   * @type {CwDateDisabledFn}
   * @readonly
   */
  public readonly holidays: CwDateDisabledFn = (date: Date) =>
    date.getMonth() === 10 && [1, 11].includes(date.getDate());
  // #endregion
}

describe('CwCalendar', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;
  let component: Host;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('draws a month grid that starts on Monday', () => {
    expect(grid(host).getAttribute('aria-label')).toBe('November 2026');
    const headers: string[] = Array.from(host.querySelectorAll('th')).map(
      (th: HTMLTableCellElement) => th.textContent.trim(),
    );
    expect(headers).toEqual(['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']);
    // 1 November 2026 is a Sunday: the grid opens on Monday 26 October.
    expect(host.querySelector('tbody button')?.getAttribute('aria-label')).toBe('October 26, 2026');
    expect(host.querySelectorAll('tbody tr')).toHaveLength(6);
  });

  it('selects one day in single mode and makes it the tab stop', async () => {
    const target: HTMLButtonElement = day(host, 'November 18, 2026');
    target.click();
    await fixture.whenStable();

    const selected: CwCalendarSelection = component.selected();
    expect(selected instanceof Date && selected.getDate()).toBe(18);
    expect(target.closest('td')?.getAttribute('aria-selected')).toBe('true');
    expect(target.getAttribute('tabindex')).toBe('0');
    expect(day(host, 'November 17, 2026').getAttribute('tabindex')).toBe('-1');
  });

  it('selects a range: start, then end, the days between are selected too', async () => {
    component.mode.set('range');
    await fixture.whenStable();

    day(host, 'November 27, 2026').click();
    await fixture.whenStable();
    expect(component.selected()).toEqual({ start: new Date(2026, 10, 27), end: null });

    // An earlier second pick becomes the start.
    day(host, 'November 16, 2026').click();
    await fixture.whenStable();
    expect(component.selected()).toEqual({
      start: new Date(2026, 10, 16),
      end: new Date(2026, 10, 27),
    });
    expect(day(host, 'November 20, 2026').closest('td')?.getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(day(host, 'November 20, 2026').hasAttribute('data-range-middle')).toBe(true);
    expect(day(host, 'November 28, 2026').closest('td')?.getAttribute('aria-selected')).toBe(
      'false',
    );
  });

  it('disables the holidays and the days before min', async () => {
    component.min.set(new Date(2026, 10, 5));
    await fixture.whenStable();

    expect(day(host, 'November 11, 2026').disabled).toBe(true);
    expect(day(host, 'November 4, 2026').disabled).toBe(true);
    expect(day(host, 'November 5, 2026').disabled).toBe(false);
    expect(button(host, 'Previous month').disabled).toBe(true);
  });

  it('moves between months with the header buttons', async () => {
    button(host, 'Next month').click();
    await fixture.whenStable();

    expect(component.month()?.getMonth()).toBe(11);
    expect(grid(host).getAttribute('aria-label')).toBe('December 2026');
  });

  it('moves the focus with the arrows, Home, End and the page keys', async () => {
    day(host, 'November 18, 2026').click();
    await fixture.whenStable();
    day(host, 'November 18, 2026').focus();

    press(document.activeElement as HTMLElement, 'ArrowRight');
    await fixture.whenStable();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('November 19, 2026');

    press(document.activeElement as HTMLElement, 'ArrowUp');
    await fixture.whenStable();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('November 12, 2026');

    // The arrows skip the disabled 11 November.
    press(document.activeElement as HTMLElement, 'ArrowLeft');
    await fixture.whenStable();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('November 10, 2026');

    press(document.activeElement as HTMLElement, 'Home');
    await fixture.whenStable();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('November 9, 2026');

    press(document.activeElement as HTMLElement, 'End');
    await fixture.whenStable();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('November 15, 2026');

    press(document.activeElement as HTMLElement, 'PageDown');
    await fixture.whenStable();
    expect(grid(host).getAttribute('aria-label')).toBe('December 2026');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('December 15, 2026');

    press(document.activeElement as HTMLElement, 'PageUp', true);
    await fixture.whenStable();
    expect(grid(host).getAttribute('aria-label')).toBe('December 2025');
  });

  it('shows ISO week numbers and the month and year lists', async () => {
    component.weekNumbers.set(true);
    component.caption.set('dropdown');
    await fixture.whenStable();

    const weeks: (string | undefined)[] = Array.from(host.querySelectorAll('tbody tr')).map(
      (row: Element) => row.querySelector('td')?.textContent.trim(),
    );
    expect(weeks).toEqual(['44', '45', '46', '47', '48', '49']);

    const year: HTMLSelectElement | null = host.querySelector<HTMLSelectElement>(
      'select[aria-label="Year"]',
    );
    if (!year) throw new Error('No year list');
    year.value = '2027';
    year.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(grid(host).getAttribute('aria-label')).toBe('November 2027');
  });

  it('is the value accessor of a reactive form control', async () => {
    /**
     * Component ReactiveHost
     *
     * @description
     * Hosts a calendar bound to a reactive form control.
     */
    @Component({
      imports: [CwCalendar, ReactiveFormsModule],
      template: `<cw-calendar [formControl]="due" />`,
    })
    class ReactiveHost {
      // #region Properties
      /**
       * Property due
       *
       * @description
       * Form control bound to the selected date.
       *
       * @type {FormControl<Date | null>}
       * @readonly
       */
      public readonly due: FormControl<Date | null> = new FormControl<Date | null>(
        new Date(2026, 10, 18),
      );
      // #endregion
    }

    const reactive: ComponentFixture<ReactiveHost> = TestBed.createComponent(ReactiveHost);
    reactive.autoDetectChanges();
    await reactive.whenStable();
    const element: HTMLElement = reactive.nativeElement as HTMLElement;

    expect(day(element, 'November 18, 2026').closest('td')?.getAttribute('aria-selected')).toBe(
      'true',
    );
    day(element, 'November 20, 2026').click();
    await reactive.whenStable();
    expect(reactive.componentInstance.due.value?.getDate()).toBe(20);

    reactive.componentInstance.due.disable();
    await reactive.whenStable();
    expect(day(element, 'November 20, 2026').disabled).toBe(true);
  });

  it('is a Signal Forms value control', async () => {
    /**
     * Component SignalHost
     *
     * @description
     * Hosts a calendar bound to a Signal Forms field.
     */
    @Component({
      imports: [CwCalendar, FormField],
      template: `<cw-calendar [formField]="sprint.start" />`,
    })
    class SignalHost {
      // #region Properties
      /**
       * Property model
       *
       * @description
       * Model containing the selected start date.
       *
       * @type {WritableSignal<{ start: CwCalendarSelection }>}
       * @readonly
       */
      public readonly model: WritableSignal<{ start: CwCalendarSelection }> = signal<{
        start: CwCalendarSelection;
      }>({
        start: new Date(2026, 10, 16),
      });

      /**
       * Property sprint
       *
       * @description
       * Signal Forms field tree derived from the model.
       *
       * @type {FieldTree<{ start: CwCalendarSelection }>}
       * @readonly
       */
      public readonly sprint: FieldTree<{ start: CwCalendarSelection }> = form(this.model);
      // #endregion
    }

    const signalFixture: ComponentFixture<SignalHost> = TestBed.createComponent(SignalHost);
    signalFixture.autoDetectChanges();
    await signalFixture.whenStable();
    const element: HTMLElement = signalFixture.nativeElement as HTMLElement;

    expect(day(element, 'November 16, 2026').closest('td')?.getAttribute('aria-selected')).toBe(
      'true',
    );
    day(element, 'November 23, 2026').click();
    await signalFixture.whenStable();
    const start: CwCalendarSelection = signalFixture.componentInstance.model().start;
    expect(start instanceof Date && start.getDate()).toBe(23);
  });
});

describe('provideCwLocale', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideCwLocale('de-DE')] });
  });

  it('formats the calendar grid, days and weekdays in the provided locale', () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(grid(host).getAttribute('aria-label')).toBe('November 2026');
    expect(day(host, '18. November 2026')).toBeTruthy();
    expect(
      Array.from(grid(host).querySelectorAll('th')).map((header) => header.textContent.trim()),
    ).toEqual(['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']);
  });

  it('gives the explicit locale input precedence over the provider', () => {
    const fixture: ComponentFixture<CwCalendar> = TestBed.createComponent(CwCalendar);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('month', new Date(2026, 10, 1));
    fixture.detectChanges();

    expect(day(fixture.nativeElement as HTMLElement, 'November 18, 2026')).toBeTruthy();
  });
});

/**
 * Function startingOn
 *
 * @description
 * Renders a bare calendar on a month with its week starting on the given day.
 *
 * @param {CwWeekday} weekStartsOn - First day of the week.
 * @param {Date} month - Month shown.
 * @returns {Promise<ComponentFixture<CwCalendar>>} Stable fixture of the calendar.
 */
async function startingOn(
  weekStartsOn: CwWeekday,
  month: Date,
): Promise<ComponentFixture<CwCalendar>> {
  const fixture: ComponentFixture<CwCalendar> = TestBed.createComponent(CwCalendar);
  fixture.componentRef.setInput('weekStartsOn', weekStartsOn);
  fixture.componentRef.setInput('month', month);
  fixture.autoDetectChanges();
  await fixture.whenStable();
  return fixture;
}

/**
 * Function headers
 *
 * @description
 * Reads the column headers of the calendar grid in order.
 *
 * @param {HTMLElement} host - Fixture containing the calendar.
 * @returns {string[]} Header texts.
 */
function headers(host: HTMLElement): string[] {
  return Array.from(grid(host).querySelectorAll('th')).map((th: HTMLTableCellElement) =>
    th.textContent.trim(),
  );
}

/**
 * Function visibleDays
 *
 * @description
 * Reads the accessible names of the first and last day of the grid.
 *
 * @param {HTMLElement} host - Fixture containing the calendar.
 * @returns {(string | null | undefined)[]} Names of the first and last visible days.
 */
function visibleDays(host: HTMLElement): (string | null | undefined)[] {
  const days: HTMLButtonElement[] = Array.from(
    grid(host).querySelectorAll<HTMLButtonElement>('tbody button'),
  );
  return [days.at(0)?.getAttribute('aria-label'), days.at(-1)?.getAttribute('aria-label')];
}

describe('CwCalendar weekStartsOn', () => {
  it('starts the grid and the headers on Saturday', async () => {
    const fixture: ComponentFixture<CwCalendar> = await startingOn(6, new Date(2026, 10, 1));
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(headers(host)).toEqual(['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr']);
    // 1 November 2026 is a Sunday: one leading day, Saturday 31 October; six rows end on a Friday.
    expect(visibleDays(host)).toEqual(['October 31, 2026', 'December 11, 2026']);
    expect(grid(host).querySelectorAll('tbody tr')).toHaveLength(6);
    const firstRow: (string | null)[] = Array.from(
      grid(host).querySelectorAll('tbody tr:first-child button'),
    ).map((button: Element) => button.getAttribute('aria-label'));
    expect(firstRow).toEqual([
      'October 31, 2026',
      'November 1, 2026',
      'November 2, 2026',
      'November 3, 2026',
      'November 4, 2026',
      'November 5, 2026',
      'November 6, 2026',
    ]);
  });

  it('opens on the first of the month when it falls on the first day of the week', async () => {
    // 1 August 2026 is a Saturday: no leading day with a Saturday start, five with Monday.
    const saturday: ComponentFixture<CwCalendar> = await startingOn(6, new Date(2026, 7, 1));
    expect(visibleDays(saturday.nativeElement as HTMLElement)).toEqual([
      'August 1, 2026',
      'September 11, 2026',
    ]);

    const monday: ComponentFixture<CwCalendar> = await startingOn(1, new Date(2026, 7, 1));
    expect(visibleDays(monday.nativeElement as HTMLElement)).toEqual([
      'July 27, 2026',
      'September 6, 2026',
    ]);
  });

  it('starts the grid and the headers on Sunday', async () => {
    const fixture: ComponentFixture<CwCalendar> = await startingOn(0, new Date(2026, 10, 1));
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(headers(host)).toEqual(['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']);
    expect(visibleDays(host)).toEqual(['November 1, 2026', 'December 12, 2026']);
  });

  it('names each row by the ISO week holding most of its days', async () => {
    const saturday: ComponentFixture<CwCalendar> = await startingOn(6, new Date(2026, 10, 1));
    saturday.componentRef.setInput('showWeekNumbers', true);
    await saturday.whenStable();
    const weeks: (fixture: ComponentFixture<CwCalendar>) => (string | undefined)[] = (
      fixture: ComponentFixture<CwCalendar>,
    ) =>
      Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr')).map(
        (row: Element) => row.querySelector('td')?.textContent.trim(),
      );
    // Saturday 31 October to Friday 6 November: five days in week 45.
    expect(weeks(saturday)).toEqual(['45', '46', '47', '48', '49', '50']);

    // Thursday 29 October to Wednesday 4 November: four days in week 44, three in week 45.
    const thursday: ComponentFixture<CwCalendar> = await startingOn(4, new Date(2026, 10, 1));
    thursday.componentRef.setInput('showWeekNumbers', true);
    await thursday.whenStable();
    expect(weeks(thursday)).toEqual(['44', '45', '46', '47', '48', '49']);
  });

  it('moves the keyboard focus through Saturday-first weeks and across months', async () => {
    const fixture: ComponentFixture<CwCalendar> = await startingOn(6, new Date(2026, 10, 1));
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    day(host, 'November 18, 2026').click();
    await fixture.whenStable();
    day(host, 'November 18, 2026').focus();
    const focused: () => string | null | undefined = () =>
      document.activeElement?.getAttribute('aria-label');

    press(document.activeElement as HTMLElement, 'Home');
    await fixture.whenStable();
    expect(focused()).toBe('November 14, 2026');

    press(document.activeElement as HTMLElement, 'End');
    await fixture.whenStable();
    expect(focused()).toBe('November 20, 2026');

    press(document.activeElement as HTMLElement, 'ArrowDown');
    await fixture.whenStable();
    expect(focused()).toBe('November 27, 2026');

    press(document.activeElement as HTMLElement, 'ArrowDown');
    await fixture.whenStable();
    expect(focused()).toBe('December 4, 2026');
    expect(grid(host).getAttribute('aria-label')).toBe('December 2026');
    // 1 December 2026 is a Tuesday: the grid opens on Saturday 28 November.
    expect(visibleDays(host)[0]).toBe('November 28, 2026');

    press(document.activeElement as HTMLElement, 'ArrowUp');
    await fixture.whenStable();
    expect(focused()).toBe('November 27, 2026');
    expect(grid(host).getAttribute('aria-label')).toBe('November 2026');
  });
});

describe('provideCwCalendarLabels', () => {
  it('replaces the default texts below its injector', async () => {
    TestBed.configureTestingModule({
      providers: [provideCwCalendarLabels({ previousMonth: 'Earlier month' })],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    expect(button(fixture.nativeElement as HTMLElement, 'Earlier month')).toBeTruthy();
    expect(() => button(fixture.nativeElement as HTMLElement, 'Previous month')).toThrow();
    fixture.destroy();
  });
});

describe('CwCalendar initialFocus', () => {
  /**
   * Function marked
   *
   * @description
   * Lists the names of the days an overlay would focus first (`[cdkFocusInitial]`).
   *
   * @param {ComponentFixture<CwCalendar>} fixture - Rendered calendar.
   * @returns {(string | null)[]} Accessible names of the marked days.
   */
  function marked(fixture: ComponentFixture<CwCalendar>): (string | null)[] {
    return Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('[cdkFocusInitial]'),
      (element: Element) => element.getAttribute('aria-label'),
    );
  }

  it('marks the picked day, else today, as the initial focus of its overlay', async () => {
    const fixture: ComponentFixture<CwCalendar> = TestBed.createComponent(CwCalendar);
    fixture.componentRef.setInput('selected', new Date(2026, 10, 18));
    fixture.autoDetectChanges();
    await fixture.whenStable();
    expect(marked(fixture)).toEqual([]);

    fixture.componentRef.setInput('initialFocus', true);
    await fixture.whenStable();
    expect(marked(fixture)).toEqual(['November 18, 2026']);

    fixture.componentRef.setInput('selected', null);
    await fixture.whenStable();
    expect(marked(fixture)).toEqual([
      (fixture.nativeElement as HTMLElement)
        .querySelector('[aria-current="date"]')
        ?.getAttribute('aria-label') ?? null,
    ]);
  });
});
