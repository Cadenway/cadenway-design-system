import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  HostAttributeToken,
  inject,
  input,
  type InputSignal,
  type InputSignalWithTransform,
  type Signal,
} from '@angular/core';
import { ɵFOCUS } from '@cadenway/ui/core';

import {
  BADGE_DECORATIONS,
  BADGE_DOT_BASE,
  BADGE_DOTS,
  BADGE_LAYOUT,
  BADGE_RADII,
  BADGE_SIZES,
  BADGE_TONE_HOVERS,
  BADGE_TONES,
  BADGE_VARIANTS,
  BADGE_VEIL,
} from './badge.constants';
import type { CwBadgeShape, CwBadgeSize, CwBadgeTone, CwBadgeVariant } from './badge.types';

/**
 * Class CwBadge
 * @class CwBadge
 *
 * @description
 * A short label: a tag, a counter, a “New” mention, a status or a priority (Badge sheet of the
 * Design System artifact). Not interactive by default.
 *
 * Put it on a `<span>`; on an `<a>` or a `<button>` when it leads somewhere or acts, and only then
 * does it take the hover veil and the keyboard focus ring. On `<button>` it sets `type="button"` when
 * no type is given. `disabled` is native on `<button>`; on `<a>` it sets `aria-disabled`, removes the
 * link from the tab order and swallows clicks. A counter doubles its number with a visually hidden
 * text (“12 comments”). Listen to the native `(click)`. No animation (sheet, "Motion").
 *
 * A badge that reports a state takes a `tone` (`success`, `warning`, `error`): a soft tinted
 * background and a readable text in both themes replace the variant's colours, and `data-tone`
 * reflects it. `dot` adds a small decorative dot before the label, in the tone's vivid hue, and
 * `shape="pill"` rounds the ends; together they draw the goal health pill of the mockup
 * (`App.dc.html`, goals). The dot is hidden from assistive technologies: the label carries the
 * meaning.
 */
@Component({
  selector: 'span[cwBadge], a[cwBadge], button[cwBadge]',
  host: {
    '[class]': 'classes()',
    '[attr.type]': 'type()',
    '[attr.disabled]': 'isButton && disabled() ? "" : null',
    '[attr.aria-disabled]': 'isLink && disabled() ? "true" : null',
    '[attr.tabindex]': 'isLink && disabled() ? -1 : null',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[attr.data-tone]': 'tone()',
    '[attr.data-shape]': 'shape()',
  },
  templateUrl: './badge.component.html',
})
export class CwBadge {
  // #region Properties
  /**
   * Property variant
   * @readonly
   *
   * @description
   * Input selecting the visual appearance of the badge.
   *
   * @type {InputSignal<CwBadgeVariant>}
   * @default 'default'
   */
  public readonly variant: InputSignal<CwBadgeVariant> = input<CwBadgeVariant>('default');

  /**
   * Property size
   * @readonly
   *
   * @description
   * Input selecting the badge height: 22 pixels by default or 18 pixels for `sm`.
   *
   * @type {InputSignal<CwBadgeSize>}
   * @default 'default'
   */
  public readonly size: InputSignal<CwBadgeSize> = input<CwBadgeSize>('default');

  /**
   * Property tone
   * @readonly
   *
   * @description
   * Input giving the badge a semantic colour; when set, its tinted background and text replace the
   * variant's colours and border, while the variant's other styling (the `link` underline) stays.
   * On a link or a button the hover cue is a border in the tone's hue instead of the veil. Null keeps
   * the variant's appearance.
   *
   * @type {InputSignal<CwBadgeTone | null>}
   * @default null
   */
  public readonly tone: InputSignal<CwBadgeTone | null> = input<CwBadgeTone | null>(null);

  /**
   * Property shape
   * @readonly
   *
   * @description
   * Input selecting the corners: the size's radius by default, fully rounded ends for `pill`.
   *
   * @type {InputSignal<CwBadgeShape>}
   * @default 'default'
   */
  public readonly shape: InputSignal<CwBadgeShape> = input<CwBadgeShape>('default');

  /**
   * Property dot
   * @readonly
   *
   * @description
   * Input adding a 6 pixel decorative dot before the label, filled with the tone's hue or, without
   * a tone, with the text colour. It is `aria-hidden`.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @default false
   */
  public readonly dot: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property disabled
   * @readonly
   *
   * @description
   * Input disabling a clickable badge natively on buttons and through `aria-disabled` on links.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @default false
   */
  public readonly disabled: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property element
   * @readonly
   *
   * @description
   * Native host used to determine interaction and guard disabled link clicks.
   *
   * @type {HTMLElement}
   */
  private readonly element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /**
   * Property isButton
   * @readonly
   *
   * @description
   * Whether the badge is hosted on a native button.
   *
   * @type {boolean}
   */
  protected readonly isButton: boolean = this.element.tagName === 'BUTTON';

  /**
   * Property isLink
   * @readonly
   *
   * @description
   * Whether the badge is hosted on a native link.
   *
   * @type {boolean}
   */
  protected readonly isLink: boolean = this.element.tagName === 'A';

  /**
   * Property declaredType
   * @readonly
   *
   * @description
   * Native type attribute supplied by the consumer, or null when it is absent.
   *
   * @type {string | null}
   */
  private readonly declaredType: string | null = inject(new HostAttributeToken('type'), {
    optional: true,
  });

  /**
   * Property classes
   * @readonly
   *
   * @description
   * Computed appearance, size and shape classes, including a focus ring for interactive hosts. A
   * tone replaces the variant's colour classes rather than adding to them, so that no two
   * background or text utilities compete, and swaps the hover veil for a border in its hue so the
   * text keeps its contrast on hover.
   *
   * @type {Signal<string>}
   */
  protected readonly classes: Signal<string> = computed(() => {
    const tone: CwBadgeTone | null = this.tone();
    const variant: CwBadgeVariant = this.variant();
    const colours: string = tone ? BADGE_TONES[tone] : BADGE_VARIANTS[variant];
    const hover: string = tone ? BADGE_TONE_HOVERS[tone] : BADGE_VEIL;
    const radius: string = BADGE_RADII[this.shape()][this.size()];
    return [
      BADGE_LAYOUT,
      hover,
      colours,
      BADGE_DECORATIONS[variant],
      BADGE_SIZES[this.size()],
      radius,
      this.isButton || this.isLink ? ɵFOCUS : '',
    ]
      .filter(Boolean)
      .join(' ');
  });

  /**
   * Property dotClasses
   * @readonly
   *
   * @description
   * Computed classes of the leading dot: the tone's hue, or the text colour without a tone.
   *
   * @type {Signal<string>}
   */
  protected readonly dotClasses: Signal<string> = computed(() => {
    const tone: CwBadgeTone | null = this.tone();
    return `${BADGE_DOT_BASE} ${tone ? BADGE_DOTS[tone] : 'bg-current'}`;
  });
  // #endregion

  // #region Constructor
  /**
   * Constructor
   * @constructor
   *
   * @description
   * Installs a capture-phase guard that suppresses disabled link clicks before consumer listeners.
   */
  public constructor() {
    // Capture phase: the guard runs before the consumer's own (click) listener on the same element.
    this.element.addEventListener(
      'click',
      (event) => {
        if (this.isLink && this.disabled()) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      },
      { capture: true },
    );
  }
  // #endregion

  // #region Methods
  /**
   * Method type
   * @method type
   *
   * @description
   * Uses the declared button type or defaults to `button` to avoid accidental form submission.
   *
   * @returns {string | null} Button type, or null for a span or link host.
   */
  protected type(): string | null {
    // A button without a type would submit its form by accident.
    return this.isButton ? (this.declaredType ?? 'button') : null;
  }
  // #endregion
}
