import {
  Component,
  computed,
  inject,
  input,
  numberAttribute,
  type InputSignal,
  type InputSignalWithTransform,
  type Signal,
} from '@angular/core';
import { ɵLOCALE, ɵperLocale } from '@cadenway/ui/core';

import type { CwProgressSize, CwProgressState, CwProgressVariant } from './progress.types';

/**
 * Constant TRACK
 *
 * @description
 * Literal Progress sheet classes for the full-width track, kept visible to Tailwind.
 *
 * @type {string}
 */
const TRACK: string = 'relative block w-full rounded-full bg-track';

/**
 * Constant CLIPPED
 *
 * @description
 * Clips the fill to the rounded track; dropped while an expected-progress tick, taller than the
 * track, is drawn (mockup `App.dc.html`, goals: a 14 px tick over a 6 px bar). The fill stays inside
 * the track either way, since its width is clamped and it is rounded itself.
 *
 * @type {string}
 */
const CLIPPED: string = 'overflow-hidden';

/**
 * Constant MARKER
 *
 * @description
 * The expected-progress tick: one pixel wide, 14 px high, centred on the track (mockup
 * `App.dc.html`, goals, “Vertical tick: progress expected at this date”).
 *
 * @type {string}
 */
const MARKER: string =
  'pointer-events-none absolute top-1/2 h-3.5 w-px -translate-x-1/2 -translate-y-1/2 bg-foreground/50';

/**
 * Constant SIZES
 *
 * @description
 * Track-height classes for each supported progress size.
 *
 * @type {Record<CwProgressSize, string>}
 */
const SIZES: Record<CwProgressSize, string> = {
  sm: 'h-1',
  default: 'h-1.5',
  lg: 'h-2',
};

/**
 * Constant FILLS
 *
 * @description
 * Fill-color classes for neutral, successful, destructive and brand progress. Ink stays the
 * default (amethyst is not a fill by default); `primary` opts into the mockup's violet bar.
 *
 * @type {Record<CwProgressVariant, string>}
 */
const FILLS: Record<CwProgressVariant, string> = {
  default: 'bg-foreground',
  success: 'bg-jade',
  destructive: 'bg-destructive',
  primary: 'bg-primary',
};

/**
 * Constant DETERMINATE
 *
 * @description
 * Fill and width-transition classes used when a progress amount is known.
 *
 * @type {string}
 */
const DETERMINATE: string =
  'block h-full rounded-full transition-[width] duration-300 ease-snap motion-reduce:transition-none';

/**
 * Constant INDETERMINATE
 *
 * @description
 * Segment and animation classes used when the progress amount is unknown.
 *
 * @type {string}
 */
const INDETERMINATE: string =
  'absolute inset-y-0 left-[30%] block w-2/5 animate-pulse rounded-full motion-reduce:animate-none';

/**
 * Constant PERCENT_FORMAT
 *
 * @description
 * Default value text of a locale: the share of `max` as a whole percentage (“40%” in `en-US`,
 * “40 %” in `de-DE`), built once per locale so that every progress bar of the page shares it.
 *
 * @type {(locale: string) => (share: number) => string}
 */
const PERCENT_FORMAT: (locale: string) => (share: number) => string = ɵperLocale(
  (locale: string) => {
    const percent: Intl.NumberFormat = new Intl.NumberFormat(locale, {
      style: 'percent',
      maximumFractionDigits: 0,
    });
    return (share: number): string => percent.format(share);
  },
);

/**
 * Function nullableNumber
 *
 * @description
 * Converts a template value to a number while preserving empty values as an unknown amount.
 *
 * @param {unknown} value - Value supplied to the progress input.
 *
 * @returns {number | null} Converted number, or null for null, undefined or an empty string.
 */
function nullableNumber(value: unknown): number | null {
  return value === null || value === undefined || value === '' ? null : numberAttribute(value);
}

/**
 * Class CwProgress
 * @class CwProgress
 *
 * @description
 * A progress bar: how far an operation or a set of items has gone, on a `track` with an ink fill,
 * or jade or grenat when the color carries a meaning (Progress sheet of the Design System
 * artifact).
 *
 * The host is the `role="progressbar"` element, named by the required `ariaLabel`, with
 * `aria-valuemin` 0, `aria-valuemax` `max` and `aria-valuenow` `value` (clamped to the range).
 * `value` `null` is an unknown amount: a pulsing segment and no `aria-valuenow`. `valueText` is the
 * `aria-valuetext` (“2 of 5”), the rounded percentage in the provided locale by default (“40%” in
 * `en-US`). The bar never carries the information alone:
 * write the value next to it, and announce the end of a long operation once (CDK `LiveAnnouncer`),
 * not every percentage. `expected` draws a decorative tick where the progress is expected by now
 * (the goals of the mockup). Style hooks: `data-state`, `data-variant`, `data-size`.
 */
@Component({
  selector: 'cw-progress',
  host: {
    role: 'progressbar',
    '[class]': 'classes()',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-valuemin]': 'state() === "indeterminate" ? null : 0',
    '[attr.aria-valuemax]': 'state() === "indeterminate" ? null : max()',
    '[attr.aria-valuenow]': 'clamped()',
    '[attr.aria-valuetext]': 'text()',
    '[attr.data-state]': 'state()',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
  },
  templateUrl: './progress.component.html',
})
export class CwProgress {
  // #region Properties
  /**
   * Property value
   * @readonly
   *
   * @description
   * Input carrying the completed amount; null represents unknown progress.
   *
   * @type {InputSignalWithTransform<number | null, unknown>}
   * @default null
   */
  public readonly value: InputSignalWithTransform<number | null, unknown> = input<
    number | null,
    unknown
  >(null, { transform: nullableNumber });

  /**
   * Property max
   * @readonly
   *
   * @description
   * Input carrying the amount at completion; for example, a value of two with max five is two of five.
   *
   * @type {InputSignalWithTransform<number, unknown>}
   * @default 100
   */
  public readonly max: InputSignalWithTransform<number, unknown> = input(100, {
    transform: numberAttribute,
  });

  /**
   * Property variant
   * @readonly
   *
   * @description
   * Input selecting the semantic fill color.
   *
   * @type {InputSignal<CwProgressVariant>}
   * @default 'default'
   */
  public readonly variant: InputSignal<CwProgressVariant> = input<CwProgressVariant>('default');

  /**
   * Property size
   * @readonly
   *
   * @description
   * Input selecting the height of the track.
   *
   * @type {InputSignal<CwProgressSize>}
   * @default 'default'
   */
  public readonly size: InputSignal<CwProgressSize> = input<CwProgressSize>('default');

  /**
   * Property ariaLabel
   * @readonly
   *
   * @description
   * Required accessible name describing what the progress bar measures.
   *
   * @type {InputSignal<string>}
   */
  public readonly ariaLabel: InputSignal<string> = input.required<string>();

  /**
   * Property valueText
   * @readonly
   *
   * @description
   * Optional accessible value text; null uses the rounded percentage for known progress.
   *
   * @type {InputSignal<string | null>}
   * @default null
   */
  public readonly valueText: InputSignal<string | null> = input<string | null>(null);

  /**
   * Property expected
   * @readonly
   *
   * @description
   * Input carrying the amount expected by now, in the unit of `value`: a thin vertical tick over the
   * track at that point, clamped to the range (mockup `App.dc.html`, the goals: the progress
   * expected at this date). Null, the default, draws none. The tick is decorative: say what it means
   * in visible text or in `valueText` (“40%, expected 55%”).
   *
   * @type {InputSignalWithTransform<number | null, unknown>}
   * @default null
   */
  public readonly expected: InputSignalWithTransform<number | null, unknown> = input<
    number | null,
    unknown
  >(null, { transform: nullableNumber });

  /**
   * Property formatPercent
   * @readonly
   *
   * @description
   * Writes a share of `max` as a whole percentage in the provided locale.
   *
   * @type {(share: number) => string}
   */
  private readonly formatPercent: (share: number) => string = PERCENT_FORMAT(inject(ɵLOCALE));

  /**
   * Property expectedPercent
   * @readonly
   *
   * @description
   * Position of the expected-progress tick in percent of the track, or null without a tick (no
   * `expected`, a non-numeric one, or a non-positive `max`).
   *
   * @type {Signal<number | null>}
   */
  protected readonly expectedPercent: Signal<number | null> = computed(() => {
    const expected: number | null = this.expected();
    const max: number = this.max();
    if (expected === null || Number.isNaN(expected) || max <= 0) return null;
    return (Math.min(Math.max(expected, 0), max) * 100) / max;
  });

  /**
   * Property markerClasses
   * @readonly
   *
   * @description
   * Classes of the expected-progress tick.
   *
   * @type {string}
   */
  protected readonly markerClasses: string = MARKER;

  /**
   * Property clamped
   * @readonly
   *
   * @description
   * Known progress clamped between zero and max when max is non-negative, or null for unknown or
   * non-numeric input. A negative max is returned as the upper bound.
   *
   * @type {Signal<number | null>}
   */
  protected readonly clamped: Signal<number | null> = computed(() => {
    const value: number | null = this.value();
    if (value === null || Number.isNaN(value)) return null;
    return Math.min(Math.max(value, 0), this.max());
  });

  /**
   * Property percent
   * @readonly
   *
   * @description
   * Fill percentage; zero for unknown progress or a non-positive maximum.
   *
   * @type {Signal<number>}
   */
  protected readonly percent: Signal<number> = computed(() => {
    const value: number | null = this.clamped();
    const max: number = this.max();
    return value === null || max <= 0 ? 0 : (value / max) * 100;
  });

  /**
   * Property state
   * @readonly
   *
   * @description
   * Whether the progress is indeterminate, complete or still loading.
   *
   * @type {Signal<CwProgressState>}
   */
  protected readonly state: Signal<CwProgressState> = computed<CwProgressState>(() => {
    const value: number | null = this.clamped();
    if (value === null) return 'indeterminate';
    return value >= this.max() ? 'complete' : 'loading';
  });

  /**
   * Property text
   * @readonly
   *
   * @description
   * Accessible value text: the supplied text, a rounded percentage, or null for unknown progress.
   *
   * @type {Signal<string | null>}
   */
  protected readonly text: Signal<string | null> = computed(() => {
    if (this.state() === 'indeterminate') return this.valueText();
    return this.valueText() ?? this.formatPercent(Math.round(this.percent()) / 100);
  });

  /**
   * Property classes
   * @readonly
   *
   * @description
   * Track classes combined with the selected height.
   *
   * @type {Signal<string>}
   */
  protected readonly classes: Signal<string> = computed(
    () => `${TRACK} ${SIZES[this.size()]}${this.expectedPercent() === null ? ` ${CLIPPED}` : ''}`,
  );

  /**
   * Property determinateClasses
   * @readonly
   *
   * @description
   * Known-progress fill classes combined with the selected color.
   *
   * @type {Signal<string>}
   */
  protected readonly determinateClasses: Signal<string> = computed(
    () => `${DETERMINATE} ${FILLS[this.variant()]}`,
  );

  /**
   * Property indeterminateClasses
   * @readonly
   *
   * @description
   * Unknown-progress segment classes combined with the selected color.
   *
   * @type {Signal<string>}
   */
  protected readonly indeterminateClasses: Signal<string> = computed(
    () => `${INDETERMINATE} ${FILLS[this.variant()]}`,
  );
  // #endregion
}
