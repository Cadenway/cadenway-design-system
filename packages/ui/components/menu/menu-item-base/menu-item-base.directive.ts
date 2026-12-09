import { _IdGenerator } from '@angular/cdk/a11y';
import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  signal,
  type InputSignal,
  type InputSignalWithTransform,
  type WritableSignal,
  type Signal,
} from '@angular/core';

import { CwMenu } from '../menu.component';
import type { MenuItemHandle } from '../menu.token';

/* Item of the DropdownMenu sheet (anatomy 2), 32 px: the pointer and the arrows share one highlight
   (`data-highlighted`), a submenu item whose panel is open stays selected (`aria-expanded`). Leading
   icons are `ng-icon`, 16 px. Integration guide, menu placement section: options one line each. */
/**
 * Constant ITEM
 *
 * @description
 * Classes for menu items, focus, highlight and disabled states. The row never wraps: content
 * wider than the panel's `max-w-sm` is cut by `LINE`.
 *
 * @type {string}
 */
const ITEM: string =
  'relative flex w-full min-w-0 cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm whitespace-nowrap outline-hidden select-none ' +
  'transition-colors motion-reduce:transition-none hover:bg-accent focus-visible:bg-selected data-highlighted:bg-selected aria-expanded:bg-selected ' +
  'data-disabled:pointer-events-none data-disabled:opacity-50 ' +
  '[&_ng-icon]:shrink-0 [&_ng-icon]:[--ng-icon__size:1rem]';

/* The content stays in the item's single default slot (its slots are part of the published
   contract), so one 20 px line holds it all and clips what does not fit. A touch screen has no
   hover to show the `title` of a cut label, so on a coarse pointer the label wraps instead. */
/**
 * Constant LINE
 *
 * @description
 * Classes of the one-line row that holds the projected content. Content made of text and leading
 * `ng-icon`s only is a block that ends with an ellipsis, the icons floated so the text starts 8 px
 * after them. Content with other elements (a trailing shortcut or value, a dot, a `truncate` span)
 * stays a flex row: those elements keep one line and their place, while a bare text wraps inside
 * the 20 px line and only its first line shows, so the trailing parts are never pushed out. On a
 * coarse pointer the row is neither capped nor clipped: the label wraps over as many lines as it
 * needs, a label element too (a `truncate` span), while the trailing parts (`ml-auto`) keep one
 * line.
 *
 * @type {string}
 */
const LINE: string =
  'flex min-w-0 items-start gap-2 whitespace-normal wrap-anywhere not-pointer-coarse:h-5 not-pointer-coarse:overflow-hidden [&>*]:self-center [&>*]:whitespace-nowrap pointer-coarse:[&>:not(.ml-auto)]:whitespace-normal! ' +
  '[&:not(:has(>:not(ng-icon)))]:block not-pointer-coarse:[&:not(:has(>:not(ng-icon)))]:truncate ' +
  '[&:not(:has(>:not(ng-icon)))>ng-icon]:float-left [&:not(:has(>:not(ng-icon)))>ng-icon]:me-2 [&:not(:has(>:not(ng-icon)))>ng-icon]:mt-0.5';

/**
 * Constant TRAILING
 *
 * @description
 * Selector of the trailing parts, left out of the `title` a cut label receives.
 *
 * @type {string}
 */
const TRAILING: string = 'cw-menu-shortcut, cw-menu-item-value, .ml-auto';

/**
 * Constant ARIA_REFERENCES
 *
 * @description
 * Naming attributes a caller may set on an item, watched so the description wiring follows them.
 *
 * @type {string[]}
 */
const ARIA_REFERENCES: string[] = ['aria-label', 'aria-labelledby', 'aria-describedby'];

/**
 * Constant DESCRIPTION
 *
 * @description
 * Classes of the optional description: the one part of an item that may wrap, muted, under the
 * label.
 *
 * @type {string}
 */
const DESCRIPTION: string = 'text-xs whitespace-normal text-muted-foreground wrap-break-word';

/**
 * Directive CwMenuItemBase
 *
 * @description
 * What `button[cwMenuItem]`, `button[cwMenuItemCheckbox]` and `button[cwMenuItemRadio]` share: a `<button>` out of the tab order, its place in the menu's arrow navigation, the shared highlight, the disabled state and the hover that opens a submenu. Not exported from the entry point: the three items extend it, so their inputs stay declared on their own classes. A disabled item keeps `aria-disabled` (screen readers still list it), is skipped by the arrows and the typeahead and swallows clicks before the consumer's own `(click)` listener.
 *
 * Layout: the projected content (leading `ng-icon`s, the label, then trailing parts such as `cw-menu-shortcut`, `cw-menu-item-value` or an element pushed right with `ml-auto`) on one line, then the check or the chevron. A label wider than the panel ends with an ellipsis when the content is text and icons only; otherwise it is cut at the edge of the line (a `truncate` span keeps its own ellipsis) and the trailing parts stay visible. Hovering or focusing a cut item gives it the full label as its `title`, unless the consumer set one. On a coarse pointer (touch), where no hover shows that title, the label wraps instead of being cut. `description` is the explicit multi-line opt-in: a muted text under the label that wraps, announced as the item's description (`aria-describedby`) while the one-line content alone names it (`aria-labelledby`).
 */
@Directive({
  host: {
    type: 'button',
    tabindex: '-1',
    class: ITEM,
    '[attr.id]': 'id',
    '[attr.disabled]': 'null',
    '[attr.aria-disabled]': 'isDisabled() ? "true" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-highlighted]': 'highlighted() ? "" : null',

    '(pointerenter)': 'onPointerEnter($event)',
    '(pointerleave)': 'onPointerLeave()',
    '(focus)': 'onFocus()',
  },
})
export abstract class CwMenuItemBase implements MenuItemHandle {
  // #region Properties
  /**
   * Property isDisabled
   *
   * @description
   * Disables the item: skipped by the arrows, not clickable, `aria-disabled`.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly isDisabled: InputSignalWithTransform<boolean, unknown> = input(false, {
    alias: 'disabled',
    transform: booleanAttribute,
  });

  /**
   * Property description
   *
   * @description
   * Optional supporting text shown under the label, the only part of the item allowed to wrap.
   * When set, it describes the item (`aria-describedby`) and the one-line content alone names it.
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly description: InputSignal<string> = input('');

  /**
   * Property element
   *
   * @description
   * The item's `<button>`.
   *
   * @type {HTMLElement}
   * @readonly
   */
  public readonly element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /**
   * Property menu
   *
   * @description
   * The menu the item belongs to.
   *
   * @type {CwMenu | null}
   * @readonly
   */
  public readonly menu: CwMenu | null = inject(CwMenu, { optional: true });

  /**
   * Property id
   *
   * @description
   * Id of the item; a submenu panel is named by it.
   *
   * @type {string}
   * @readonly
   */
  protected readonly id: string = inject(_IdGenerator).getId('cw-menu-item-');

  /**
   * Property labelId
   *
   * @description
   * Id of the one-line row of projected content, which names the item when it has a description.
   *
   * @type {string}
   * @readonly
   */
  protected readonly labelId: string = `${this.id}-label`;

  /**
   * Property descriptionId
   *
   * @description
   * Id of the description, referenced by `aria-describedby`.
   *
   * @type {string}
   * @readonly
   */
  protected readonly descriptionId: string = `${this.id}-description`;

  /**
   * Property lineClasses
   *
   * @description
   * Classes of the one-line row of projected content, shared by the three item templates.
   *
   * @type {string}
   * @readonly
   */
  protected readonly lineClasses: string = LINE;

  /**
   * Property descriptionClasses
   *
   * @description
   * Classes of the wrapping description, shared by the three item templates.
   *
   * @type {string}
   * @readonly
   */
  protected readonly descriptionClasses: string = DESCRIPTION;

  /**
   * Property ownTitle
   *
   * @description
   * The `title` the item last set for a cut label, or null. The item only replaces or removes a
   * `title` that still holds this value, so a consumer's title, set or bound at any time, wins.
   *
   * @type {string | null}
   */
  private ownTitle: string | null = null;

  /**
   * Property highlighted
   *
   * @description
   * Whether this item is active in its menu.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly highlighted: Signal<boolean> = computed(() => this.menu?.ɵactive() === this);

  /**
   * Property ɵsubmenuSource
   *
   * @description
   * Set by `[cwMenuTriggerFor]` when it sits on the item. Not public API.
   *
   * @type {WritableSignal<(() => CwMenu) | null>}
   * @readonly
   */
  public readonly ɵsubmenuSource: WritableSignal<(() => CwMenu) | null> = signal<
    (() => CwMenu) | null
  >(null);

  /**
   * Property hasSubmenu
   *
   * @description
   * Whether this item opens a submenu.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly hasSubmenu: Signal<boolean> = computed(() => this.ɵsubmenuSource() !== null);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Guards disabled item clicks before consumer listeners run.
   *
   * @constructor
   */
  public constructor() {
    // Capture phase: the guard runs before the consumer's own (click) listener on the element.
    this.element.addEventListener(
      'click',
      (event) => {
        if (this.isDisabled()) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      },
      { capture: true },
    );
    // Runs on the server too, so the rendered HTML already names and describes the item.
    effect(() => {
      this.syncAria(this.description() !== '');
    });
    // A caller's bound `aria-*` value replaces the attribute whole: put the description back. The
    // observer only exists in the browser (no `MutationObserver` in server rendering); it starts
    // after the first render, so that render's caller values are synced once on the way.
    const destroyRef: DestroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer: MutationObserver = new MutationObserver(() => {
        this.syncAria(this.description() !== '');
      });
      observer.observe(this.element, { attributeFilter: ARIA_REFERENCES });
      destroyRef.onDestroy(() => {
        observer.disconnect();
      });
      this.syncAria(this.description() !== '');
    });
  }
  // #endregion

  // #region Properties
  /**
   * Property disabled
   *
   * @description
   * Read by the CDK key manager, which skips disabled items.
   * @returns {boolean} Whether the item is disabled.
   */
  public get disabled(): boolean {
    return this.isDisabled();
  }
  // #endregion

  // #region Methods
  /**
   * Method submenu
   *
   * @description
   * Returns the submenu associated with this item.
   * @returns {CwMenu | null} Submenu associated with the item, or null when absent.
   */
  public submenu(): CwMenu | null {
    return this.ɵsubmenuSource()?.() ?? null;
  }

  /**
   * Method focus
   *
   * @description
   * Focuses the item button.
   */
  public focus(): void {
    this.element.focus();
  }

  /**
   * Method getLabel
   *
   * @description
   * Reads the projected content's text for typeahead navigation, without the description.
   * @returns {string} Trimmed item text used by typeahead.
   */
  public getLabel(): string {
    return (this.lineElement() ?? this.element).textContent.trim();
  }

  /**
   * Method onFocus
   *
   * @description
   * Synchronizes the containing menu when the item receives focus.
   */
  protected onFocus(): void {
    this.syncTitle();
    this.menu?.ɵfocused(this);
  }

  /**
   * Method lineElement
   *
   * @description
   * Finds the one-line row rendered by the item's template.
   * @returns {HTMLElement | null} Row of projected content, or null before the template renders.
   */
  private lineElement(): HTMLElement | null {
    return this.element.querySelector<HTMLElement>(`#${CSS.escape(this.labelId)}`);
  }

  /**
   * Method syncAria
   *
   * @description
   * Wires the description without overriding the caller's references: the description id is
   * appended to any `aria-describedby` of the caller, and the one-line row names the item only when
   * the caller gave neither `aria-label` nor `aria-labelledby`. Without a description, only the ids
   * the item added are removed. Writes only on change, so its own mutations settle at once.
   *
   * @param {boolean} described - Whether the item shows a description.
   */
  private syncAria(described: boolean): void {
    const describedBy: string[] = this.references('aria-describedby', this.descriptionId);
    this.writeReferences(
      'aria-describedby',
      described ? [...describedBy, this.descriptionId] : describedBy,
    );
    const labelledBy: string[] = this.references('aria-labelledby', this.labelId);
    const named: boolean = labelledBy.length > 0 || !!this.element.getAttribute('aria-label');
    this.writeReferences('aria-labelledby', described && !named ? [this.labelId] : labelledBy);
  }

  /**
   * Method references
   *
   * @description
   * Reads the caller's ids of an `aria-*` reference list, leaving out the one the item manages.
   *
   * @param {string} name - Attribute holding the id list.
   * @param {string} own - Id the item adds itself.
   * @returns {string[]} The caller's ids, in order.
   */
  private references(name: string, own: string): string[] {
    return (this.element.getAttribute(name) ?? '')
      .split(/\s+/u)
      .filter((id: string) => id !== '' && id !== own);
  }

  /**
   * Method writeReferences
   *
   * @description
   * Writes an `aria-*` id list when its ids differ from the attribute's, and removes an empty one.
   * An attribute whose ids already match is left exactly as the caller wrote it.
   *
   * @param {string} name - Attribute holding the id list.
   * @param {string[]} ids - Ids the attribute should hold.
   */
  private writeReferences(name: string, ids: string[]): void {
    const value: string = ids.join(' ');
    const current: string = (this.element.getAttribute(name) ?? '')
      .split(/\s+/u)
      .filter((id: string) => id !== '')
      .join(' ');
    if (current === value) return;
    if (value) this.element.setAttribute(name, value);
    else this.element.removeAttribute(name);
  }

  /**
   * Method syncTitle
   *
   * @description
   * Gives a cut label its full text, trailing parts left out, as the item's `title`, and removes
   * that title once the label fits again. Measured on hover and focus only, when the tooltip can
   * show.
   */
  private syncTitle(): void {
    const line: HTMLElement | null = this.lineElement();
    const current: string | null = this.element.getAttribute('title');
    // Another value than the one the item wrote: the consumer's, which the item never touches.
    if (current !== this.ownTitle) this.ownTitle = null;
    if (!line || current !== this.ownTitle) return;
    const cut: boolean = [line, ...Array.from(line.children)].some(
      (part: Element) =>
        part.scrollWidth > part.clientWidth + 1 || part.scrollHeight > part.clientHeight + 1,
    );
    if (cut) {
      const label: string = Array.from(line.childNodes)
        .filter((node: ChildNode) => !(node instanceof Element && node.matches(TRAILING)))
        .map((node: ChildNode) => node.textContent ?? '')
        .join('');
      this.ownTitle = label.replace(/\s+/gu, ' ').trim();
      this.element.title = this.ownTitle;
    } else if (this.ownTitle !== null) {
      this.element.removeAttribute('title');
      this.ownTitle = null;
    }
  }

  /**
   * Method onPointerLeave
   *
   * @description
   * Cancels submenu hover behavior when the pointer leaves.
   */
  protected onPointerLeave(): void {
    this.menu?.ɵunhover();
  }

  /**
   * Method onPointerEnter
   *
   * @description
   * Notifies the menu of pointer hover except for touch.
   *
   * @param {PointerEvent} event - Pointer event from the menu item.
   */
  protected onPointerEnter(event: PointerEvent): void {
    // A touch has no hover: the tap opens the submenu through the click.
    if (event.pointerType === 'touch') return;
    this.syncTitle();
    this.menu?.ɵhover(this);
  }
  // #endregion
}
