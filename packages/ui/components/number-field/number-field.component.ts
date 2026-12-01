import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  viewChild,
  viewChildren,
  type InputSignal,
  type InputSignalWithTransform,
  type ModelSignal,
  type OutputEmitterRef,
  type Signal,
  type WritableSignal,
} from '@angular/core';
import { _IdGenerator } from '@angular/cdk/a11y';
import {
  AbstractControl,
  type ControlEvent,
  type ControlValueAccessor,
  NgControl,
  PristineChangeEvent,
  TouchedChangeEvent,
} from '@angular/forms';
import type { FormValueControl } from '@angular/forms/signals';
import { CwButton } from '@cadenway/ui/components/button';
import type { CwButtonSize } from '@cadenway/ui/components/button';
import { ɵFOCUS_FIELD, ɵLOCALE, ɵperLocale } from '@cadenway/ui/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorMinusBold, phosphorPlusBold } from '@ng-icons/phosphor-icons/bold';
import type { Subscription } from 'rxjs';

import { NUMBER_FIELD_LABELS } from './number-field-labels.token';
import type { CwNumberFieldLabels, CwNumberFieldSize } from './number-field.types';

/**
 * Constant INPUT_BASE
 *
 * @description
 * Literal classes of the numeric text input, the field look of `input[cwInput]` centered between
 * the two step buttons (mockup Organisation.dc.html, « Gérer les sièges »: a `w-14` medium tabular
 * count between muted 32 px buttons). `relative` lets the focused input rise above its welded
 * neighbors.
 *
 * @type {string}
 */
const INPUT_BASE: string =
  'relative min-w-0 flex-auto border border-input bg-transparent text-center text-sm font-medium tabular-nums transition-[color,box-shadow] placeholder:text-muted-foreground motion-reduce:transition-none ' +
  'disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive/60 aria-invalid:ring-destructive/15 [&[readonly]]:bg-muted';

/**
 * Constant INPUT_SIZES
 *
 * @description
 * Height, starting width and padding of the input for each size; the heights are those of the
 * `icon-sm`, `icon` and `icon-lg` buttons beside it, as in a `cw-button-group`.
 *
 * @type {Record<CwNumberFieldSize, string>}
 */
const INPUT_SIZES: Record<CwNumberFieldSize, string> = {
  sm: 'h-7 w-12 px-1',
  default: 'h-8 w-14 px-1.5',
  lg: 'h-9 w-16 px-2',
};

/**
 * Constant BUTTON_SIZES
 *
 * @description
 * Size of the `cw-button` step buttons for each field size.
 *
 * @type {Record<CwNumberFieldSize, CwButtonSize>}
 */
const BUTTON_SIZES: Record<CwNumberFieldSize, CwButtonSize> = {
  sm: 'icon-sm',
  default: 'icon',
  lg: 'icon-lg',
};

/**
 * Constant decimalSeparator
 *
 * @description
 * Returns the decimal separator of a locale (`,` in `fr-FR`, `.` in `en-US`), computed once per
 * locale.
 *
 * @type {(locale: string) => string}
 */
const decimalSeparator: (locale: string) => string = ɵperLocale(
  (locale: string): string =>
    new Intl.NumberFormat(locale)
      .formatToParts(1.5)
      .find((part: Intl.NumberFormatPart) => part.type === 'decimal')?.value ?? '.',
);

/**
 * Function toBound
 *
 * @description
 * Transforms a `min` or `max` binding: a finite number, or `undefined` for no bound (`null`, an
 * empty attribute or a non-numeric text).
 *
 * @param {unknown} value - Bound value from the template.
 *
 * @returns {number | undefined} The bound, or undefined when there is none.
 */
function toBound(value: unknown): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const parsed: number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * Constant MAX_DECIMALS
 *
 * @description
 * Most decimal places a step can have: values are rounded with `toFixed`, which writes at most
 * this many reliably, so a finer step (below 1e-20) would round every value to 0.
 *
 * @type {number}
 */
const MAX_DECIMALS: number = 20;

/**
 * Function toStep
 *
 * @description
 * Transforms a `step` binding: a positive finite number of at most `MAX_DECIMALS` decimal places,
 * 1 otherwise.
 *
 * @param {unknown} value - Step value from the template.
 *
 * @returns {number} The step.
 */
function toStep(value: unknown): number {
  const parsed: number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) && parsed > 0 && decimalsOf(parsed) <= MAX_DECIMALS ? parsed : 1;
}

/**
 * Function decimalsOf
 *
 * @description
 * Counts the decimals of a number, so stepping by 0.1 yields 0.3 rather than 0.30000000000000004.
 * JavaScript writes numbers below 1e-6 in exponential notation (`1e-7`, `2.5e-8`): the exponent
 * adds to the decimals of the mantissa.
 *
 * @param {number | undefined} value - Number to inspect; undefined counts as zero decimals.
 *
 * @returns {number} Number of decimals in its shortest representation.
 */
function decimalsOf(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return 0;
  const text: string = String(Math.abs(value));
  const at: number = text.indexOf('e');
  const mantissa: string = at < 0 ? text : text.slice(0, at);
  const exponent: number = at < 0 ? 0 : Number(text.slice(at + 1));
  const dot: number = mantissa.indexOf('.');
  const fraction: number = dot < 0 ? 0 : mantissa.length - dot - 1;
  return Math.max(0, fraction - exponent);
}

/**
 * Function plain
 *
 * @description
 * Writes a number without exponential notation (`0.0000003`, not `3e-7`), so the input shows text
 * the user can edit and the field accepts.
 *
 * @param {number} value - Number to write.
 *
 * @returns {string} Its decimal notation, with `.` as the separator.
 */
function plain(value: number): string {
  const text: string = String(value);
  return text.includes('e') ? value.toFixed(Math.min(decimalsOf(value), 100)) : text;
}

/**
 * Function parse
 *
 * @description
 * Reads typed text as a number, accepting `.` or `,` as the decimal separator.
 *
 * @param {string} text - Text of the input.
 *
 * @returns {number | null} The number, or null for an empty or incomplete text (`-`, `.`).
 */
function parse(text: string): number | null {
  const normalized: string = text.trim().replace(',', '.');
  if (!/\d/.test(normalized)) return null;
  const parsed: number = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Class CwNumberField
 * @class CwNumberField
 *
 * @description
 * A number chosen by steps or typed: a seat count, a quantity, a limit. A decrement button, a
 * numeric text input and an increment button welded like a `cw-button-group`, at its `sm`,
 * `default` or `lg` size.
 *
 * The input carries `role="spinbutton"` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`,
 * and is the only Tab stop: ↑ ↓ change the value by `step`, Page Up and Page Down by ten steps,
 * Home and End go to `min` and `max` when set. The buttons, named by the `decrementLabel` and
 * `incrementLabel` inputs (defaults from `provideCwNumberFieldLabels`), keep the focus where it is
 * and are disabled at the bounds. Typed text accepts digits, a minus sign when `min` allows a
 * negative value and a decimal separator (`.` or `,`) when `step` or `min` is fractional; anything
 * else is refused. The value is committed on blur and Enter, and before a step: it is snapped to the
 * `step` grid counted from `min` (or 0) and clamped to `[min, max]`; an empty text commits `null`.
 * Stepping from `null` starts at `min` (up) or `max` (down), or 0.
 *
 * `[(value)]` is a model; the field works with Signal Forms (`[formField]`, it is a
 * `FormValueControl<number | null>` that receives the field's `min` and `max`) and with Reactive or
 * template-driven forms (it is the control's value accessor). `aria-invalid` is set on the input
 * when the control is invalid and the user changed or left the field. Name it with `ariaLabel`,
 * `ariaLabelledBy` or a `<label for>` pointing at `id`; link help and error texts with
 * `ariaDescribedBy`. Style hooks: `data-size`, `data-disabled`, `data-readonly`, `data-invalid`.
 */
@Component({
  selector: 'cw-number-field',
  imports: [CwButton, NgIcon],
  providers: [provideIcons({ phosphorMinusBold, phosphorPlusBold })],
  host: {
    class:
      'inline-flex items-stretch [&>*]:focus-visible:z-10 [&>*:not(:first-child)]:-ml-px [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none [&>button]:text-muted-foreground',
    '[attr.id]': 'null',
    '[attr.data-size]': 'size()',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-readonly]': 'readonly() ? "" : null',
    '[attr.data-invalid]': 'showInvalid() ? "" : null',
  },
  templateUrl: './number-field.component.html',
})
export class CwNumberField implements FormValueControl<number | null>, ControlValueAccessor {
  // #region Properties
  /**
   * Property value
   * @readonly
   *
   * @description
   * The number, or null when the field is empty; `[(value)]`, emits `valueChange` on every
   * committed change (step, blur, Enter), not on every keystroke.
   *
   * @type {ModelSignal<number | null>}
   */
  public readonly value: ModelSignal<number | null> = model<number | null>(null);

  /**
   * Property min
   * @readonly
   *
   * @description
   * Lowest value, inclusive; unset means no lower bound. Signal Forms binds it from a `min` rule.
   *
   * @type {InputSignalWithTransform<number | undefined, unknown>}
   */
  public readonly min: InputSignalWithTransform<number | undefined, unknown> = input<
    number | undefined,
    unknown
  >(undefined, { transform: toBound });

  /**
   * Property max
   * @readonly
   *
   * @description
   * Highest value, inclusive; unset means no upper bound. Signal Forms binds it from a `max` rule.
   *
   * @type {InputSignalWithTransform<number | undefined, unknown>}
   */
  public readonly max: InputSignalWithTransform<number | undefined, unknown> = input<
    number | undefined,
    unknown
  >(undefined, { transform: toBound });

  /**
   * Property step
   * @readonly
   *
   * @description
   * Amount added or removed by a step, and the grid committed values snap to; 1 by default.
   * Supported range: a positive number of at most 20 decimal places (1e-20 or more, such as 0.5,
   * 0.001 or 1e-7); any other value, 1e-21 included, falls back to 1.
   *
   * @type {InputSignalWithTransform<number, unknown>}
   */
  public readonly step: InputSignalWithTransform<number, unknown> = input(1, {
    transform: toStep,
  });

  /**
   * Property size
   * @readonly
   *
   * @description
   * Height of the field and of its buttons.
   *
   * @type {InputSignal<CwNumberFieldSize>}
   * @default 'default'
   */
  public readonly size: InputSignal<CwNumberFieldSize> = input<CwNumberFieldSize>('default');

  /**
   * Property disabled
   * @readonly
   *
   * @description
   * Disables the input and both buttons (Signal Forms binds it from the field).
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   */
  public readonly disabled: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property readonly
   * @readonly
   *
   * @description
   * Shows the value without letting it change: the input stays focusable and selectable, the
   * buttons and keys do nothing (Signal Forms binds it from the field).
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   */
  public readonly readonly: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property invalid
   * @readonly
   *
   * @description
   * Invalid state, given by Signal Forms or by the consumer.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   */
  public readonly invalid: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property touched
   * @readonly
   *
   * @description
   * Touched state given by Signal Forms.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   */
  public readonly touched: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property required
   * @readonly
   *
   * @description
   * Required state given by Signal Forms; `aria-required`.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   */
  public readonly required: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property ariaLabel
   * @readonly
   *
   * @description
   * Accessible name of the input when no visible label points at it.
   *
   * @type {InputSignal<string>}
   */
  public readonly ariaLabel: InputSignal<string> = input('');

  /**
   * Property ariaLabelledBy
   * @readonly
   *
   * @description
   * Id of the visible label naming the input, for `aria-labelledby`.
   *
   * @type {InputSignal<string>}
   */
  public readonly ariaLabelledBy: InputSignal<string> = input('');

  /**
   * Property ariaDescribedBy
   * @readonly
   *
   * @description
   * Ids of the help and error texts, for `aria-describedby`.
   *
   * @type {InputSignal<string>}
   */
  public readonly ariaDescribedBy: InputSignal<string> = input('');

  /**
   * Property id
   * @readonly
   *
   * @description
   * Id of the native input, for `<label for>`; generated when not given.
   *
   * @type {InputSignal<string>}
   */
  public readonly id: InputSignal<string> = input(inject(_IdGenerator).getId('cw-number-field-'));

  /**
   * Property labels
   * @readonly
   *
   * @description
   * Texts provided for this injector by `provideCwNumberFieldLabels`, English by default.
   *
   * @type {CwNumberFieldLabels}
   */
  private readonly labels: CwNumberFieldLabels = inject(NUMBER_FIELD_LABELS);

  /**
   * Property decrementLabel
   * @readonly
   *
   * @description
   * Accessible name of the decrement button (« Remove a seat »); overrides the provided text.
   *
   * @type {InputSignal<string>}
   */
  public readonly decrementLabel: InputSignal<string> = input<string>(this.labels.decrement);

  /**
   * Property incrementLabel
   * @readonly
   *
   * @description
   * Accessible name of the increment button (« Add a seat »); overrides the provided text.
   *
   * @type {InputSignal<string>}
   */
  public readonly incrementLabel: InputSignal<string> = input<string>(this.labels.increment);

  /**
   * Property touch
   * @readonly
   *
   * @description
   * Emitted when focus leaves the input: Signal Forms marks the field touched.
   *
   * @type {OutputEmitterRef<void>}
   */
  public readonly touch: OutputEmitterRef<void> = output();

  /**
   * Property field
   * @readonly
   *
   * @description
   * Native input carrying the typed text and the focus.
   *
   * @type {Signal<ElementRef<HTMLInputElement>>}
   */
  private readonly field: Signal<ElementRef<HTMLInputElement>> =
    viewChild.required<ElementRef<HTMLInputElement>>('field');

  /**
   * Property stepButtons
   * @readonly
   *
   * @description
   * The decrement and increment buttons, taken out of the Tab order after the first render.
   *
   * @type {Signal<readonly ElementRef<HTMLButtonElement>[]>}
   */
  private readonly stepButtons: Signal<readonly ElementRef<HTMLButtonElement>[]> = viewChildren<
    string,
    ElementRef<HTMLButtonElement>
  >('stepButton', { read: ElementRef });

  /**
   * Property ngControl
   * @readonly
   *
   * @description
   * Optional Angular form control using this value accessor.
   *
   * @type {NgControl | null}
   */
  private readonly ngControl: NgControl | null = inject(NgControl, { optional: true, self: true });

  /**
   * Property separator
   * @readonly
   *
   * @description
   * Decimal separator of the provided locale, used to write fractional values.
   *
   * @type {string}
   */
  private readonly separator: string = decimalSeparator(inject(ɵLOCALE));

  /**
   * Property formDisabled
   * @readonly
   *
   * @description
   * Disabled state supplied by a Reactive or template-driven form.
   *
   * @type {WritableSignal<boolean>}
   */
  private readonly formDisabled: WritableSignal<boolean> = signal(false);

  /**
   * Property accessorTouched
   * @readonly
   *
   * @description
   * Whether the input has been blurred.
   *
   * @type {WritableSignal<boolean>}
   */
  private readonly accessorTouched: WritableSignal<boolean> = signal(false);

  /**
   * Property changed
   * @readonly
   *
   * @description
   * Whether the user has changed the value.
   *
   * @type {WritableSignal<boolean>}
   */
  private readonly changed: WritableSignal<boolean> = signal(false);

  /**
   * Property draft
   * @readonly
   *
   * @description
   * Text typed since the last commit, or null when the input shows the value. Linked to `value`:
   * a value set from outside (`[(value)]`, Signal Forms) discards the draft, as `writeValue` does
   * for Reactive and template-driven forms, so a later blur does not overwrite it.
   *
   * @type {WritableSignal<string | null>}
   */
  private readonly draft: WritableSignal<string | null> = linkedSignal<
    number | null,
    string | null
  >({ source: this.value, computation: (): null => null });

  /**
   * Property onChange
   *
   * @description
   * Registered form value-change callback.
   *
   * @type {(value: number | null) => void}
   */
  private onChange: (value: number | null) => void = () => undefined;

  /**
   * Property onTouched
   *
   * @description
   * Registered form touched callback.
   *
   * @type {() => void}
   */
  private onTouched: () => void = () => undefined;

  /**
   * Property controlEvents
   * @readonly
   *
   * @description
   * Counts the events of the bound Reactive or template-driven control. Its status and touched
   * state are not signals: reading this counter makes a validator, `setErrors` or `markAsTouched`
   * change without a new value reach the view.
   *
   * @type {WritableSignal<number>}
   */
  private readonly controlEvents: WritableSignal<number> = signal(0);

  /**
   * Property watched
   *
   * @description
   * The control whose events are followed, so a replaced control is followed in its place.
   *
   * @type {AbstractControl | null}
   */
  private watched: AbstractControl | null = null;

  /**
   * Property watching
   *
   * @description
   * Subscription to the watched control's events, closed on destroy or replacement.
   *
   * @type {Subscription | null}
   */
  private watching: Subscription | null = null;

  /**
   * Property isDisabled
   * @readonly
   *
   * @description
   * Whether the field is disabled by input or form.
   *
   * @type {Signal<boolean>}
   */
  protected readonly isDisabled: Signal<boolean> = computed(
    () => this.disabled() || this.formDisabled(),
  );

  /**
   * Property locked
   * @readonly
   *
   * @description
   * Whether the value cannot change from the user, being disabled or read-only.
   *
   * @type {Signal<boolean>}
   */
  private readonly locked: Signal<boolean> = computed(() => this.isDisabled() || this.readonly());

  /**
   * Property current
   * @readonly
   *
   * @description
   * The number the next step starts from: the typed draft once parsed, otherwise the value. The
   * buttons read it, so typing the maximum disables the increment button before the commit.
   *
   * @type {Signal<number | null>}
   */
  private readonly current: Signal<number | null> = computed(() => {
    const draft: string | null = this.draft();
    return draft === null ? this.value() : parse(draft);
  });

  /**
   * Property canDecrement
   * @readonly
   *
   * @description
   * Whether the decrement button is enabled: the field is editable and the typed or committed value
   * is above `min`.
   *
   * @type {Signal<boolean>}
   */
  protected readonly canDecrement: Signal<boolean> = computed(() => {
    const value: number | null = this.current();
    const min: number | undefined = this.min();
    return !this.locked() && !(value !== null && min !== undefined && value <= min);
  });

  /**
   * Property canIncrement
   * @readonly
   *
   * @description
   * Whether the increment button is enabled: the field is editable and the typed or committed value
   * is below `max`.
   *
   * @type {Signal<boolean>}
   */
  protected readonly canIncrement: Signal<boolean> = computed(() => {
    const value: number | null = this.current();
    const max: number | undefined = this.max();
    return !this.locked() && !(value !== null && max !== undefined && value >= max);
  });

  /**
   * Property fractional
   * @readonly
   *
   * @description
   * Whether a committed value can have decimals, which lets the user type a decimal separator.
   *
   * @type {Signal<boolean>}
   */
  protected readonly fractional: Signal<boolean> = computed(
    () => decimalsOf(this.step()) > 0 || decimalsOf(this.min()) > 0,
  );

  /**
   * Property text
   * @readonly
   *
   * @description
   * Text shown in the input: the draft being typed, or the value in the locale's notation.
   *
   * @type {Signal<string>}
   */
  protected readonly text: Signal<string> = computed(() => {
    const draft: string | null = this.draft();
    if (draft !== null) return draft;
    const value: number | null = this.value();
    return value === null ? '' : plain(value).replace('.', this.separator);
  });

  /**
   * Property buttonSize
   * @readonly
   *
   * @description
   * Size of the step buttons for the field size.
   *
   * @type {Signal<CwButtonSize>}
   */
  protected readonly buttonSize: Signal<CwButtonSize> = computed(() => BUTTON_SIZES[this.size()]);

  /**
   * Property inputClasses
   * @readonly
   *
   * @description
   * Literal field, focus and size classes of the input.
   *
   * @type {Signal<string>}
   */
  protected readonly inputClasses: Signal<string> = computed(
    () => `${INPUT_BASE} ${ɵFOCUS_FIELD} ${INPUT_SIZES[this.size()]}`,
  );

  /**
   * Property showInvalid
   * @readonly
   *
   * @description
   * Whether the invalid state should be shown, once the user changed or left the field.
   *
   * @type {Signal<boolean>}
   */
  public readonly showInvalid: Signal<boolean> = computed(() => {
    const shown: boolean = this.touched() || this.accessorTouched() || this.changed();
    if (this.invalid() && shown) return true;
    this.controlEvents();
    const control: NgControl | null = this.ngControl;
    return !!control && control.invalid === true && (shown || control.touched === true);
  });
  // #endregion

  // #region Constructor
  /**
   * Constructor
   * @constructor
   *
   * @description
   * Registers the field as the form value accessor when a form control is bound.
   */
  public constructor() {
    // Reactive and template-driven forms: this field is the control's value accessor. Set here
    // rather than through NG_VALUE_ACCESSOR, so the field can read the control's validity.
    if (this.ngControl) this.ngControl.valueAccessor = this;
    // The input is the only Tab stop (the arrows step), so a button disabled at a bound never
    // drops the focus. Set after the first render: `cwButton` binds `tabindex` on its host and
    // would remove a template attribute, but leaves a property it never changes on a `<button>`.
    afterNextRender(() => {
      for (const button of this.stepButtons()) button.nativeElement.tabIndex = -1;
      // `formControlName` assigns its control after registering the accessor: follow it now.
      this.watchControl();
    });
    inject(DestroyRef).onDestroy(() => {
      this.watching?.unsubscribe();
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method focus
   * @method focus
   *
   * @description
   * Moves focus to the native input.
   *
   * @param {FocusOptions} [options] - Optional browser focus behavior.
   */
  public focus(options?: FocusOptions): void {
    this.field().nativeElement.focus(options);
  }

  /**
   * Method writeValue
   * @method writeValue
   *
   * @description
   * Sets a value received from the form, as given: a non-finite or non-number value empties the
   * field. A draft being typed is discarded.
   *
   * @param {unknown} value - Value supplied by the form control.
   */
  public writeValue(value: unknown): void {
    this.draft.set(null);
    this.value.set(typeof value === 'number' && Number.isFinite(value) ? value : null);
  }

  /**
   * Method registerOnChange
   * @method registerOnChange
   *
   * @description
   * Registers the form value-change callback.
   *
   * @param {(value: number | null) => void} fn - Callback notified when the value changes.
   */
  public registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
    this.watchControl();
  }

  /**
   * Method registerOnTouched
   * @method registerOnTouched
   *
   * @description
   * Registers the form touched callback.
   *
   * @param {() => void} fn - Callback notified when the field is touched.
   */
  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /**
   * Method setDisabledState
   * @method setDisabledState
   *
   * @description
   * Updates the disabled state supplied by the form.
   *
   * @param {boolean} isDisabled - Disabled state supplied by the form.
   */
  public setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  /**
   * Method stepBy
   * @method stepBy
   *
   * @description
   * Commits the draft, then moves the value by a number of steps, snapped and clamped. A move that
   * would go the other way (a value set beyond a bound) is ignored.
   *
   * @param {number} steps - Signed number of steps: 1 up, -1 down, ±10 for a page.
   */
  protected stepBy(steps: number): void {
    if (this.locked()) return;
    this.commit();
    const current: number | null = this.value();
    if (current === null) {
      this.update(this.normalize(steps > 0 ? (this.min() ?? 0) : (this.max() ?? 0)));
      return;
    }
    const next: number = this.normalize(current + steps * this.step());
    if (steps > 0 ? next > current : next < current) this.update(next);
  }

  /**
   * Method onInput
   * @method onInput
   *
   * @description
   * Keeps an acceptable typed text as the draft; restores the previous text, caret included, when
   * the typed character is refused.
   */
  protected onInput(): void {
    const element: HTMLInputElement = this.field().nativeElement;
    const typed: string = element.value;
    if (this.accepts(typed)) {
      this.draft.set(typed);
      return;
    }
    const previous: string = this.text();
    const caret: number = Math.max(
      0,
      (element.selectionStart ?? typed.length) - (typed.length - previous.length),
    );
    element.value = previous;
    element.setSelectionRange(caret, caret);
  }

  /**
   * Method onKeydown
   * @method onKeydown
   *
   * @description
   * Applies the spin button keys: ↑ ↓ one step, Page Up and Page Down ten steps, Home and End the
   * bounds when set, Enter commits the typed text. Other keys keep their text-editing behavior.
   *
   * @param {KeyboardEvent} event - Key pressed in the input.
   */
  protected onKeydown(event: KeyboardEvent): void {
    if (this.locked()) return;
    const min: number | undefined = this.min();
    const max: number | undefined = this.max();
    switch (event.key) {
      case 'ArrowUp':
        this.stepBy(1);
        break;
      case 'ArrowDown':
        this.stepBy(-1);
        break;
      case 'PageUp':
        this.stepBy(10);
        break;
      case 'PageDown':
        this.stepBy(-10);
        break;
      case 'Home':
        if (min === undefined) return;
        this.commit();
        this.update(this.normalize(min));
        break;
      case 'End':
        if (max === undefined) return;
        this.commit();
        this.update(this.normalize(max));
        break;
      case 'Enter':
        // Enter commits without submitting: a form submits on a second Enter, once the value shows.
        if (this.draft() === null) return;
        this.commit();
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  /**
   * Method onBlur
   * @method onBlur
   *
   * @description
   * Commits the typed text and marks the field touched.
   */
  protected onBlur(): void {
    this.commit();
    this.accessorTouched.set(true);
    this.onTouched();
    this.touch.emit();
  }

  /**
   * Method commit
   * @method commit
   *
   * @description
   * Turns the draft into the value: parsed, snapped and clamped, or null when empty.
   */
  private commit(): void {
    const draft: string | null = this.draft();
    if (draft === null) return;
    this.draft.set(null);
    const parsed: number | null = parse(draft);
    this.update(parsed === null ? null : this.normalize(parsed));
    // The value may equal the previous one while the text differs (« 007 »): show the value again.
    this.field().nativeElement.value = this.text();
  }

  /**
   * Method normalize
   * @method normalize
   *
   * @description
   * Snaps a number to the `step` grid counted from `min` (or 0), then clamps it to the bounds.
   *
   * @param {number} value - Number to normalize.
   *
   * @returns {number} The nearest allowed value.
   */
  private normalize(value: number): number {
    const min: number | undefined = this.min();
    const max: number | undefined = this.max();
    const step: number = this.step();
    const base: number = min ?? 0;
    let next: number = base + Math.round((value - base) / step) * step;
    if (max !== undefined && next > max) next = max;
    if (min !== undefined && next < min) next = min;
    const decimals: number = Math.max(decimalsOf(step), decimalsOf(min), decimalsOf(max));
    return Number(next.toFixed(Math.min(decimals, MAX_DECIMALS)));
  }

  /**
   * Method accepts
   * @method accepts
   *
   * @description
   * Whether a typed text can lead to a number: digits, a leading minus sign when `min` allows a
   * negative value, one decimal separator when the value can be fractional.
   *
   * @param {string} text - Text of the input after the keystroke.
   *
   * @returns {boolean} True when the text is kept.
   */
  private accepts(text: string): boolean {
    const min: number | undefined = this.min();
    const sign: string = min === undefined || min < 0 ? '-?' : '';
    const decimals: string = this.fractional() ? '(?:[.,]\\d*)?' : '';
    return new RegExp(`^${sign}\\d*${decimals}$`).test(text);
  }

  /**
   * Method watchControl
   * @method watchControl
   *
   * @description
   * Counts the bound form control's events in `controlEvents`, once the control exists. A control
   * made untouched or pristine again (`reset()`, `markAsUntouched()`, `markAsPristine()`) also
   * forgets the field's own interaction, so a reset value is not shown invalid before the user acts.
   * Does nothing without a Reactive or template-driven control, when it is already followed, or
   * under Signal Forms, whose state is already made of signals.
   */
  private watchControl(): void {
    const control: AbstractControl | null = this.ngControl?.control ?? null;
    if (!(control instanceof AbstractControl) || control === this.watched) return;
    this.watching?.unsubscribe();
    this.watched = control;
    this.watching = control.events.subscribe((event: ControlEvent) => {
      if (event instanceof TouchedChangeEvent && !event.touched) {
        this.accessorTouched.set(false);
        this.changed.set(false);
      } else if (event instanceof PristineChangeEvent && event.pristine) {
        this.changed.set(false);
      }
      this.controlEvents.update((count: number) => count + 1);
    });
    this.controlEvents.update((count: number) => count + 1);
  }

  /**
   * Method update
   * @method update
   *
   * @description
   * Writes a changed value and reports it to the model and the form.
   *
   * @param {number | null} next - Committed value.
   */
  private update(next: number | null): void {
    if (next === this.value()) return;
    this.changed.set(true);
    this.value.set(next);
    this.onChange(next);
  }
  // #endregion
}
