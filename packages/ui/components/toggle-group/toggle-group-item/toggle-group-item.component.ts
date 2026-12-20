import {
  booleanAttribute,
  Component,
  computed,
  effect,
  ElementRef,
  forwardRef,
  HostAttributeToken,
  inject,
  input,
  type InputSignal,
  type InputSignalWithTransform,
  type Signal,
  signal,
  type WritableSignal,
} from '@angular/core';
import type { FocusableOption } from '@angular/cdk/a11y';
import { CwRipple, ɵFOCUS_INSET } from '@cadenway/ui/core';

import { CwToggleGroup } from '../toggle-group.component';
import { TOGGLE_GROUP_ITEM } from '../toggle-group-item.token';
import type { CwToggleGroupSize, CwToggleGroupVariant } from '../toggle-group.types';

/* Literal class strings (Toggle Group sheet and preview of the Design System artifact), so Tailwind
   finds them in the compiled package. The items carry the classes of the Toggle sheet ("same
   classes as Toggle"); they are repeated here because one entry point never reaches into another's
   internals. Icons are `ng-icon`: their size goes through `--ng-icon__size`. */
/**
 * Constant ITEM_BASE
 *
 * @description
 * Shared toggle item layout and interaction classes. In Windows forced-colors mode the browser
 * replaces the veil and tint that mark an item as on, so the on item's border turns `Highlight`, a
 * system color forced-colors mode keeps.
 *
 * @type {string}
 */
const ITEM_BASE: string =
  'relative isolate overflow-hidden inline-flex items-center justify-center font-medium ' +
  'transition-[color,background-color,border-color,box-shadow] motion-reduce:transition-none ' +
  'disabled:pointer-events-none disabled:opacity-50 ' +
  '[&_ng-icon]:pointer-events-none [&_ng-icon]:shrink-0 ' +
  'forced-colors:data-[state=on]:border-[color:Highlight]';

/**
 * Constant ITEM_FOCUS
 *
 * @description
 * Focus ring of every item: offset from the item, except in a `segmented` track where the ring is
 * drawn inside the item so the track's padding does not clip it.
 *
 * @type {Record<'offset' | 'inset', string>}
 */
const ITEM_FOCUS: Record<'offset' | 'inset', string> = {
  offset:
    'outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  inset: ɵFOCUS_INSET,
};

/**
 * Constant ITEM_VARIANTS
 *
 * @description
 * Visual classes for each group variant. Mockup `App.dc.html`: a selected outline chip takes the
 * `selected` veil and a `line-control` border, its icon colored through `--ng-icon__color` (the
 * activity type chips), a swatch
 * is a 32 px circle ringed in violet when chosen (the onboarding space colors). Mockup
 * `Vitrine.dc.html`: a chosen text size tile is `border-primary` ringed in violet over a
 * `primary/6` fill. `default` items gain a transparent border in forced-colors mode only, so the on
 * item can show its `Highlight` border without changing the regular layout.
 *
 * @type {Record<CwToggleGroupVariant, string>}
 */
const ITEM_VARIANTS: Record<CwToggleGroupVariant, string> = {
  default:
    'bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground ' +
    'forced-colors:border forced-colors:border-transparent ' +
    'data-[state=on]:bg-selected data-[state=on]:text-foreground data-[state=on]:hover:bg-selected',
  outline:
    'border border-input bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground ' +
    'data-[state=on]:border-line-control data-[state=on]:bg-selected data-[state=on]:text-foreground data-[state=on]:hover:bg-selected ' +
    'data-[state=on]:[&_ng-icon]:[--ng-icon__color:var(--primary)]',
  swatch:
    'size-8 shrink-0 rounded-full p-0.5 ring-2 ring-transparent data-[state=on]:ring-primary/60 ' +
    '*:size-full *:rounded-full',
  // Mockup App.dc.html, Gantt "Time scale": a 24 px item in a 28 px track, the chosen one raised.
  segmented:
    'h-6 rounded-md border border-transparent px-2 text-xs text-muted-foreground hover:bg-background/50 hover:text-foreground ' +
    'data-[state=on]:border-border data-[state=on]:bg-background data-[state=on]:text-foreground dark:data-[state=on]:bg-secondary',
  // Mockup Vitrine.dc.html, the text size tiles: 76 px, the content stacked, the chosen one ringed.
  // A long label wraps, even inside a word, and the tile grows rather than clip it.
  // The ring of the on tile yields to the focus ring, which uses the same box shadow.
  tile:
    'min-h-19 w-full min-w-0 flex-col gap-1 rounded-xl border border-line bg-background px-3 py-2 text-center text-xs tabular-nums text-muted-foreground ' +
    'whitespace-normal [overflow-wrap:anywhere] ' +
    'hover:border-line-strong hover:text-foreground ' +
    'data-[state=on]:border-primary data-[state=on]:bg-primary/6 data-[state=on]:text-foreground ' +
    'data-[state=on]:not-focus-visible:ring-1 data-[state=on]:not-focus-visible:ring-primary',
};

/**
 * Constant ITEM_SIZES
 *
 * @description
 * Dimension classes for each group size.
 *
 * @type {Record<CwToggleGroupSize, string>}
 */
const ITEM_SIZES: Record<CwToggleGroupSize, string> = {
  xs: 'h-7 min-w-7 gap-1.5 rounded-md px-2 text-xs [&_ng-icon]:[--ng-icon__size:0.875rem]',
  sm: 'h-7 min-w-7 gap-2 rounded-md px-1.5 text-sm [&_ng-icon]:[--ng-icon__size:1rem]',
  default: 'h-8 min-w-8 gap-2 rounded-lg px-2 text-sm [&_ng-icon]:[--ng-icon__size:1rem]',
  lg: 'h-9 min-w-9 gap-2 rounded-lg px-2.5 text-sm [&_ng-icon]:[--ng-icon__size:1rem]',
};

/**
 * Class CwToggleGroupItem
 * @class CwToggleGroupItem
 *
 * @description
 * One option of a `cw-toggle-group`: put it on a native `<button>` with its `value`.
 *
 * Takes the variant and size of its group, `role="radio"` and `aria-checked` in single choice,
 * `aria-pressed` in multiple choice, `data-state="on|off"`, and `tabindex` 0 only on the group's Tab
 * stop. Sets `type="button"` when no type is given. An icon-only item needs an `aria-label`. Every
 * press draws the ripple (`CwRipple`), except under reduced motion. In a `swatch` group the item is
 * a 32 px circle whose projected child (a colored span, a check inside it when on) fills it; it
 * needs an `aria-label`, the color's name. In a `tile` group the item is a tile 76 px high at least
 * that stacks its projected content, centered and 4 px apart, such as a decorative sample over a
 * label; the text is centered `text-xs` with tabular numbers and wraps, even inside a word, rather
 * than overflow the tile, which grows; the sample sets its own size. Items may come from
 * a `@for`: until Angular has set an item's `value`, the group treats it as off (`hasValue`).
 */
@Component({
  selector: 'button[cwToggleGroupItem]',
  providers: [{ provide: TOGGLE_GROUP_ITEM, useExisting: forwardRef(() => CwToggleGroupItem) }],
  hostDirectives: [CwRipple],
  host: {
    '[class]': 'classes()',
    '[attr.type]': 'type',
    '[attr.role]': 'single() ? "radio" : null',
    '[attr.aria-checked]': 'single() ? on() : null',
    '[attr.aria-pressed]': 'single() ? null : on()',
    '[attr.data-state]': 'on() ? "on" : "off"',
    '[attr.disabled]': 'isDisabled() ? "" : null',
    '[attr.tabindex]': 'group.tabStop() === this ? 0 : -1',
    '(click)': 'group.activate(this)',
    '(focus)': 'group.focused(this)',
  },
  templateUrl: './toggle-group-item.component.html',
})
export class CwToggleGroupItem {
  // #region Properties
  /**
   * Property value
   * @readonly
   *
   * @description
   * Value this item stands for in the group's value.
   *
   * @type {InputSignal<string>}
   */
  public readonly value: InputSignal<string> = input.required<string>();

  /**
   * Property disabled
   * @readonly
   *
   * @description
   * Disables this item; the arrow keys skip it.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   */
  public readonly disabled: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property group
   * @readonly
   *
   * @description
   * Containing group providing shared selection and styling.
   *
   * @type {CwToggleGroup}
   */
  protected readonly group: CwToggleGroup = inject(CwToggleGroup);

  /**
   * Property element
   * @readonly
   *
   * @description
   * Native button used for focus.
   *
   * @type {HTMLButtonElement}
   */
  private readonly element: HTMLButtonElement =
    inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;

  /**
   * Property type
   * @readonly
   *
   * @description
   * Declared button type or a safe button default.
   *
   * @type {string}
   */
  protected readonly type: string =
    inject(new HostAttributeToken('type'), { optional: true }) ?? 'button';

  /**
   * Property isDisabled
   * @readonly
   *
   * @description
   * Whether the item or its group is disabled.
   *
   * @type {Signal<boolean>}
   */
  public readonly isDisabled: Signal<boolean> = computed(
    () => this.disabled() || this.group.isDisabled(),
  );

  /**
   * Property keyOption
   * @readonly
   *
   * @description
   * Stable focus-manager adapter for this item.
   *
   * @type {FocusableOption}
   */
  public readonly keyOption: FocusableOption = optionOf(this, this.group);

  /**
   * Property initialized
   * @readonly
   *
   * @description
   * Set when Angular first checks the item, that is once it has set the required `value` input.
   *
   * @type {WritableSignal<boolean>}
   */
  private readonly initialized: WritableSignal<boolean> = signal(false);

  /**
   * Property hasValue
   * @readonly
   *
   * @description
   * Whether `value` can be read. The group reads every item's value to place its Tab stop, from the
   * host bindings of each item; in a `@for`, each item is its own view and the first one is checked
   * before the next ones have their inputs, so reading their required `value` would throw NG0950.
   * The group treats the items for which this is still false as off, and places its Tab stop again
   * once they turn true.
   *
   * @type {Signal<boolean>}
   */
  public readonly hasValue: Signal<boolean> = this.initialized.asReadonly();

  /**
   * Property single
   * @readonly
   *
   * @description
   * Whether the group uses single choice.
   *
   * @type {Signal<boolean>}
   */
  protected readonly single: Signal<boolean> = computed(() => this.group.type() === 'single');

  /**
   * Property on
   * @readonly
   *
   * @description
   * Whether the item is selected.
   *
   * @type {Signal<boolean>}
   */
  protected readonly on: Signal<boolean> = computed(() =>
    this.group.selected().includes(this.value()),
  );

  /**
   * Property classes
   * @readonly
   *
   * @description
   * Item classes for the group variant and size.
   *
   * @type {Signal<string>}
   */
  protected readonly classes: Signal<string> = computed(() => {
    const variant: CwToggleGroupVariant = this.group.variant();
    // A swatch is a fixed 32 px circle, a segmented item a fixed 24 px pill and a tile 76 px high
    // at least: the group's size does not apply to them.
    const fixed: boolean = variant === 'swatch' || variant === 'segmented' || variant === 'tile';
    const size: string = fixed ? '' : ITEM_SIZES[this.group.size()];
    const focus: string = ITEM_FOCUS[variant === 'segmented' ? 'inset' : 'offset'];
    // A tile wraps its label onto more lines; every other item keeps its text on one line.
    const wrap: string = variant === 'tile' ? '' : 'whitespace-nowrap';
    return `${ITEM_BASE} ${focus} ${ITEM_VARIANTS[variant]} ${size} ${wrap}`;
  });
  // #endregion

  // #region Constructor
  /**
   * Constructor
   * @constructor
   *
   * @description
   * Marks the item's inputs as set. An effect created by a component runs when Angular checks that
   * component, after it has set the component's inputs; no lifecycle hook is needed, so the
   * published declaration of the class stays as released.
   */
  public constructor() {
    effect(() => {
      this.initialized.set(true);
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method focus
   * @method focus
   *
   * @description
   * Moves focus to the native button.
   *
   * @param {FocusOptions} [options] - Optional browser focus behavior.
   */
  public focus(options?: FocusOptions): void {
    this.element.focus(options);
  }

  /**
   * Method isHost
   * @method isHost
   *
   * @description
   * Checks whether an event target is this item's button, so the group can resolve the item a key
   * was pressed on even after the focus moved (a key replayed after hydration).
   * @internal
   *
   * @param {EventTarget | null} target - Target of the key press.
   *
   * @returns {boolean} Whether the target is this item's button.
   */
  public isHost(target: EventTarget | null): boolean {
    return target === this.element;
  }

  /**
   * Method contains
   * @method contains
   *
   * @description
   * Checks whether an event target is this item's button or lies inside it, so the group can
   * resolve the item a click replayed after hydration was made on.
   * @internal
   *
   * @param {EventTarget | null} target - Target of the click.
   *
   * @returns {boolean} Whether the target is in this item's button.
   */
  public contains(target: EventTarget | null): boolean {
    return target instanceof Node && this.element.contains(target);
  }
  // #endregion
}

/* The item's signal input `disabled` cannot be the `disabled: boolean` the CDK key manager reads, so
   the manager moves through one plain option per item that reads the item's state when asked. */
/**
 * Function optionOf
 *
 * @description
 * Adapts the item to the focus manager with its current disabled state.
 *
 * @param {CwToggleGroupItem} item - Item represented by the focus option.
 * @param {CwToggleGroup} group - Group whose replayed keys may hold the focus.
 *
 * @returns {FocusableOption} Focus option delegating to the item.
 */
function optionOf(item: CwToggleGroupItem, group: CwToggleGroup): FocusableOption {
  return {
    focus: () => {
      if (!group.holdsFocus()) item.focus();
    },
    get disabled(): boolean {
      return item.isDisabled();
    },
  };
}
