import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form, max, min, type FieldTree } from '@angular/forms/signals';
import { provideCwLocale } from '@cadenway/ui/core';

import { CwNumberField } from './number-field.component';
import { provideCwNumberFieldLabels } from './number-field.providers';

/**
 * Function spinbutton
 *
 * @description
 * Finds the spin button named by an accessible name.
 *
 * @param {HTMLElement} host - Fixture containing the field.
 * @param {string} name - Accessible name of the input.
 *
 * @returns {HTMLInputElement} Matching spin button.
 */
function spinbutton(host: HTMLElement, name: string): HTMLInputElement {
  const found: HTMLInputElement | null = host.querySelector<HTMLInputElement>(
    `[role="spinbutton"][aria-label="${name}"]`,
  );
  if (!found) throw new Error(`No spin button named ${name}`);
  return found;
}

/**
 * Function button
 *
 * @description
 * Finds a step button by accessible name.
 *
 * @param {HTMLElement} host - Fixture containing the field.
 * @param {string} name - Accessible name of the button.
 *
 * @returns {HTMLButtonElement} Matching button.
 */
function button(host: HTMLElement, name: string): HTMLButtonElement {
  const found: HTMLButtonElement | null = host.querySelector<HTMLButtonElement>(
    `button[aria-label="${name}"]`,
  );
  if (!found) throw new Error(`No button named ${name}`);
  return found;
}

/**
 * Function type
 *
 * @description
 * Simulates typing a whole text in the input, caret at the end.
 *
 * @param {HTMLInputElement} input - Input receiving the text.
 * @param {string} text - Text after the keystroke.
 */
function type(input: HTMLInputElement, text: string): void {
  input.value = text;
  input.setSelectionRange(text.length, text.length);
  input.dispatchEvent(new Event('input'));
}

/**
 * Function press
 *
 * @description
 * Dispatches a cancelable key press on the input.
 *
 * @param {HTMLInputElement} input - Focused input.
 * @param {string} key - Key value, such as `ArrowUp`.
 *
 * @returns {KeyboardEvent} The dispatched event, to inspect `defaultPrevented`.
 */
function press(input: HTMLInputElement, key: string): KeyboardEvent {
  const event: KeyboardEvent = new KeyboardEvent('keydown', { key, cancelable: true });
  input.dispatchEvent(event);
  return event;
}

/**
 * Class ModelHost
 *
 * @description
 * Hosts a seat count bounded to 3–10 and an unbounded fractional field, controlled by models.
 */
@Component({
  imports: [CwNumberField],
  template: `
    <cw-number-field
      ariaLabel="Seats"
      min="3"
      max="10"
      [disabled]="disabled()"
      [readonly]="readonly()"
      [(value)]="seats"
    />
    <cw-number-field ariaLabel="Ratio" step="0.1" [(value)]="ratio" />
  `,
})
class ModelHost {
  // #region Properties
  /**
   * Property seats
   * @readonly
   *
   * @description
   * Current seat count.
   *
   * @type {WritableSignal<number | null>}
   */
  public readonly seats: WritableSignal<number | null> = signal<number | null>(5);

  /**
   * Property ratio
   * @readonly
   *
   * @description
   * Current fractional value.
   *
   * @type {WritableSignal<number | null>}
   */
  public readonly ratio: WritableSignal<number | null> = signal<number | null>(null);

  /**
   * Property disabled
   * @readonly
   *
   * @description
   * Disabled state of the seat field.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly disabled: WritableSignal<boolean> = signal(false);

  /**
   * Property readonly
   * @readonly
   *
   * @description
   * Read-only state of the seat field.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly readonly: WritableSignal<boolean> = signal(false);
  // #endregion
}

describe('CwNumberField', () => {
  describe('with models', () => {
    let host: HTMLElement;
    let component: ModelHost;
    let fixture: ComponentFixture<ModelHost>;

    beforeEach(() => {
      fixture = TestBed.createComponent(ModelHost);
      fixture.autoDetectChanges();
      host = fixture.nativeElement as HTMLElement;
      component = fixture.componentInstance;
    });

    it('is a named spin button exposing its value and bounds between two step buttons', async () => {
      await fixture.whenStable();
      const seats: HTMLInputElement = spinbutton(host, 'Seats');

      expect(seats.value).toBe('5');
      expect(seats.getAttribute('inputmode')).toBe('numeric');
      expect(seats.getAttribute('aria-valuenow')).toBe('5');
      expect(seats.getAttribute('aria-valuemin')).toBe('3');
      expect(seats.getAttribute('aria-valuemax')).toBe('10');
      expect(button(host, 'Decrease').tabIndex).toBe(-1);
      expect(button(host, 'Increase').getAttribute('aria-controls')).toBe(seats.id);
    });

    it('steps with the buttons and disables each one at its bound', async () => {
      button(host, 'Increase').click();
      await fixture.whenStable();
      expect(component.seats()).toBe(6);

      component.seats.set(10);
      await fixture.whenStable();
      expect(button(host, 'Increase').disabled).toBe(true);
      expect(button(host, 'Decrease').disabled).toBe(false);

      component.seats.set(3);
      await fixture.whenStable();
      expect(button(host, 'Decrease').disabled).toBe(true);
      button(host, 'Decrease').click();
      await fixture.whenStable();
      expect(component.seats()).toBe(3);
    });

    it('applies the spin button keys', async () => {
      const seats: HTMLInputElement = spinbutton(host, 'Seats');

      expect(press(seats, 'ArrowUp').defaultPrevented).toBe(true);
      await fixture.whenStable();
      expect(component.seats()).toBe(6);
      press(seats, 'ArrowDown');
      press(seats, 'ArrowDown');
      await fixture.whenStable();
      expect(component.seats()).toBe(4);

      press(seats, 'PageUp');
      await fixture.whenStable();
      expect(component.seats()).toBe(10);
      press(seats, 'PageDown');
      await fixture.whenStable();
      expect(component.seats()).toBe(3);

      press(seats, 'End');
      await fixture.whenStable();
      expect(component.seats()).toBe(10);
      expect(seats.getAttribute('aria-valuenow')).toBe('10');
      press(seats, 'Home');
      await fixture.whenStable();
      expect(component.seats()).toBe(3);

      expect(press(seats, 'ArrowLeft').defaultPrevented).toBe(false);
    });

    it('leaves Home and End to the caret without bounds', () => {
      const ratio: HTMLInputElement = spinbutton(host, 'Ratio');

      expect(press(ratio, 'Home').defaultPrevented).toBe(false);
      expect(press(ratio, 'End').defaultPrevented).toBe(false);
    });

    it('commits typed text on blur, clamped to the bounds', async () => {
      const seats: HTMLInputElement = spinbutton(host, 'Seats');

      type(seats, '42');
      await fixture.whenStable();
      expect(component.seats()).toBe(5);

      seats.dispatchEvent(new FocusEvent('blur'));
      await fixture.whenStable();
      expect(component.seats()).toBe(10);
      expect(seats.value).toBe('10');

      type(seats, '007');
      press(seats, 'Enter');
      await fixture.whenStable();
      expect(component.seats()).toBe(7);
      expect(seats.value).toBe('7');

      type(seats, '');
      seats.dispatchEvent(new FocusEvent('blur'));
      await fixture.whenStable();
      expect(component.seats()).toBeNull();
      expect(seats.hasAttribute('aria-valuenow')).toBe(false);
    });

    it('refuses non-numeric text, a minus sign above zero and decimals on an integer step', async () => {
      const seats: HTMLInputElement = spinbutton(host, 'Seats');

      for (const refused of ['5a', '-5', '5.5', '5,']) {
        type(seats, refused);
        expect(seats.value).toBe('5');
      }
      seats.dispatchEvent(new FocusEvent('blur'));
      await fixture.whenStable();
      expect(component.seats()).toBe(5);
    });

    it('rounds to the step grid and accepts a decimal comma on a fractional step', async () => {
      const ratio: HTMLInputElement = spinbutton(host, 'Ratio');
      expect(ratio.getAttribute('inputmode')).toBe('decimal');

      type(ratio, '-0,26');
      ratio.dispatchEvent(new FocusEvent('blur'));
      await fixture.whenStable();
      expect(component.ratio()).toBe(-0.3);
      expect(ratio.value).toBe('-0.3');

      press(ratio, 'ArrowUp');
      press(ratio, 'ArrowUp');
      press(ratio, 'ArrowUp');
      await fixture.whenStable();
      expect(component.ratio()).toBe(0);
    });

    it('starts from min when stepping up from an empty field', async () => {
      component.seats.set(null);
      await fixture.whenStable();

      button(host, 'Increase').click();
      await fixture.whenStable();
      expect(component.seats()).toBe(3);
    });

    it('commits the typed text before a step', async () => {
      const seats: HTMLInputElement = spinbutton(host, 'Seats');

      type(seats, '8');
      press(seats, 'ArrowUp');
      await fixture.whenStable();
      expect(component.seats()).toBe(9);
    });

    it('drops the typed text when the value is set from outside', async () => {
      const seats: HTMLInputElement = spinbutton(host, 'Seats');

      type(seats, '8');
      component.seats.set(4);
      await fixture.whenStable();
      expect(seats.value).toBe('4');

      seats.dispatchEvent(new FocusEvent('blur'));
      await fixture.whenStable();
      expect(component.seats()).toBe(4);
      expect(seats.value).toBe('4');
    });

    it('disables the step buttons from the typed text before it is committed', async () => {
      const seats: HTMLInputElement = spinbutton(host, 'Seats');

      type(seats, '10');
      await fixture.whenStable();
      expect(component.seats()).toBe(5);
      expect(button(host, 'Increase').disabled).toBe(true);
      expect(button(host, 'Decrease').disabled).toBe(false);

      type(seats, '42');
      press(seats, 'ArrowUp');
      await fixture.whenStable();
      expect(component.seats()).toBe(10);

      type(seats, '3');
      await fixture.whenStable();
      expect(button(host, 'Decrease').disabled).toBe(true);
      expect(button(host, 'Increase').disabled).toBe(false);
    });

    it('changes nothing while disabled or read-only', async () => {
      const seats: HTMLInputElement = spinbutton(host, 'Seats');

      component.readonly.set(true);
      await fixture.whenStable();
      expect(seats.readOnly).toBe(true);
      expect(button(host, 'Increase').disabled).toBe(true);
      press(seats, 'ArrowUp');
      await fixture.whenStable();
      expect(component.seats()).toBe(5);

      component.readonly.set(false);
      component.disabled.set(true);
      await fixture.whenStable();
      expect(seats.disabled).toBe(true);
      expect(button(host, 'Decrease').disabled).toBe(true);
    });
  });

  it('is named by a label pointing at its id or by aria-labelledby', async () => {
    /**
     * Class LabelledHost
     *
     * @description
     * Hosts fields named by a `<label for>` and by `ariaLabelledBy`.
     */
    @Component({
      imports: [CwNumberField],
      template: `
        <label for="seat-count">Seats</label>
        <cw-number-field id="seat-count" />
        <span id="quantity-label">Quantity</span>
        <cw-number-field ariaLabelledBy="quantity-label" />
      `,
    })
    class LabelledHost {}

    const fixture: ComponentFixture<LabelledHost> = TestBed.createComponent(LabelledHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const seats: HTMLInputElement | null = host.querySelector<HTMLInputElement>(
      '[role="spinbutton"]#seat-count',
    );
    const quantity: HTMLInputElement | null = host.querySelector<HTMLInputElement>(
      '[role="spinbutton"][aria-labelledby="quantity-label"]',
    );

    expect(seats?.labels?.[0]?.textContent).toBe('Seats');
    expect(host.querySelectorAll('[id="seat-count"]')).toHaveLength(1);
    expect(quantity).not.toBeNull();
  });

  it('is the value accessor of a reactive form control and reports its invalid state', async () => {
    /**
     * Class ReactiveHost
     *
     * @description
     * Hosts a field bound to a reactive form control.
     */
    @Component({
      imports: [CwNumberField, ReactiveFormsModule],
      template: `<cw-number-field ariaLabel="Seats" [formControl]="seats" />`,
    })
    class ReactiveHost {
      // #region Properties
      /**
       * Property seats
       * @readonly
       *
       * @description
       * Reactive seat count control requiring at least two seats.
       *
       * @type {FormControl<number | null>}
       */
      public readonly seats: FormControl<number | null> = new FormControl<number | null>(4, {
        validators: [(control) => Validators.min(2)(control)],
      });
      // #endregion
    }

    const fixture: ComponentFixture<ReactiveHost> = TestBed.createComponent(ReactiveHost);
    fixture.autoDetectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const seats: HTMLInputElement = spinbutton(host, 'Seats');
    await fixture.whenStable();
    expect(seats.value).toBe('4');

    type(seats, '1');
    seats.dispatchEvent(new FocusEvent('blur'));
    await fixture.whenStable();
    expect(fixture.componentInstance.seats.value).toBe(1);
    expect(fixture.componentInstance.seats.touched).toBe(true);
    expect(seats.getAttribute('aria-invalid')).toBe('true');

    fixture.componentInstance.seats.disable();
    await fixture.whenStable();
    expect(seats.disabled).toBe(true);
    expect(button(host, 'Increase').disabled).toBe(true);
  });

  it('shows a reactive control becoming invalid or valid without a new value', async () => {
    /**
     * Class StatusHost
     *
     * @description
     * Hosts a field whose reactive control changes validity from outside.
     */
    @Component({
      imports: [CwNumberField, ReactiveFormsModule],
      template: `<cw-number-field ariaLabel="Seats" [formControl]="seats" />`,
    })
    class StatusHost {
      // #region Properties
      /**
       * Property seats
       * @readonly
       *
       * @description
       * Reactive seat count control without validators.
       *
       * @type {FormControl<number | null>}
       */
      public readonly seats: FormControl<number | null> = new FormControl<number | null>(4);
      // #endregion
    }

    const fixture: ComponentFixture<StatusHost> = TestBed.createComponent(StatusHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const seats: HTMLInputElement = spinbutton(fixture.nativeElement as HTMLElement, 'Seats');
    const control: FormControl<number | null> = fixture.componentInstance.seats;

    control.markAsTouched();
    control.setErrors({ seatsInUse: true });
    await fixture.whenStable();
    expect(seats.getAttribute('aria-invalid')).toBe('true');

    control.setErrors(null);
    await fixture.whenStable();
    expect(seats.hasAttribute('aria-invalid')).toBe(false);

    control.setValidators((current) => Validators.min(5)(current));
    control.updateValueAndValidity();
    await fixture.whenStable();
    expect(seats.getAttribute('aria-invalid')).toBe('true');
  });

  it('hides the invalid state again after the reactive control is reset', async () => {
    /**
     * Class ResetHost
     *
     * @description
     * Hosts a field whose reactive control requires at least five seats.
     */
    @Component({
      imports: [CwNumberField, ReactiveFormsModule],
      template: `<cw-number-field ariaLabel="Seats" [formControl]="seats" />`,
    })
    class ResetHost {
      // #region Properties
      /**
       * Property seats
       * @readonly
       *
       * @description
       * Reactive seat count control requiring at least five seats.
       *
       * @type {FormControl<number | null>}
       */
      public readonly seats: FormControl<number | null> = new FormControl<number | null>(6, {
        validators: [(control) => Validators.min(5)(control)],
      });
      // #endregion
    }

    const fixture: ComponentFixture<ResetHost> = TestBed.createComponent(ResetHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const seats: HTMLInputElement = spinbutton(fixture.nativeElement as HTMLElement, 'Seats');
    const control: FormControl<number | null> = fixture.componentInstance.seats;

    type(seats, '1');
    seats.dispatchEvent(new FocusEvent('blur'));
    await fixture.whenStable();
    expect(seats.getAttribute('aria-invalid')).toBe('true');

    control.reset(2);
    await fixture.whenStable();
    expect(control.invalid).toBe(true);
    expect(seats.value).toBe('2');
    expect(seats.hasAttribute('aria-invalid')).toBe(false);

    press(seats, 'ArrowUp');
    await fixture.whenStable();
    expect(control.value).toBe(3);
    expect(seats.getAttribute('aria-invalid')).toBe('true');
  });

  it('works with ngModel', async () => {
    /**
     * Class NgModelHost
     *
     * @description
     * Hosts a field bound with a template-driven model.
     */
    @Component({
      imports: [CwNumberField, FormsModule],
      template: `<cw-number-field ariaLabel="Seats" [(ngModel)]="seats" />`,
    })
    class NgModelHost {
      // #region Properties
      /**
       * Property seats
       *
       * @description
       * Template-driven seat count.
       *
       * @type {number | null}
       */
      public seats: number | null = 2;
      // #endregion
    }

    const fixture: ComponentFixture<NgModelHost> = TestBed.createComponent(NgModelHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    // NgModel writes its first value in a microtask after the first change detection.
    await new Promise<void>((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(spinbutton(host, 'Seats').value).toBe('2');

    button(host, 'Increase').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.seats).toBe(3);
  });

  it('is a Signal Forms value control that receives the min and max rules', async () => {
    /**
     * Class SignalHost
     *
     * @description
     * Hosts a field bound through Signal Forms with bounds.
     */
    @Component({
      imports: [CwNumberField, FormField],
      template: `<cw-number-field ariaLabel="Seats" [formField]="billing.seats" />`,
    })
    class SignalHost {
      // #region Properties
      /**
       * Property model
       * @readonly
       *
       * @description
       * Signal-backed billing model.
       *
       * @type {WritableSignal<{ seats: number | null }>}
       */
      public readonly model: WritableSignal<{ seats: number | null }> = signal<{
        seats: number | null;
      }>({ seats: 3 });

      /**
       * Property billing
       * @readonly
       *
       * @description
       * Signal form bounding the seat count to 1–5.
       *
       * @type {FieldTree<{ seats: number | null }>}
       */
      public readonly billing: FieldTree<{ seats: number | null }> = form(this.model, (path) => {
        min(path.seats, 1);
        max(path.seats, 5);
      });
      // #endregion
    }

    const fixture: ComponentFixture<SignalHost> = TestBed.createComponent(SignalHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const seats: HTMLInputElement = spinbutton(host, 'Seats');
    expect(seats.getAttribute('aria-valuemin')).toBe('1');
    expect(seats.getAttribute('aria-valuemax')).toBe('5');

    press(seats, 'End');
    await fixture.whenStable();
    expect(fixture.componentInstance.model().seats).toBe(5);

    fixture.componentInstance.model.set({ seats: 2 });
    await fixture.whenStable();
    expect(seats.value).toBe('2');
  });
});

/**
 * Component SmallStepHost
 *
 * @description
 * Hosts fields stepping by a thousandth, by 1e-7 (written in exponential notation by JavaScript)
 * and by 1e-21, finer than the supported 20 decimal places.
 */
@Component({
  imports: [CwNumberField],
  template: `
    <cw-number-field ariaLabel="Thousandths" step="0.001" [(value)]="thousandths" />
    <cw-number-field ariaLabel="Tiny" [step]="1e-7" [(value)]="tiny" />
    <cw-number-field ariaLabel="Too fine" [step]="1e-21" [(value)]="tooFine" />
  `,
})
class SmallStepHost {
  // #region Properties
  /**
   * Property thousandths
   * @readonly
   *
   * @description
   * Value stepping by 0.001.
   *
   * @type {WritableSignal<number | null>}
   */
  public readonly thousandths: WritableSignal<number | null> = signal<number | null>(null);

  /**
   * Property tiny
   * @readonly
   *
   * @description
   * Value stepping by 1e-7.
   *
   * @type {WritableSignal<number | null>}
   */
  public readonly tiny: WritableSignal<number | null> = signal<number | null>(null);

  /**
   * Property tooFine
   * @readonly
   *
   * @description
   * Value given an unsupported step of 1e-21.
   *
   * @type {WritableSignal<number | null>}
   */
  public readonly tooFine: WritableSignal<number | null> = signal<number | null>(2);
  // #endregion
}

describe('CwNumberField with small steps', () => {
  it('keeps a step of 0.001 instead of rounding to integers', async () => {
    const fixture: ComponentFixture<SmallStepHost> = TestBed.createComponent(SmallStepHost);
    fixture.autoDetectChanges();
    const field: HTMLInputElement = spinbutton(fixture.nativeElement as HTMLElement, 'Thousandths');

    type(field, '0,0024');
    field.dispatchEvent(new FocusEvent('blur'));
    await fixture.whenStable();
    expect(fixture.componentInstance.thousandths()).toBe(0.002);
    expect(field.value).toBe('0.002');

    press(field, 'ArrowUp');
    await fixture.whenStable();
    expect(fixture.componentInstance.thousandths()).toBe(0.003);
  });

  it('keeps a step of 1e-7 and writes it without exponential notation', async () => {
    const fixture: ComponentFixture<SmallStepHost> = TestBed.createComponent(SmallStepHost);
    fixture.autoDetectChanges();
    const field: HTMLInputElement = spinbutton(fixture.nativeElement as HTMLElement, 'Tiny');
    expect(field.getAttribute('inputmode')).toBe('decimal');

    type(field, '0,00000026');
    field.dispatchEvent(new FocusEvent('blur'));
    await fixture.whenStable();
    expect(fixture.componentInstance.tiny()).toBe(3e-7);
    expect(field.value).toBe('0.0000003');

    press(field, 'ArrowUp');
    await fixture.whenStable();
    expect(fixture.componentInstance.tiny()).toBe(4e-7);
  });

  it('falls back to a step of 1 below 1e-20 instead of rounding every value to 0', async () => {
    const fixture: ComponentFixture<SmallStepHost> = TestBed.createComponent(SmallStepHost);
    fixture.autoDetectChanges();
    const field: HTMLInputElement = spinbutton(fixture.nativeElement as HTMLElement, 'Too fine');
    expect(field.getAttribute('inputmode')).toBe('numeric');

    press(field, 'ArrowUp');
    await fixture.whenStable();
    expect(fixture.componentInstance.tooFine()).toBe(3);
  });
});

/**
 * Component LabelsHost
 *
 * @description
 * Holds a bare field. A host keeps the field inside a TestBed root that teardown removes: the
 * field clears its host `id`, so as the root it would stay in the document.
 */
@Component({
  imports: [CwNumberField],
  template: '<cw-number-field ariaLabel="Quantity" [value]="1.5" step="0.5" />',
})
class LabelsHost {}

describe('provideCwNumberFieldLabels', () => {
  it('renders provided text and writes decimals in the provided locale', () => {
    TestBed.configureTestingModule({
      providers: [
        provideCwNumberFieldLabels({ decrement: 'Remove a seat', increment: 'Add a seat' }),
        provideCwLocale('de-DE'),
      ],
    });
    const fixture: ComponentFixture<LabelsHost> = TestBed.createComponent(LabelsHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(button(host, 'Remove a seat')).toBeTruthy();
    expect(button(host, 'Add a seat')).toBeTruthy();
    expect(spinbutton(host, 'Quantity').value).toBe('1,5');
    fixture.destroy();
  });
});
