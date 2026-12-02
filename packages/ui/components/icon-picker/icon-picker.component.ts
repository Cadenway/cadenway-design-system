import { _IdGenerator } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  signal,
  type TemplateRef,
  untracked,
  viewChild,
  ViewContainerRef,
  type InputSignal,
  type InputSignalWithTransform,
  type ModelSignal,
  type OutputEmitterRef,
  type Signal,
  type WritableSignal,
} from '@angular/core';
import { type ControlEvent, type ControlValueAccessor, NgControl } from '@angular/forms';
import type { FormValueControl } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorSmileyBold } from '@ng-icons/phosphor-icons/bold';
import { CwButton } from '@cadenway/ui/components/button';
import { ɵConnectedPanel, ɵPanelStack, type ɵStackedPanel } from '@cadenway/ui/core';
import type { Observable, Subscription } from 'rxjs';

import { ICON_PICKER_LABELS } from './icon-picker-labels.token';
import type {
  CwIconPickerLabels,
  CwIconPickerOption,
  CwIconPickerSize,
  CwIconPickerVariant,
} from './icon-picker.types';

/* Literal class strings, so Tailwind finds them in the compiled package. Mockup `App.dc.html`,
   status message pictogram: a 6-column grid of 32 px cells, `gap-0.5 p-1.5`, revealed from the
   trigger corner (`animate-menu-in`); the space look's inline grid spaces its cells by `gap-1`. */
/**
 * Constant PANEL
 *
 * @description
 * Classes of the floating grid of the `popup` variant.
 *
 * @type {string}
 */
const PANEL: string =
  'grid w-max gap-0.5 rounded-lg border bg-popover p-1.5 text-popover-foreground shadow-md outline-hidden animate-menu-in motion-reduce:animate-none data-[state=closed]:animate-menu-out';

/**
 * Constant INLINE
 *
 * @description
 * Classes of the grid of the `inline` variant.
 *
 * @type {string}
 */
const INLINE: string = 'grid w-max gap-1 outline-hidden';

/**
 * Constant OPTION
 *
 * @description
 * Classes of one cell: hover `bg-accent`, selected `bg-selected` (rules/bricks.md), the focus ring
 * inside the 2 px gap of the grid as in the mockup (`focus-visible:ring-2`, no offset).
 *
 * @type {string}
 */
const OPTION: string =
  'inline-flex size-8 cursor-default items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-colors motion-reduce:transition-none ' +
  'hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring ' +
  'aria-selected:bg-selected aria-selected:text-foreground aria-disabled:pointer-events-none aria-disabled:opacity-50 ' +
  '[&_ng-icon]:[--ng-icon__size:1rem]';

/**
 * Constant PLACEHOLDER_ICON
 *
 * @description
 * Icon the trigger shows while no option matches the value.
 *
 * @type {string}
 */
const PLACEHOLDER_ICON: string = 'phosphorSmileyBold';

/**
 * Interface ActiveSource
 *
 * @description
 * What the roving Tab stop is reconciled against: the options, the value and its position.
 */
interface ActiveSource {
  // #region Properties
  /**
   * Property options
   *
   * @description
   * The options shown.
   *
   * @type {readonly CwIconPickerOption[]}
   * @readonly
   */
  readonly options: readonly CwIconPickerOption[];

  /**
   * Property value
   *
   * @description
   * The picked value: a change moves the Tab stop to the picked option.
   *
   * @type {string | null}
   * @readonly
   */
  readonly value: string | null;

  /**
   * Property selected
   *
   * @description
   * Position of the option matching the value, -1 when none does.
   *
   * @type {number}
   * @readonly
   */
  readonly selected: number;
  // #endregion
}

/**
 * Component CwIconPicker
 *
 * @description
 * Picks one icon among the options a consumer gives: the pictogram of a status message (mockup
 * `App.dc.html` and `Compte.dc.html`) or the icon of a space (mockup `App.dc.html`, space creation
 * and edition dialog). The brick knows no product list: `options` holds each value, its accessible
 * label and the icon or short text it shows.
 *
 * `variant="popup"` (default) renders an icon-only ghost button (`size`) showing the current
 * option, named « <name> : <label>. Changer » and titled « Choisir l’icône »
 * (`aria-haspopup="listbox"`, `aria-expanded`). A click, ↓ or ↑ opens a grid of `columns` cells
 * (`role="listbox"` named by `ariaLabel`, « Icône » by default) in a CDK overlay below the trigger,
 * flipped above it without room, revealed with `animate-menu-in` (none under reduced motion). The
 * focus goes to the current option; the arrows move it in two dimensions (← → by one, mirrored in
 * a right-to-left layout, ↑ ↓ by a row), Home and End to the first and last option; Enter, Space
 * or a click pick the option and close the grid; Escape closes it without a change. After a pick or
 * Escape the focus returns to the trigger; an outside click or a Tab out closes it in place.
 * Escape stops there: a dialog around the picker stays open. Disabling the picker while the grid is
 * open (`disabled`, Signal Forms or a Reactive form) closes it and sets `open` to false.
 *
 * When `options` change, the Tab stop stays on the option it was on, at its new position; once that
 * option is gone it falls back to the current option, else the first. If the removed option had the
 * focus, the focus moves to the new Tab stop rather than falling to the page.
 *
 * `variant="inline"` renders the grid alone, one Tab stop (the current option); the arrows move and
 * pick, as in the mockup's radio grid of space icons. Name it with `ariaLabelledBy` (a visible
 * label) or `ariaLabel`.
 *
 * `[(value)]` is a model (`string | null`, `null` when nothing is picked or the option of no icon
 * is). The picker is a Signal Forms value control (`[formField]`, `FormValueControl<string | null>`)
 * and the value accessor of a Reactive or template-driven form control; `aria-invalid` follows the
 * control once touched, and `touch` is emitted when the focus leaves the picker. `[(open)]` drives
 * the `popup` grid. Texts come from `CW_ICON_PICKER_LABELS`, replaced with
 * `provideCwIconPickerLabels`. The consumer registers the icons its options name (`provideIcons`).
 */
@Component({
  selector: 'cw-icon-picker',
  imports: [CwButton, NgIcon, NgTemplateOutlet],
  providers: [ɵConnectedPanel, provideIcons({ phosphorSmileyBold })],
  host: {
    '[class]': 'variant() === "inline" ? "block w-max" : "inline-flex"',
    '[attr.data-variant]': 'variant()',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '(focusout)': 'onFocusOut($event)',
  },
  templateUrl: './icon-picker.component.html',
})
export class CwIconPicker implements FormValueControl<string | null>, ControlValueAccessor {
  // #region Properties
  /**
   * Property options
   * @readonly
   *
   * @description
   * The choices, in reading order: value, accessible label, and the icon or text shown.
   *
   * @type {InputSignal<readonly CwIconPickerOption[]>}
   */
  public readonly options: InputSignal<readonly CwIconPickerOption[]> =
    input.required<readonly CwIconPickerOption[]>();

  /**
   * Property value
   * @readonly
   *
   * @description
   * Value of the picked option, `null` when none is (or the option of no icon is); `[(value)]`.
   *
   * @type {ModelSignal<string | null>}
   */
  public readonly value: ModelSignal<string | null> = model<string | null>(null);

  /**
   * Property open
   * @readonly
   *
   * @description
   * Whether the grid of the `popup` variant is open; `[(open)]`. Ignored by `inline`.
   *
   * @type {ModelSignal<boolean>}
   */
  public readonly open: ModelSignal<boolean> = model(false);

  /**
   * Property variant
   * @readonly
   *
   * @description
   * `popup`, a trigger opening the grid, or `inline`, the grid alone.
   *
   * @type {InputSignal<CwIconPickerVariant>}
   */
  public readonly variant: InputSignal<CwIconPickerVariant> = input<CwIconPickerVariant>('popup');

  /**
   * Property columns
   * @readonly
   *
   * @description
   * Cells per row, 6 by default (the status message pictograms); ↑ and ↓ move by this many.
   *
   * @type {InputSignalWithTransform<number, unknown>}
   */
  public readonly columns: InputSignalWithTransform<number, unknown> = input(6, {
    transform: numberAttribute,
  });

  /**
   * Property size
   * @readonly
   *
   * @description
   * Size of the `popup` trigger, 28 px (`icon-sm`) by default.
   *
   * @type {InputSignal<CwIconPickerSize>}
   */
  public readonly size: InputSignal<CwIconPickerSize> = input<CwIconPickerSize>('icon-sm');

  /**
   * Property ariaLabel
   * @readonly
   *
   * @description
   * Name of the grid (« Icône du message »), also the start of the trigger's name; the provided
   * `name` text when empty.
   *
   * @type {InputSignal<string>}
   */
  public readonly ariaLabel: InputSignal<string> = input('');

  /**
   * Property ariaLabelledBy
   * @readonly
   *
   * @description
   * Identifier of a visible label naming the grid, for the `inline` variant.
   *
   * @type {InputSignal<string>}
   */
  public readonly ariaLabelledBy: InputSignal<string> = input('');

  /**
   * Property disabled
   * @readonly
   *
   * @description
   * Disables the trigger or the grid (Signal Forms binds it from the field).
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   */
  public readonly disabled: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property invalid
   * @readonly
   *
   * @description
   * Invalid state given by Signal Forms; shown once touched.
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
   * Property touch
   * @readonly
   *
   * @description
   * Emitted when the focus leaves the picker and its grid: Signal Forms marks the field touched.
   *
   * @type {OutputEmitterRef<void>}
   */
  public readonly touch: OutputEmitterRef<void> = output();

  /**
   * Property labels
   * @readonly
   *
   * @description
   * Texts provided by `provideCwIconPickerLabels` or the French defaults.
   *
   * @type {CwIconPickerLabels}
   */
  protected readonly labels: CwIconPickerLabels = inject(ICON_PICKER_LABELS);

  /**
   * Property panelId
   * @readonly
   *
   * @description
   * Identifier of the grid, referenced by the trigger's `aria-controls`.
   *
   * @type {string}
   */
  protected readonly panelId: string = inject(_IdGenerator).getId('cw-icon-picker-');

  /**
   * Property overlay
   * @readonly
   *
   * @description
   * Connected panel that renders and positions the `popup` grid.
   *
   * @type {ɵConnectedPanel}
   */
  protected readonly overlay: ɵConnectedPanel = inject(ɵConnectedPanel);

  /**
   * Property element
   * @readonly
   *
   * @description
   * Host element, used to tell focus moves inside the picker from those leaving it.
   *
   * @type {HTMLElement}
   */
  private readonly element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /**
   * Property document
   * @readonly
   *
   * @description
   * Document used to read the focused element.
   *
   * @type {Document}
   */
  private readonly document: Document = inject(DOCUMENT);

  /**
   * Property injector
   * @readonly
   *
   * @description
   * Injector used to schedule the initial focus of the grid.
   *
   * @type {Injector}
   */
  private readonly injector: Injector = inject(Injector);

  /**
   * Property viewContainer
   * @readonly
   *
   * @description
   * Container the floating grid is attached from.
   *
   * @type {ViewContainerRef}
   */
  private readonly viewContainer: ViewContainerRef = inject(ViewContainerRef);

  /**
   * Property direction
   * @readonly
   *
   * @description
   * Optional writing direction, which mirrors ← and →.
   *
   * @type {Directionality | null}
   */
  private readonly direction: Directionality | null = inject(Directionality, { optional: true });

  /**
   * Property stack
   * @readonly
   *
   * @description
   * Shared stack of floating panels: opening the grid closes the other panels the user opened.
   *
   * @type {ɵPanelStack}
   */
  private readonly stack: ɵPanelStack = inject(ɵPanelStack);

  /**
   * Property stacked
   * @readonly
   *
   * @description
   * Panel-stack entry closing this grid when another panel opens.
   *
   * @type {ɵStackedPanel}
   */
  private readonly stacked: ɵStackedPanel = {
    close: () => {
      this.close(false);
    },
    contains: (node) => this.overlay.contains(node),
  };

  /**
   * Property panelTemplate
   * @readonly
   *
   * @description
   * Template of the floating grid.
   *
   * @type {Signal<TemplateRef<unknown> | undefined>}
   */
  private readonly panelTemplate: Signal<TemplateRef<unknown> | undefined> =
    viewChild<TemplateRef<unknown>>('panel');

  /**
   * Property trigger
   * @readonly
   *
   * @description
   * Trigger of the `popup` variant, the panel's origin and the focus target after a pick.
   *
   * @type {Signal<ElementRef<HTMLElement> | undefined>}
   */
  private readonly trigger: Signal<ElementRef<HTMLElement> | undefined> = viewChild('trigger', {
    read: ElementRef<HTMLElement>,
  });

  /**
   * Property inlineGrid
   * @readonly
   *
   * @description
   * Grid of the `inline` variant.
   *
   * @type {Signal<ElementRef<HTMLElement> | undefined>}
   */
  private readonly inlineGrid: Signal<ElementRef<HTMLElement> | undefined> =
    viewChild<ElementRef<HTMLElement>>('grid');

  /**
   * Property ngControl
   * @readonly
   *
   * @description
   * Optional form control supplying reactive form state.
   *
   * @type {NgControl | null}
   */
  private readonly ngControl: NgControl | null = inject(NgControl, { optional: true, self: true });

  /**
   * Property formDisabled
   * @readonly
   *
   * @description
   * Disabled state supplied by the form value accessor.
   *
   * @type {WritableSignal<boolean>}
   */
  private readonly formDisabled: WritableSignal<boolean> = signal(false);

  /**
   * Property accessorTouched
   * @readonly
   *
   * @description
   * Whether the value accessor has reported a touch.
   *
   * @type {WritableSignal<boolean>}
   */
  private readonly accessorTouched: WritableSignal<boolean> = signal(false);

  /**
   * Property controlChanges
   * @readonly
   *
   * @description
   * Counter invalidating computed state when reactive form control events occur.
   *
   * @type {WritableSignal<number>}
   */
  private readonly controlChanges: WritableSignal<number> = signal(0);

  /**
   * Property focusTriggerOnClose
   *
   * @description
   * Whether the next close gives the focus back to the trigger (a pick or Escape).
   *
   * @type {boolean}
   */
  private focusTriggerOnClose: boolean = false;

  /**
   * Property handledFocusOut
   *
   * @description
   * Last focus-out event handled, so one bubbling through the grid and the host counts once.
   *
   * @type {FocusEvent | null}
   */
  private handledFocusOut: FocusEvent | null = null;

  /**
   * Property focusInGrid
   *
   * @description
   * Whether an option of the grid holds the focus, or held it until a blur whose outcome is not
   * settled yet: when `options` change and remove or move that option, the focus is given to the
   * new active option instead of falling to the page.
   *
   * @type {boolean}
   */
  private focusInGrid: boolean = false;

  /**
   * Property onChange
   *
   * @description
   * Registered form value-change callback.
   *
   * @type {(value: string | null) => void}
   */
  private onChange: (value: string | null) => void = () => undefined;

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
   * Property isDisabled
   * @readonly
   *
   * @description
   * Whether the picker is disabled by its input or by the form.
   *
   * @type {Signal<boolean>}
   */
  public readonly isDisabled: Signal<boolean> = computed(
    () => this.disabled() || this.formDisabled(),
  );

  /**
   * Property isInvalid
   * @readonly
   *
   * @description
   * Whether the picker shows an invalid touched state.
   *
   * @type {Signal<boolean>}
   */
  public readonly isInvalid: Signal<boolean> = computed(() => {
    if (this.invalid() && this.touched()) return true;
    this.controlChanges();
    const control: NgControl | null = this.ngControl;
    return (
      !!control && control.invalid === true && (control.touched === true || this.accessorTouched())
    );
  });

  /**
   * Property selectedIndex
   * @readonly
   *
   * @description
   * Position of the option matching the value, -1 when none does.
   *
   * @type {Signal<number>}
   */
  protected readonly selectedIndex: Signal<number> = computed(() =>
    this.options().findIndex((option) => option.value === this.value()),
  );

  /**
   * Property activeIndex
   * @readonly
   *
   * @description
   * Position of the option holding the Tab stop (roving `tabindex`): the selected one, else the
   * first, until the arrows move it. When `options` change, it follows the option it was on to its
   * new position, or falls back to the selected (else the first) option once that option is gone,
   * so it always points at an existing option and the grid keeps one Tab stop.
   *
   * @type {WritableSignal<number>}
   */
  protected readonly activeIndex: WritableSignal<number> = linkedSignal<ActiveSource, number>({
    source: () => ({
      options: this.options(),
      value: this.value(),
      selected: this.selectedIndex(),
    }),
    computation: (source, previous) => {
      const fallback: number = Math.max(0, source.selected);
      if (previous?.source.value !== source.value) return fallback;
      const active: CwIconPickerOption | undefined = previous.source.options.at(previous.value);
      if (!active) return fallback;
      const moved: number = source.options.indexOf(active);
      if (moved >= 0) return moved;
      const same: number = source.options.findIndex((option) => option.value === active.value);
      return same >= 0 ? same : fallback;
    },
  });

  /**
   * Property current
   * @readonly
   *
   * @description
   * The option matching the value, shown by the trigger.
   *
   * @type {Signal<CwIconPickerOption | undefined>}
   */
  protected readonly current: Signal<CwIconPickerOption | undefined> = computed(() => {
    const index: number = this.selectedIndex();
    return index < 0 ? undefined : this.options()[index];
  });

  /**
   * Property listName
   * @readonly
   *
   * @description
   * Name of the grid: `ariaLabel`, else the provided `name`.
   *
   * @type {Signal<string>}
   */
  protected readonly listName: Signal<string> = computed(
    () => this.ariaLabel() || this.labels.name,
  );

  /**
   * Property triggerLabel
   * @readonly
   *
   * @description
   * Name of the trigger: the grid's name and the current option, else « Choisir l’icône ».
   *
   * @type {Signal<string>}
   */
  protected readonly triggerLabel: Signal<string> = computed(() => {
    const current: CwIconPickerOption | undefined = this.current();
    return current ? this.labels.current(this.listName(), current.label) : this.labels.choose;
  });

  /**
   * Property gridColumns
   * @readonly
   *
   * @description
   * Grid template of `columns` cells of 32 px.
   *
   * @type {Signal<string>}
   */
  protected readonly gridColumns: Signal<string> = computed(
    () => `repeat(${String(this.columnCount())}, 2rem)`,
  );

  /**
   * Property columnCount
   * @readonly
   *
   * @description
   * `columns`, at least one.
   *
   * @type {Signal<number>}
   */
  private readonly columnCount: Signal<number> = computed(() =>
    Math.max(1, Math.floor(this.columns()) || 1),
  );

  /**
   * Property panelClass
   * @readonly
   *
   * @description
   * Classes of the floating grid.
   *
   * @type {string}
   */
  protected readonly panelClass: string = PANEL;

  /**
   * Property inlineClass
   * @readonly
   *
   * @description
   * Classes of the inline grid.
   *
   * @type {string}
   */
  protected readonly inlineClass: string = INLINE;

  /**
   * Property optionClass
   * @readonly
   *
   * @description
   * Classes of a cell.
   *
   * @type {string}
   */
  protected readonly optionClass: string = OPTION;

  /**
   * Property placeholderIcon
   * @readonly
   *
   * @description
   * Icon the trigger shows while no option matches the value.
   *
   * @type {string}
   */
  protected readonly placeholderIcon: string = PLACEHOLDER_ICON;
  // #endregion

  // #region Constructor
  /**
   * Constructor
   * @constructor
   *
   * @description
   * Connects the value accessor and the form events, keeps the floating grid in step with `open`
   * and disposes it with the picker.
   */
  public constructor() {
    // Reactive and template-driven forms: this picker is the control's value accessor. Set here
    // rather than through NG_VALUE_ACCESSOR, so it can read the control's validity.
    if (this.ngControl) this.ngControl.valueAccessor = this;

    effect((onCleanup) => {
      // Signal Forms' control reads signals and has no `events` stream: it needs no subscription.
      const events: Observable<ControlEvent<unknown>> | undefined = this.ngControl?.control?.events;
      if (!events) return;
      const subscription: Subscription = events.subscribe(() => {
        this.controlChanges.update((count) => count + 1);
      });
      onCleanup(() => {
        subscription.unsubscribe();
      });
    });

    effect(() => {
      // Disabled while open, by the `disabled` input or a form (`setDisabledState`): the grid closes
      // rather than keep the focus on a disabled option.
      if (this.isDisabled() && this.open()) {
        untracked(() => {
          this.close(false);
        });
      }
    });

    effect(() => {
      this.options();
      untracked(() => {
        if (!this.focusInGrid) return;
        afterNextRender(
          {
            write: () => {
              this.restoreLostFocus();
            },
          },
          { injector: this.injector },
        );
      });
    });

    effect(() => {
      // The trigger is read too: an `open` set before the view exists attaches once it does.
      const open: boolean = this.open() && this.variant() === 'popup' && !!this.trigger();
      untracked(() => {
        if (open) this.attach();
        else this.beginClose();
      });
    });

    inject(DestroyRef).onDestroy(() => {
      this.stack.release(this.stacked);
      this.overlay.dispose();
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method focus
   *
   * @description
   * Moves the focus to the trigger, or to the Tab stop of the inline grid (Signal Forms focuses an
   * invalid field so).
   *
   * @param {FocusOptions} [options] - Optional browser focus behavior.
   */
  public focus(options?: FocusOptions): void {
    if (this.variant() === 'popup') {
      this.trigger()?.nativeElement.focus(options);
      return;
    }
    this.optionElements(this.inlineGrid()?.nativeElement).at(this.activeIndex())?.focus(options);
  }

  /**
   * Method writeValue
   *
   * @description
   * Updates the picked value from a form control.
   *
   * @param {unknown} value - Value supplied by the form control.
   */
  public writeValue(value: unknown): void {
    this.value.set(typeof value === 'string' ? value : null);
  }

  /**
   * Method registerOnChange
   *
   * @description
   * Registers the form value-change callback.
   *
   * @param {(value: string | null) => void} fn - Callback notified when the user picks an option.
   */
  public registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }

  /**
   * Method registerOnTouched
   *
   * @description
   * Registers the form touched callback.
   *
   * @param {() => void} fn - Callback notified when the focus leaves the picker.
   */
  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /**
   * Method setDisabledState
   *
   * @description
   * Updates the disabled state supplied by the form.
   *
   * @param {boolean} isDisabled - Disabled state supplied by the form.
   */
  public setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
    if (isDisabled) this.open.set(false);
  }

  /**
   * Method glyphOf
   *
   * @description
   * Returns the icon name an option shows: `icon`, else its value; empty when it has neither.
   *
   * @param {CwIconPickerOption} option - Option to draw.
   * @returns {string} Icon name, or an empty string.
   */
  protected glyphOf(option: CwIconPickerOption): string {
    return option.icon ?? option.value ?? '';
  }

  /**
   * Method toggle
   *
   * @description
   * Closes the open grid, giving the focus back to the trigger, or opens an enabled picker.
   */
  protected toggle(): void {
    if (this.open()) this.close(true);
    else if (!this.isDisabled()) this.openPanel();
  }

  /**
   * Method onTriggerKeydown
   *
   * @description
   * Opens the grid on an unmodified ↓ or ↑, as a select does.
   *
   * @param {KeyboardEvent} event - Key pressed on the trigger.
   */
  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    if (event.altKey || event.ctrlKey || event.metaKey || this.open() || this.isDisabled()) return;
    event.preventDefault();
    this.openPanel();
  }

  /**
   * Method onGridKeydown
   *
   * @description
   * Moves the focus in two dimensions, and picks with Enter or Space. In the `inline` variant the
   * pick follows the focus, as in the mockup's radio grid of space icons.
   *
   * @param {KeyboardEvent} event - Key pressed on an option of the grid.
   */
  protected onGridKeydown(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || this.isDisabled()) return;
    const count: number = this.options().length;
    if (count === 0) return;
    const current: number = this.activeIndex();
    const step: number = this.direction?.value === 'rtl' ? -1 : 1;
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = current + step;
        break;
      case 'ArrowLeft':
        next = current - step;
        break;
      case 'ArrowDown':
        next = current + this.columnCount();
        break;
      case 'ArrowUp':
        next = current - this.columnCount();
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = count - 1;
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.pick(current);
        return;
      default:
        return;
    }
    event.preventDefault();
    // A grid does not wrap: a move past an edge keeps the focus where it is.
    if (next < 0 || next >= count) return;
    this.activeIndex.set(next);
    const option: HTMLElement | null = event.currentTarget as HTMLElement | null;
    this.optionElements(option?.closest<HTMLElement>('[role="listbox"]')).at(next)?.focus();
    if (this.variant() === 'inline') this.select(next);
  }

  /**
   * Method pick
   *
   * @description
   * Picks an option (a click, Enter or Space); the `popup` grid closes and the focus returns to
   * the trigger, the current option included.
   *
   * @param {number} index - Position of the option.
   */
  protected pick(index: number): void {
    if (this.isDisabled()) return;
    this.select(index);
    if (this.variant() === 'popup') this.close(true);
  }

  /**
   * Method onFocusOut
   *
   * @description
   * Marks the picker touched when the focus leaves it and its grid; a Tab out of the open grid
   * closes it in place.
   *
   * @param {FocusEvent} event - Focus event used to detect departure from the picker.
   */
  protected onFocusOut(event: FocusEvent): void {
    // The grid listens too, for an overlay outside the host; an event bubbling through both counts
    // once.
    if (event === this.handledFocusOut) return;
    this.handledFocusOut = event;
    const next: EventTarget | null = event.relatedTarget;
    if (next instanceof Node && (this.element.contains(next) || this.overlay.contains(next))) {
      return;
    }
    if (next instanceof Node) {
      if (this.open()) this.close(false);
      this.markTouched();
      return;
    }
    setTimeout(() => {
      const active: Element | null = this.document.activeElement;
      if (active && (this.element.contains(active) || this.overlay.contains(active))) return;
      this.markTouched();
    });
  }

  /**
   * Method markTouched
   *
   * @description
   * Reports a settled departure to reactive and signal forms.
   */
  private markTouched(): void {
    this.accessorTouched.set(true);
    this.onTouched();
    this.touch.emit();
  }

  /**
   * Method onOptionFocus
   *
   * @description
   * Moves the Tab stop to the focused option and records that the grid holds the focus.
   *
   * @param {number} index - Position of the option.
   */
  protected onOptionFocus(index: number): void {
    this.activeIndex.set(index);
    this.focusInGrid = true;
  }

  /**
   * Method onOptionBlur
   *
   * @description
   * Records that the grid lost the focus. A blur towards another element settles it at once. A blur
   * without one is ambiguous: the focus went to the page, or the option is being removed or moved
   * by an `options` change (Chromium blurs it then, while it is still connected). That case is
   * settled after the current rendering, once `restoreLostFocus` has had its chance: the grid keeps
   * the record only if it holds the focus again (or still does, as when the window lost it).
   *
   * @param {FocusEvent} event - Blur event of the option.
   */
  protected onOptionBlur(event: FocusEvent): void {
    if (event.relatedTarget instanceof Node) {
      this.focusInGrid = false;
      return;
    }
    setTimeout(() => {
      this.focusInGrid = this.gridHasFocus();
    });
  }

  /**
   * Method restoreLostFocus
   *
   * @description
   * After `options` changed, gives the focus to the active option when an option of the grid held
   * it and it fell to the page (the option was removed, or moved, which Chromium treats as a
   * removal); the trigger takes it when no option is left.
   */
  private restoreLostFocus(): void {
    if (!this.focusInGrid || this.gridHasFocus()) return;
    const active: Element | null = this.document.activeElement;
    if (active && active !== this.document.body) {
      this.focusInGrid = false;
      return;
    }
    const next: HTMLElement | undefined = this.optionElements(this.gridElement()).at(
      this.activeIndex(),
    );
    if (next) {
      next.focus();
      return;
    }
    this.focusInGrid = false;
    if (this.variant() === 'popup' && this.open()) this.trigger()?.nativeElement.focus();
  }

  /**
   * Method gridElement
   *
   * @description
   * Returns the grid shown: the floating one of the `popup` variant while attached, else the inline
   * one.
   *
   * @returns {HTMLElement | null | undefined} The grid (`role="listbox"` or its pane), if rendered.
   */
  private gridElement(): HTMLElement | null | undefined {
    return this.variant() === 'popup' ? this.overlay.pane : this.inlineGrid()?.nativeElement;
  }

  /**
   * Method gridHasFocus
   *
   * @description
   * Tells whether the focused element is inside the grid.
   *
   * @returns {boolean} Whether the grid holds the focus.
   */
  private gridHasFocus(): boolean {
    const active: Element | null = this.document.activeElement;
    return active !== null && this.gridElement()?.contains(active) === true;
  }

  /**
   * Method select
   *
   * @description
   * Writes an option's value and reports it to the form when it changes.
   *
   * @param {number} index - Position of the option.
   */
  private select(index: number): void {
    const option: CwIconPickerOption | undefined = this.options().at(index);
    if (!option) return;
    this.activeIndex.set(index);
    if (option.value === this.value()) return;
    this.value.set(option.value);
    this.onChange(option.value);
  }

  /**
   * Method optionElements
   *
   * @description
   * Lists the option elements of a grid, in order.
   *
   * @param {HTMLElement | null | undefined} grid - Grid element (`role="listbox"`).
   * @returns {HTMLElement[]} Its options.
   */
  private optionElements(grid: HTMLElement | null | undefined): HTMLElement[] {
    return grid ? Array.from(grid.querySelectorAll<HTMLElement>('[role="option"]')) : [];
  }

  /**
   * Method openPanel
   *
   * @description
   * Opens the grid: the other floating panels the user opened close.
   */
  private openPanel(): void {
    this.stack.open(this.stacked, this.element);
    this.open.set(true);
  }

  /**
   * Method close
   *
   * @description
   * Requests the grid to close, recording whether the focus returns to the trigger.
   *
   * @param {boolean} focusTrigger - Whether to give the focus back to the trigger.
   */
  private close(focusTrigger: boolean): void {
    this.focusTriggerOnClose = focusTrigger;
    this.open.set(false);
  }

  /**
   * Method attach
   *
   * @description
   * Opens the connected grid and focuses the current option.
   */
  private attach(): void {
    const origin: HTMLElement | undefined = this.trigger()?.nativeElement;
    const template: TemplateRef<unknown> | undefined = this.panelTemplate();
    if (!origin || !template) return;
    // Reopened during its closing animation: the grid stays as it was, focus included.
    const reopened: boolean = this.overlay.attached();
    if (!reopened) this.activeIndex.set(Math.max(0, this.selectedIndex()));
    this.overlay.open({
      origin,
      template,
      viewContainerRef: this.viewContainer,
      outsideClick: (event) => {
        // The trigger toggles on its own click.
        if (!origin.contains(event.target as Node | null)) this.close(false);
      },
      // Mockup `stIconKey`: Escape closes the grid and stops there, so a dialog around stays open.
      keydown: (event) => {
        if (event.key === 'Escape' && !event.altKey && !event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          this.close(true);
        }
      },
    });
    if (reopened) return;
    afterNextRender(
      {
        write: () => {
          this.optionElements(this.overlay.pane).at(this.activeIndex())?.focus();
        },
      },
      { injector: this.injector },
    );
  }

  /**
   * Method beginClose
   *
   * @description
   * Gives the focus back to the trigger when asked (or when it would be lost with the grid), then
   * plays the closing animation and removes the grid.
   */
  private beginClose(): void {
    this.stack.release(this.stacked);
    const focusTrigger: boolean = this.focusTriggerOnClose;
    this.focusTriggerOnClose = false;
    if (!this.overlay.attached()) return;
    const active: Element | null = this.document.activeElement;
    const inside: boolean = active !== null && this.overlay.contains(active);
    // Immediately, not after the animation: the focus never falls to the body meanwhile.
    if (focusTrigger || inside) this.trigger()?.nativeElement.focus();
    const panel: HTMLElement | null | undefined = this.overlay.pane?.firstElementChild as
      HTMLElement | null | undefined;
    this.overlay.close(panel);
  }
  // #endregion
}
