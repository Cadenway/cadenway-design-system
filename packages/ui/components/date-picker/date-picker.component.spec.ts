import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, type FieldTree } from '@angular/forms/signals';
import type { CwCalendarMode, CwWeekStart } from '@cadenway/ui/components/calendar';
import { provideCwLocale } from '@cadenway/ui/core';

import { provideCwDatePickerLabels } from './date-picker.providers';
import { CwDatePicker } from './date-picker.component';
import { CwDatePickerTrigger } from './date-picker-trigger/date-picker-trigger.directive';
import type { CwDatePickerValue, CwDatePickerVariant, CwDatePreset } from './date-picker.types';

/**
 * Function named
 *
 * @description
 * Finds a fixture element by accessible label or text.
 *
 * @param {ParentNode} root - Root containing candidate elements.
 * @param {string} name - Accessible label or text to match.
 * @param {string} selector - CSS selector used to find candidates.
 * @returns {HTMLElement} Matching fixture element.
 */
function named(root: ParentNode, name: string, selector: string = 'button'): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    root.querySelectorAll<HTMLElement>(selector),
  ).find(
    (element: HTMLElement) =>
      element.getAttribute('aria-label') === name || element.textContent.trim() === name,
  );
  if (!found) throw new Error(`No ${selector} named ${name}`);
  return found;
}

/* A preset is named by its label and the date it shows (“Tomorrow Thu, Nov 19”). */
/**
 * Function preset
 *
 * @description
 * Finds a preset by the start of its displayed text.
 *
 * @param {HTMLElement} panel - Dialog containing the preset.
 * @param {string} label - Displayed preset label.
 * @returns {HTMLElement} Matching preset button.
 */
function preset(panel: HTMLElement, label: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    panel.querySelectorAll<HTMLElement>('button[aria-pressed]'),
  ).find((button: HTMLElement) => button.textContent.trim().startsWith(label));
  if (!found) throw new Error(`No preset ${label}`);
  return found;
}

/**
 * Function dialog
 *
 * @description
 * Finds the open date-picker dialog.
 * @returns {HTMLElement | null} Open dialog, or null when absent.
 */
function dialog(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[role="dialog"]');
}

/**
 * Function press
 *
 * @description
 * Dispatches a keyboard event to a fixture element.
 *
 * @param {Element} target - Element receiving the keyboard event.
 * @param {string} key - Keyboard key to dispatch.
 */
function press(target: Element, key: string): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
}

/**
 * Component Host
 *
 * @description
 * Hosts a model-driven date picker with configurable options.
 */
@Component({
  imports: [CwDatePicker],
  template: `
    <cw-date-picker
      ariaLabel="Due date"
      [variant]="variant()"
      [mode]="mode()"
      [presets]="presets"
      [withTime]="withTime()"
      [weekStartsOn]="weekStartsOn()"
      [(value)]="value"
      [(open)]="open"
    />
  `,
})
class Host {
  // #region Properties
  /**
   * Property variant
   *
   * @description
   * Trigger variant controlled by the fixture.
   *
   * @type {WritableSignal<CwDatePickerVariant>}
   * @readonly
   */
  public readonly variant: WritableSignal<CwDatePickerVariant> =
    signal<CwDatePickerVariant>('button');

  /**
   * Property mode
   *
   * @description
   * Calendar selection mode controlled by the fixture.
   *
   * @type {WritableSignal<CwCalendarMode>}
   * @readonly
   */
  public readonly mode: WritableSignal<CwCalendarMode> = signal<CwCalendarMode>('single');

  /**
   * Property withTime
   *
   * @description
   * Whether the fixture displays the time control.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly withTime: WritableSignal<boolean> = signal(false);

  /**
   * Property weekStartsOn
   *
   * @description
   * First day of the week of the panel's calendar; Monday, the default, unless a test changes it.
   *
   * @type {WritableSignal<CwWeekStart>}
   * @readonly
   */
  public readonly weekStartsOn: WritableSignal<CwWeekStart> = signal<CwWeekStart>(1);

  /**
   * Property value
   *
   * @description
   * Selected date or range controlled by the fixture.
   *
   * @type {WritableSignal<CwDatePickerValue>}
   * @readonly
   */
  public readonly value: WritableSignal<CwDatePickerValue> = signal<CwDatePickerValue>(null);

  /**
   * Property open
   *
   * @description
   * Whether the picker panel is open.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly open: WritableSignal<boolean> = signal(false);

  /**
   * Property presets
   *
   * @description
   * Consumer-computed shortcuts from the mockup's QUICK_DATES.
   *
   * @type {CwDatePreset[]}
   * @readonly
   */
  public readonly presets: CwDatePreset[] = [
    { label: 'Tomorrow', date: new Date(2026, 10, 19) },
    { label: 'End of sprint', date: new Date(2026, 10, 27) },
    { label: 'No due date', date: null },
  ];
  // #endregion
}

describe('CwDatePicker', () => {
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

  it('shows the placeholder and announces a dialog popup', () => {
    const trigger: HTMLElement = named(host, 'Due date, Pick a date');
    expect(trigger.textContent.trim()).toBe('Pick a date');
    expect(trigger.hasAttribute('data-placeholder')).toBe(true);
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('opens on the picked day, picks a day, closes and gives the focus back', async () => {
    component.value.set(new Date(2026, 10, 18));
    await fixture.whenStable();
    const trigger: HTMLElement = named(host, 'Due date, Wed, Nov 18, 2026');
    expect(trigger.textContent.trim()).toBe('Wed, Nov 18, 2026');

    trigger.click();
    await fixture.whenStable();
    const panel: HTMLElement | null = dialog();
    expect(panel?.getAttribute('aria-label')).toBe('Pick a date');
    expect(component.open()).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('November 18, 2026');

    if (!panel) throw new Error('No panel');
    named(panel, 'November 20, 2026').click();
    await fixture.whenStable();

    expect((component.value() as Date).getDate()).toBe(20);
    expect(dialog()).toBeNull();
    expect(component.open()).toBe(false);
    expect(document.activeElement).toBe(named(host, 'Due date, Fri, Nov 20, 2026'));
  });

  it('starts the weeks of its calendar on Monday, or on the day given', async () => {
    component.value.set(new Date(2026, 10, 18));
    component.open.set(true);
    await fixture.whenStable();
    const headers: () => string[] = () =>
      Array.from(dialog()?.querySelectorAll('[role="grid"] th') ?? []).map((th) =>
        th.textContent.trim(),
      );
    expect(headers()).toEqual(['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']);

    component.weekStartsOn.set(6);
    await fixture.whenStable();
    expect(headers()).toEqual(['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr']);
    const panel: HTMLElement | null = dialog();
    if (!panel) throw new Error('No panel');
    expect(panel.querySelector('[role="grid"] tbody button')?.getAttribute('aria-label')).toBe(
      'October 31, 2026',
    );
  });

  it('opens with ArrowDown and closes on Escape without changing the value', async () => {
    const trigger: HTMLElement = named(host, 'Due date, Pick a date');
    press(trigger, 'ArrowDown');
    await fixture.whenStable();
    expect(dialog()).not.toBeNull();

    press(document.activeElement ?? document.body, 'Escape');
    await fixture.whenStable();
    expect(dialog()).toBeNull();
    expect(component.value()).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('picks a preset, checks the current one and clears with “No due date” or “Clear”', async () => {
    component.open.set(true);
    await fixture.whenStable();
    const panel: HTMLElement | null = dialog();
    if (!panel) throw new Error('No panel');
    expect(preset(panel, 'No due date').getAttribute('aria-pressed')).toBe('true');
    expect(preset(panel, 'Tomorrow').textContent).toContain('Thu, Nov 19');

    preset(panel, 'Tomorrow').click();
    await fixture.whenStable();
    expect((component.value() as Date).getDate()).toBe(19);

    named(host, 'Due date, Thu, Nov 19, 2026').click();
    await fixture.whenStable();
    const reopened: HTMLElement | null = dialog();
    if (!reopened) throw new Error('No panel');
    expect(preset(reopened, 'Tomorrow').getAttribute('aria-pressed')).toBe('true');

    named(reopened, 'Clear').click();
    await fixture.whenStable();
    expect(component.value()).toBeNull();
  });

  it('keeps the panel open until the end of a range', async () => {
    component.mode.set('range');
    component.open.set(true);
    await fixture.whenStable();
    const panel: HTMLElement | null = dialog();
    if (!panel) throw new Error('No panel');
    // No preset in range mode.
    expect(panel.querySelector('button[aria-pressed]')).toBeNull();

    const month: string | null | undefined = panel
      .querySelector('[role="grid"]')
      ?.getAttribute('aria-label');
    const year: number = Number(month?.split(' ')[1]);
    const name: string = month?.split(' ')[0] ?? '';
    named(panel, `${name} 16, ${String(year)}`).click();
    await fixture.whenStable();
    expect(dialog()).not.toBeNull();
    expect(component.value()).toBeNull();

    named(panel, `${name} 27, ${String(year)}`).click();
    await fixture.whenStable();
    expect(dialog()).toBeNull();
    const value: CwDatePickerValue = component.value();
    expect(value && !(value instanceof Date) && value.end.getDate()).toBe(27);
    // Date Picker sheet, variants: “Nov 16 → Nov 27, 2026”.
    expect(host.querySelector('button[aria-haspopup="dialog"]')?.textContent).toMatch(
      /^\s*\S+ 16 → \S+ 27, \d{4}\s*$/,
    );
  });

  it('adds a time to the date', async () => {
    component.withTime.set(true);
    component.value.set(new Date(2026, 10, 18));
    component.open.set(true);
    await fixture.whenStable();
    const panel: HTMLElement | null = dialog();
    if (!panel) throw new Error('No panel');

    named(panel, 'Add a time').click();
    await fixture.whenStable();
    const time: HTMLInputElement | null = panel.querySelector<HTMLInputElement>(
      'input[aria-label="Time"]',
    );
    if (!time) throw new Error('No time field');
    time.value = '14:30';
    time.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    const value: Date = component.value() as Date;
    expect([value.getDate(), value.getHours(), value.getMinutes()]).toEqual([18, 14, 30]);
  });

  it('parses a typed date and flags an invalid one', async () => {
    component.variant.set('input');
    await fixture.whenStable();
    const field: HTMLInputElement = named(
      host,
      'Due date (mm/dd/yyyy)',
      'input',
    ) as HTMLInputElement;

    field.value = '11/18/2026';
    field.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect((component.value() as Date).getMonth()).toBe(10);
    expect(field.hasAttribute('aria-invalid')).toBe(false);

    field.value = '02/31/2026';
    field.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(field.getAttribute('aria-invalid')).toBe('true');

    named(host, 'Open calendar').click();
    await fixture.whenStable();
    expect(dialog()).not.toBeNull();
  });

  it('is the value accessor of a reactive form control', async () => {
    /**
     * Component ReactiveHost
     *
     * @description
     * Hosts a date picker bound to a reactive form control.
     */
    @Component({
      imports: [CwDatePicker, ReactiveFormsModule],
      template: `<cw-date-picker ariaLabel="Start" [formControl]="start" />`,
    })
    class ReactiveHost {
      // #region Properties
      /**
       * Property start
       *
       * @description
       * Reactive form control bound to the selected date.
       *
       * @type {FormControl<Date | null>}
       * @readonly
       */
      public readonly start: FormControl<Date | null> = new FormControl<Date | null>(
        new Date(2026, 10, 16),
      );
      // #endregion
    }

    const reactive: ComponentFixture<ReactiveHost> = TestBed.createComponent(ReactiveHost);
    reactive.autoDetectChanges();
    await reactive.whenStable();
    const element: HTMLElement = reactive.nativeElement as HTMLElement;
    const trigger: HTMLElement = named(element, 'Start, Mon, Nov 16, 2026');

    trigger.click();
    await reactive.whenStable();
    const panel: HTMLElement | null = dialog();
    if (!panel) throw new Error('No panel');
    named(panel, 'November 17, 2026').click();
    await reactive.whenStable();
    expect(reactive.componentInstance.start.value?.getDate()).toBe(17);

    reactive.componentInstance.start.disable();
    await reactive.whenStable();
    expect((named(element, 'Start, Tue, Nov 17, 2026') as HTMLButtonElement).disabled).toBe(true);
  });

  it('is a Signal Forms value control', async () => {
    /**
     * Component SignalHost
     *
     * @description
     * Hosts a date picker bound to a Signal Forms field.
     */
    @Component({
      imports: [CwDatePicker, FormField],
      template: `<cw-date-picker ariaLabel="Due date" [formField]="task.due" />`,
    })
    class SignalHost {
      // #region Properties
      /**
       * Property model
       *
       * @description
       * Model containing the selected due date.
       *
       * @type {WritableSignal<{ due: CwDatePickerValue; }>}
       * @readonly
       */
      public readonly model: WritableSignal<{ due: CwDatePickerValue }> = signal<{
        due: CwDatePickerValue;
      }>({ due: new Date(2026, 10, 18) });

      /**
       * Property task
       *
       * @description
       * Signal Forms field tree derived from the model.
       *
       * @type {FieldTree<{ due: CwDatePickerValue }>}
       * @readonly
       */
      public readonly task: FieldTree<{ due: CwDatePickerValue }> = form(this.model);
      // #endregion
    }

    const signalFixture: ComponentFixture<SignalHost> = TestBed.createComponent(SignalHost);
    signalFixture.autoDetectChanges();
    await signalFixture.whenStable();
    const element: HTMLElement = signalFixture.nativeElement as HTMLElement;

    named(element, 'Due date, Wed, Nov 18, 2026').click();
    await signalFixture.whenStable();
    const panel: HTMLElement | null = dialog();
    if (!panel) throw new Error('No panel');
    named(panel, 'Clear').click();
    await signalFixture.whenStable();
    expect(signalFixture.componentInstance.model().due).toBeNull();
  });
});

describe('provideCwLocale', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideCwLocale('en-US')] });
  });

  it('shows the selected date in English on the button', () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.componentInstance.value.set(new Date(2026, 10, 18));
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(named(host, 'Due date, Wed, Nov 18, 2026').textContent.trim()).toBe('Wed, Nov 18, 2026');
  });

  it('displays and parses month-first input and rejects day-first input', async () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.componentInstance.variant.set('input');
    fixture.componentInstance.value.set(new Date(2026, 10, 18));
    fixture.autoDetectChanges();
    const field: HTMLInputElement = named(
      fixture.nativeElement as HTMLElement,
      'Due date (mm/dd/yyyy)',
      'input',
    ) as HTMLInputElement;
    expect(field.placeholder).toBe('mm/dd/yyyy');
    expect(field.value).toBe('11/18/2026');

    fixture.componentInstance.value.set(null);
    await fixture.whenStable();
    field.value = '11/18/2026';
    field.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(fixture.componentInstance.value()).toEqual(new Date(2026, 10, 18));
    expect(field.hasAttribute('aria-invalid')).toBe(false);

    field.value = '18/11/2026';
    field.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(field.getAttribute('aria-invalid')).toBe('true');
  });
});

describe('provideCwLocale with another calendar or digits', () => {
  /**
   * Function commitShown
   *
   * @description
   * Renders the `input` variant on 18 November 2026 in a locale, then commits the text the field
   * shows, as a user pressing Enter on an untouched value would.
   *
   * @param {string} locale - Locale given to `provideCwLocale`.
   * @param {string} name - Accessible name of the field, with the hint of the locale.
   * @returns {Promise<{ shown: string; value: unknown; invalid: string | null }>} The shown text,
   * the value after the commit and the field's `aria-invalid`.
   */
  async function commitShown(
    locale: string,
    name: string,
  ): Promise<{ shown: string; value: unknown; invalid: string | null }> {
    TestBed.configureTestingModule({ providers: [provideCwLocale(locale)] });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.componentInstance.variant.set('input');
    fixture.componentInstance.value.set(new Date(2026, 10, 18));
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const field: HTMLInputElement = named(
      fixture.nativeElement as HTMLElement,
      name,
      'input',
    ) as HTMLInputElement;
    const shown: string = field.value;
    field.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    return {
      shown,
      value: fixture.componentInstance.value(),
      invalid: field.getAttribute('aria-invalid'),
    };
  }

  it('keeps the Gregorian year of a Thai locale', async () => {
    const result: { shown: string; value: unknown; invalid: string | null } = await commitShown(
      'th-TH',
      'Due date (dd/mm/yyyy)',
    );

    expect(result.shown).toBe('18/11/2026');
    expect(result.value).toEqual(new Date(2026, 10, 18));
    expect(result.invalid).not.toBe('true');
  });

  it('writes Latin digits in an Arabic locale and parses its right-to-left marks back', async () => {
    const result: { shown: string; value: unknown; invalid: string | null } = await commitShown(
      'ar-EG',
      'Due date (dd/mm/yyyy)',
    );

    expect(result.shown).toBe('18‏/11‏/2026');
    expect(result.value).toEqual(new Date(2026, 10, 18));
    expect(result.invalid).not.toBe('true');
  });
});

describe('locale input', () => {
  /**
   * Component LocaleHost
   *
   * @description
   * Two typed pickers given only a `locale` input, one with its own hint. A host component keeps
   * the pickers inside a TestBed root that teardown removes: a picker created as the root clears
   * the root's `id` (`[attr.id]` is null on its host), and the leftover elements would leak into
   * the next spec files of the worker.
   */
  @Component({
    imports: [CwDatePicker],
    template: `
      <cw-date-picker ariaLabel="Due date" variant="input" locale="en-US" />
      <cw-date-picker
        ariaLabel="Rappel"
        variant="input"
        locale="en-US"
        inputPlaceholder="MM/DD/YYYY"
      />
    `,
  })
  class LocaleHost {}

  it('gives the hint of the locale input, in the order the field parses, or keeps a given one', () => {
    const fixture: ComponentFixture<LocaleHost> = TestBed.createComponent(LocaleHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const field: HTMLInputElement = named(
      host,
      'Due date (mm/dd/yyyy)',
      'input',
    ) as HTMLInputElement;

    expect(field.placeholder).toBe('mm/dd/yyyy');
    expect(named(host, 'Rappel (MM/DD/YYYY)', 'input')).toBeTruthy();
  });
});

describe('provideCwDatePickerLabels', () => {
  it('renders provided text', () => {
    TestBed.configureTestingModule({
      providers: [provideCwDatePickerLabels({ placeholder: 'Choose a date' })],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Choose a date');
  });
});

/**
 * Component TriggerHost
 *
 * @description
 * A date picker whose trigger content is a projected template prefixing the date with a word.
 */
@Component({
  imports: [CwDatePicker, CwDatePickerTrigger],
  template: `
    <cw-date-picker ariaLabel="Due date" placeholder="Set a due date" [(value)]="due">
      <ng-template cwDatePickerTrigger let-value let-text="text" let-placeholder="placeholder">
        @if (value) {
          <span>Tomorrow · {{ text }}</span>
        } @else {
          <span>{{ placeholder }}</span>
        }
      </ng-template>
    </cw-date-picker>
  `,
})
class TriggerHost {
  // #region Properties
  /**
   * Property due
   * @readonly
   *
   * @description
   * Picked due date.
   *
   * @type {WritableSignal<CwDatePickerValue>}
   */
  public readonly due: WritableSignal<CwDatePickerValue> = signal<CwDatePickerValue>(null);
  // #endregion
}

describe('CwDatePicker with a trigger template', () => {
  it('draws the trigger content from the template, named by the label then that content', async () => {
    const fixture: ComponentFixture<TriggerHost> = TestBed.createComponent(TriggerHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const trigger: HTMLButtonElement | null = host.querySelector('button[aria-haspopup="dialog"]');
    if (!trigger) throw new Error('No date picker trigger');

    const name: () => string = (): string =>
      (trigger.getAttribute('aria-labelledby') ?? '')
        .split(' ')
        .map((id) => host.querySelector(`[id="${id}"]`)?.textContent.trim() ?? '')
        .join(' ');
    expect(trigger.matches('button')).toBe(true);
    expect(name()).toBe('Due date, Set a due date');

    fixture.componentInstance.due.set(new Date(2026, 10, 19));
    await fixture.whenStable();
    expect(name()).toMatch(/^Due date, Tomorrow · .*19/);
    expect(trigger.getAttribute('data-placeholder')).toBeNull();
  });
});
