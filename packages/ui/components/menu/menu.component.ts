import { FocusKeyManager, _IdGenerator } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import {
  CdkScrollable,
  type ConnectedOverlayPositionChange,
  type ConnectedPosition,
  type ConnectionPositionPair,
  type FlexibleConnectedPositionStrategy,
  type OverlayRef,
  type PositionStrategy,
  ScrollDispatcher,
  createFlexibleConnectedPositionStrategy,
  createOverlayRef,
  createRepositionScrollStrategy,
} from '@angular/cdk/overlay';
import { _getEventTarget } from '@angular/cdk/platform';
import { ViewportRuler } from '@angular/cdk/scrolling';
import { TemplatePortal } from '@angular/cdk/portal';
import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  Injector,
  input,
  numberAttribute,
  output,
  signal,
  TemplateRef,
  viewChild,
  ViewContainerRef,
  type InputSignalWithTransform,
  type InputSignal,
  type OutputEmitterRef,
  type WritableSignal,
  type Signal,
} from '@angular/core';
import {
  ɵafterExitAnimation,
  ɵfold,
  ɵholdOpeningRelease,
  ɵmenuFrom,
  ɵcancelKey,
  ɵnavigateList,
  ɵPanelStack,
  ɵpanelPositions,
  ɵphoneSheet,
  type ɵPhoneSheet,
  type ɵStackedPanel,
} from '@cadenway/ui/core';
import type { Subscription } from 'rxjs';

import { CW_MENU_ITEM, type MenuItemHandle } from './menu.token';
import type {
  CwMenuAlign,
  CwMenuFocus,
  CwMenuMinWidth,
  CwMenuOpenOptions,
  CwMenuPoint,
  CwMenuSide,
} from './menu.types';

/**
 * Constant PANEL
 *
 * @description
 * Shared panel styling from the DropdownMenu sheet, including the staggered entrance. The
 * sequence starts at 80 ms, adds 35 ms per item and ends at step twelve.
 *
 * @type {string}
 */
const PANEL: string =
  'flex min-h-0 max-w-[min(var(--container-sm),calc(100vw-1rem))] flex-col rounded-lg border bg-popover p-1 wrap-anywhere text-popover-foreground shadow-md outline-hidden ' +
  'focus-visible:ring-2 focus-visible:ring-ring ' +
  'animate-menu-in motion-reduce:animate-none data-[state=closed]:pointer-events-none data-[state=closed]:animate-menu-out ' +
  '*:shrink-0 ' +
  // The entrance and its stagger exist only under `motion-safe`: a reduced-motion override would
  // lose to the side-specific selector, and a delay with `backwards` fill would keep the items
  // hidden.
  'motion-safe:*:animate-menu-item motion-safe:data-[side=top]:*:animate-menu-item-up ' +
  'motion-safe:[&>*:nth-child(1)]:[animation-delay:80ms] motion-safe:[&>*:nth-child(2)]:[animation-delay:115ms] motion-safe:[&>*:nth-child(3)]:[animation-delay:150ms] ' +
  'motion-safe:[&>*:nth-child(4)]:[animation-delay:185ms] motion-safe:[&>*:nth-child(5)]:[animation-delay:220ms] motion-safe:[&>*:nth-child(6)]:[animation-delay:255ms] ' +
  'motion-safe:[&>*:nth-child(7)]:[animation-delay:290ms] motion-safe:[&>*:nth-child(8)]:[animation-delay:325ms] motion-safe:[&>*:nth-child(9)]:[animation-delay:360ms] ' +
  'motion-safe:[&>*:nth-child(10)]:[animation-delay:395ms] motion-safe:[&>*:nth-child(11)]:[animation-delay:430ms] motion-safe:[&>*:nth-child(n+12)]:[animation-delay:465ms] ' +
  // A phone sheet (`provideCwPhoneSheets`) fills the width of its pane.
  'in-data-[presentation=sheet]:w-full in-data-[presentation=sheet]:max-w-none in-data-[presentation=sheet]:min-w-0';

/**
 * Constant MIN_WIDTHS
 *
 * @description
 * Literal minimum panel widths by `minWidth` (mockup `App.dc.html`: 208 px for the grouping menu,
 * 224 px for the list and sort menus, 240 px for the assignees, 256 px for the organization menu).
 * Each minimum stays within the viewport less its 8 px margins, so a zoomed or narrow page keeps
 * the panel on screen; a phone sheet drops it and fills its pane.
 *
 * @type {Record<CwMenuMinWidth, string>}
 */
const MIN_WIDTHS: Record<CwMenuMinWidth, string> = {
  '32': 'min-w-[min(8rem,calc(100vw-1rem))]',
  '40': 'min-w-[min(10rem,calc(100vw-1rem))]',
  '48': 'min-w-[min(12rem,calc(100vw-1rem))]',
  '52': 'min-w-[min(13rem,calc(100vw-1rem))]',
  '56': 'min-w-[min(14rem,calc(100vw-1rem))]',
  '60': 'min-w-[min(15rem,calc(100vw-1rem))]',
  '64': 'min-w-[min(16rem,calc(100vw-1rem))]',
  '72': 'min-w-[min(18rem,calc(100vw-1rem))]',
};

/* Submenus open on the right of their item, top edges aligned (the panel's padding and border,
   5 px, sit above its first item), and flip to the left without room (sheet, anatomy 7). */
/**
 * Constant SUBMENU_POSITIONS
 *
 * @description
 * Preferred submenu positions and fallback offsets.
 *
 * @type {readonly ConnectedPosition[]}
 */
const SUBMENU_POSITIONS: readonly ConnectedPosition[] = ɵpanelPositions('right', 'start').map(
  (position) => ({
    ...position,
    offsetY: position.overlayY === 'top' ? -5 : position.overlayY === 'bottom' ? 5 : 0,
  }),
);

/* Sheet, states section: a submenu opens after 100 ms of hover. */
/**
 * Constant HOVER_DELAY
 *
 * @description
 * Delay in milliseconds before opening a hovered submenu.
 *
 * @type {100}
 */
const HOVER_DELAY: 100 = 100;
/**
 * Constant TYPEAHEAD_RESET
 *
 * @description
 * Delay in milliseconds before clearing the typeahead query.
 *
 * @type {500}
 */
const TYPEAHEAD_RESET: 500 = 500;
/* The closing animation (`menu-out`, 240 ms) plus a margin, in case `animationend` never comes. */
/**
 * Constant CLOSE_FALLBACK
 *
 * @description
 * Fallback delay in milliseconds when the exit animation does not finish.
 *
 * @type {320}
 */
const CLOSE_FALLBACK: 320 = 320;

/* Mockup App.dc.html, `fixMenus`: a menu taller than the room left on its side is capped at that
   room and scrolls, but never below 96 px; the webapp's overlay-placement guide states the same
   rule. */
/**
 * Constant MIN_CAP
 *
 * @description
 * Smallest height in pixels the room cap can give a menu whose content is taller.
 *
 * @type {96}
 */
const MIN_CAP: 96 = 96;

/**
 * Constant VIEWPORT_MARGIN
 *
 * @description
 * Distance in pixels a panel keeps from the viewport edges (mockup `fixMenus`, `pad = 8`).
 *
 * @type {8}
 */
const VIEWPORT_MARGIN: 8 = 8;

/**
 * Constant LAYOUT_ATTRIBUTES
 *
 * @description
 * Attributes whose change can show or hide an item (`hidden`, a class such as `hidden` or
 * `max-sm:hidden`, an inline `display: none`), watched on the open panel's content so the panel
 * refits without an item being added or removed. Other attributes (`aria-*`, `data-highlighted`,
 * `title`) never change the panel's height, so they are left out and cost nothing.
 *
 * @type {string[]}
 */
const LAYOUT_ATTRIBUTES: string[] = ['hidden', 'class', 'style'];

/**
 * Constant ANCESTOR_ATTRIBUTES
 *
 * @description
 * Attributes watched on the ancestors of an inline panel while a submenu is open: those of
 * `LAYOUT_ATTRIBUTES`, and `open`, whose removal from a `<details>` ancestor hides its content.
 *
 * @type {string[]}
 */
const ANCESTOR_ATTRIBUTES: string[] = [...LAYOUT_ATTRIBUTES, 'open'];

/**
 * Interface OpenState
 *
 * @description
 * Origin, trigger and context retained while a menu is open.
 */
interface OpenState {
  // #region Properties
  /**
   * Property origin
   *
   * @description
   * Element or viewport point against which the menu is positioned.
   *
   * @type {HTMLElement | CwMenuPoint}
   * @readonly
   */
  readonly origin: HTMLElement | CwMenuPoint;

  /**
   * Property trigger
   *
   * @description
   * Element that opened the menu.
   *
   * @type {HTMLElement}
   * @readonly
   */
  readonly trigger: HTMLElement;

  /**
   * Property data
   *
   * @description
   * Consumer context associated with the open menu.
   *
   * @type {unknown}
   * @readonly
   */
  readonly data: unknown;

  /**
   * Property parent
   *
   * @description
   * Parent menu, or null for a root menu.
   *
   * @type {CwMenu | null}
   * @readonly
   */
  readonly parent: CwMenu | null;
  // #endregion
}

/**
 * Function isRendered
 *
 * @description
 * Tells whether an element can be seen and reached: connected, and not cut out by `hidden`, a
 * `hidden` class, `display: none`, a responsive class or `visibility: hidden`, on itself or an
 * ancestor. Uses `checkVisibility()` and, without it, the computed `display` up the ancestors and
 * the computed `visibility`, which inherits.
 *
 * @param {HTMLElement} element - Element to test.
 * @returns {boolean} Whether the element is rendered.
 */
function isRendered(element: HTMLElement): boolean {
  if (!element.isConnected) return false;
  if (typeof element.checkVisibility === 'function') {
    return element.checkVisibility({ visibilityProperty: true });
  }
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    if (getComputedStyle(node).display === 'none') return false;
  }
  const { visibility }: CSSStyleDeclaration = getComputedStyle(element);
  return visibility !== 'hidden' && visibility !== 'collapse';
}

/**
 * Function sideOf
 *
 * @description
 * Determines the displayed side from the chosen overlay position.
 *
 * @param {ConnectedPosition} pair - Chosen overlay connection position.
 * @returns {CwMenuSide} Side on which the overlay is displayed.
 */
function sideOf(pair: ConnectedPosition): CwMenuSide {
  if (pair.overlayY === 'bottom' && pair.originY === 'top') return 'top';
  if (pair.overlayX === 'start' && pair.originX === 'end') return 'right';
  if (pair.overlayX === 'end' && pair.originX === 'start') return 'left';
  return 'bottom';
}

/**
 * Component CwMenu
 *
 * @description
 * A menu of actions or options opened from a button (`[cwMenuTriggerFor]`), from a right click (`[cwContextMenuTriggerFor]`) or from another menu's item (submenu): DropdownMenu sheet of the Design System artifact. Holds `button[cwMenuItem]`, `button[cwMenuItemCheckbox]`, `cw-menu-radio-group` with `button[cwMenuItemRadio]`, `cw-menu-group`, `cw-menu-label` and `cw-menu-separator`. The panel (`role="menu"`) renders in a CDK overlay at the body level, placed on `side` and `align`. Its width follows the content up to `max-w-sm`. Placement follows one rule (mockup `App.dc.html`, integration guide, menu placement section): the panel opens on `side` when its content fits there, otherwise on the side with the most room; its height is capped at the room left on that side, less an 8 px viewport margin, never below 96 px, and what exceeds the cap scrolls inside the panel. `scrollable` adds a 20 rem ceiling for long option pickers. Items stay on one line. It opens from the trigger's corner (`animate-menu-in`) and closes with `animate-menu-out`, at once under reduced motion. One menu is open at a time, and opening it closes an open select, combobox, popover or date picker unless it sits inside them. Keyboard: ↓ ↑ in a loop skipping disabled and hidden items, Home and End, → opens a submenu, ← closes it, Enter and Space activate, a letter highlights the next item starting with it, Escape closes the current menu and gives the focus back to its trigger, Tab closes every menu. A click outside closes the menus. The pointer and the arrows share one highlight (`data-highlighted`). `inline` renders the panel in place, always open (a menu shown inside a page, the stories); name it with `ariaLabel` then. A panel opened by a trigger is named by that trigger (`aria-labelledby`), or by `ariaLabel` when given. `closed` fires when an opened menu closes.
 *
 * With `provideCwPhoneSheets` (`@cadenway/ui/core`), below 768 px the panel opens as a sheet docked
 * above the bottom tab bar, full width between gutters (mockup `App.dc.html`); the keyboard, the focus,
 * Escape and outside clicks behave the same.
 */
@Component({
  selector: 'cw-menu',
  imports: [CdkScrollable, NgTemplateOutlet],
  host: { class: 'contents' },
  templateUrl: './menu.component.html',
})
export class CwMenu {
  // #region Properties
  /**
   * Property side
   *
   * @description
   * Side of the trigger the menu opens on; ignored for a submenu (always on the right).
   *
   * @type {InputSignal<CwMenuSide>}
   * @readonly
   */
  public readonly side: InputSignal<CwMenuSide> = input<CwMenuSide>('bottom');

  /**
   * Property align
   *
   * @description
   * Alignment along the side; ignored for a submenu.
   *
   * @type {InputSignal<CwMenuAlign>}
   * @readonly
   */
  public readonly align: InputSignal<CwMenuAlign> = input<CwMenuAlign>('start');

  /**
   * Property sideOffset
   *
   * @description
   * Gap in pixels between the trigger and the panel, 4 by default; ignored for a submenu. The
   * mockup's rail menus open 4 px right of the 56 px rail (`left-full ml-1`), so a trigger inside
   * the rail gives the distance from its own edge to the rail's.
   *
   * @type {InputSignalWithTransform<number, unknown>}
   * @readonly
   */
  public readonly sideOffset: InputSignalWithTransform<number, unknown> = input(4, {
    transform: numberAttribute,
  });

  /**
   * Property minWidth
   *
   * @description
   * Minimum width of the panel, a Tailwind spacing step: `32` (128 px, default) to `72` (288 px),
   * never more than the viewport less 16 px, and none in a phone sheet. The width still follows
   * the content up to `max-w-sm`.
   *
   * @type {InputSignal<CwMenuMinWidth>}
   * @readonly
   */
  public readonly minWidth: InputSignal<CwMenuMinWidth> = input<CwMenuMinWidth>('32');

  /**
   * Property ariaLabel
   *
   * @description
   * Accessible name of the panel; required when `inline`, else the trigger names it.
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly ariaLabel: InputSignal<string> = input('');

  /**
   * Property inline
   *
   * @description
   * Renders the panel in place, always open, instead of in an overlay opened by a trigger.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly inline: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property scrollable
   *
   * @description
   * Adds a 20 rem ceiling for long option pickers. Every overlay menu, scrollable or not, is
   * already capped at the room left on its side (96 px at least) and scrolls beyond it; this
   * ceiling only shortens a picker that would fit.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly scrollable: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property closed
   *
   * @description
   * Emitted each time an opened menu closes (item activated, Escape, Tab, outside click).
   *
   * @type {OutputEmitterRef<void>}
   * @readonly
   */
  public readonly closed: OutputEmitterRef<void> = output();

  /**
   * Property ids
   *
   * @description
   * Identifier generator for menu panels and triggers.
   *
   * @type {_IdGenerator}
   * @readonly
   */
  private readonly ids: _IdGenerator = inject(_IdGenerator);

  /**
   * Property panelId
   *
   * @description
   * Id of the panel, for the trigger's `aria-controls`.
   *
   * @type {string}
   * @readonly
   */
  public readonly panelId: string = this.ids.getId('cw-menu-');

  /**
   * Property state
   *
   * @description
   * Current open state, or null when closed.
   *
   * @type {WritableSignal<OpenState | null>}
   * @readonly
   */
  private readonly state: WritableSignal<OpenState | null> = signal<OpenState | null>(null);

  /**
   * Property isOpen
   *
   * @description
   * Whether the menu is open (always false for an `inline` menu).
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  public readonly isOpen: Signal<boolean> = computed(() => this.state() !== null);

  /**
   * Property openedBy
   *
   * @description
   * The element that opened the menu, while it is open.
   *
   * @type {Signal<HTMLElement | null>}
   * @readonly
   */
  public readonly openedBy: Signal<HTMLElement | null> = computed(
    () => this.state()?.trigger ?? null,
  );

  /**
   * Property data
   *
   * @description
   * The object given by the trigger that opened the menu (`cwContextMenuData`), while open.
   *
   * @type {Signal<unknown>}
   * @readonly
   */
  public readonly data: Signal<unknown> = computed(() => this.state()?.data);

  /**
   * Property ɵactive
   *
   * @description
   * The highlighted item; the items read it for `data-highlighted`. Not public API.
   *
   * @type {WritableSignal<MenuItemHandle | null>}
   * @readonly
   */
  public readonly ɵactive: WritableSignal<MenuItemHandle | null> = signal<MenuItemHandle | null>(
    null,
  );

  /**
   * Property panelClasses
   *
   * @description
   * Combines the panel styling, minimum width and overflow policy. An overlay panel scrolls
   * inside the height its pane gets from the room cap (`positionStrategy`); an inline panel keeps
   * its natural height unless `scrollable` gives it the 20 rem ceiling.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly panelClasses: Signal<string> = computed(() => {
    const classes: string = `${PANEL} ${MIN_WIDTHS[this.minWidth()]}`;
    if (this.inline() && !this.scrollable()) return classes;
    const overflow: string = `${classes} overflow-y-auto overscroll-y-contain`;
    return this.scrollable() ? `${overflow} max-h-80` : overflow;
  });

  /**
   * Property labelledBy
   *
   * @description
   * Trigger identifier used to label the panel when no explicit label is given.
   *
   * @type {Signal<string | null>}
   * @readonly
   */
  protected readonly labelledBy: Signal<string | null> = computed(() =>
    this.ariaLabel() ? null : (this.state()?.trigger.id ?? null),
  );

  /**
   * Property template
   *
   * @description
   * Template attached to the overlay.
   *
   * @type {Signal<TemplateRef<unknown>>}
   * @readonly
   */
  private readonly template: Signal<TemplateRef<unknown>> = viewChild.required('panel', {
    read: TemplateRef,
  });

  /**
   * Property inlinePanel
   *
   * @description
   * Panel element rendered in inline mode.
   *
   * @type {Signal<ElementRef<HTMLElement> | undefined>}
   * @readonly
   */
  private readonly inlinePanel: Signal<ElementRef<HTMLElement> | undefined> = viewChild<
    string,
    ElementRef<HTMLElement>
  >('panelElement', {
    read: ElementRef,
  });

  /**
   * Property allItems
   *
   * @description
   * Descendant menu items including items from nested menus.
   *
   * @type {Signal<readonly MenuItemHandle[]>}
   * @readonly
   */
  private readonly allItems: Signal<readonly MenuItemHandle[]> = contentChildren(CW_MENU_ITEM, {
    descendants: true,
  });

  /**
   * Property items
   *
   * @description
   * Items owned by this menu, excluding nested menus.
   *
   * @type {Signal<MenuItemHandle[]>}
   * @readonly
   */
  private readonly items: Signal<MenuItemHandle[]> = computed(() =>
    this.allItems().filter((item) => item.menu === this),
  );

  /**
   * Property injector
   *
   * @description
   * Injector used to create overlay strategies.
   *
   * @type {Injector}
   * @readonly
   */
  private readonly injector: Injector = inject(Injector);

  /**
   * Property scrollDispatcher
   *
   * @description
   * Identifies scrollable ancestors that can hide a submenu's trigger.
   *
   * @type {ScrollDispatcher}
   * @readonly
   */
  private readonly scrollDispatcher: ScrollDispatcher = inject(ScrollDispatcher);

  /**
   * Property viewportRuler
   *
   * @description
   * Reports viewport resizes, throttled, so the open panel refits when a breakpoint changes which
   * items are shown.
   *
   * @type {ViewportRuler}
   * @readonly
   */
  private readonly viewportRuler: ViewportRuler = inject(ViewportRuler);

  /**
   * Property viewContainerRef
   *
   * @description
   * Container supplying the overlay template context.
   *
   * @type {ViewContainerRef}
   * @readonly
   */
  private readonly viewContainerRef: ViewContainerRef = inject(ViewContainerRef);

  /**
   * Property document
   *
   * @description
   * Document used to inspect the active element.
   *
   * @type {Document}
   * @readonly
   */
  private readonly document: Document = inject(DOCUMENT);

  /**
   * Property stopOpeningRelease
   *
   * @description
   * Stops holding back the release of the right click that opened the menu (`ɵholdOpeningRelease`);
   * called when the menu opens again, closes or is destroyed.
   *
   * @type {(() => void) | null}
   */
  private stopOpeningRelease: (() => void) | null = null;

  /**
   * Property destroyed
   *
   * @description
   * Set when the menu is destroyed. A consumer can destroy it from a `closed` handler that `open`
   * runs while it closes the previous session; `open` then stops before installing anything.
   *
   * @type {boolean}
   */
  private destroyed: boolean = false;

  /**
   * Property directionality
   *
   * @description
   * Optional text direction used for keyboard navigation.
   *
   * @type {Directionality | null}
   * @readonly
   */
  private readonly directionality: Directionality | null = inject(Directionality, {
    optional: true,
  });

  /**
   * Property stack
   *
   * @description
   * Shared stack coordinating floating panels.
   *
   * @type {ɵPanelStack}
   * @readonly
   */
  private readonly stack: ɵPanelStack = inject(ɵPanelStack);

  /**
   * Property stacked
   *
   * @description
   * Root menu entry registered with the shared panel stack.
   *
   * @type {ɵStackedPanel}
   * @readonly
   */
  private readonly stacked: ɵStackedPanel = {
    close: () => {
      this.close();
    },
    contains: (node) => this.holds(node),
  };

  /**
   * Property keyManager
   *
   * @description
   * Focus manager for the menu items.
   *
   * @type {FocusKeyManager<MenuItemHandle>}
   * @readonly
   */
  private readonly keyManager: FocusKeyManager<MenuItemHandle> = new FocusKeyManager(
    this.items,
    this.injector,
  )
    .withWrap()
    .skipPredicate((item: MenuItemHandle) => !this.reachable(item));

  /**
   * Property overlayRef
   *
   * @description
   * Overlay used by this menu, or null before creation.
   *
   * @type {OverlayRef | null}
   */
  private overlayRef: OverlayRef | null = null;

  /**
   * Property panel
   *
   * @description
   * Rendered overlay panel, or null when absent.
   *
   * @type {HTMLElement | null}
   */
  private panel: HTMLElement | null = null;

  /**
   * Property contentObserver
   *
   * @description
   * Watches the projected content of the open panel, an inline panel or a phone sheet included:
   * items added, removed or renamed, and items shown or hidden through `hidden`, `class` or
   * `style`. Null while no panel is open.
   *
   * @type {MutationObserver | null}
   */
  private contentObserver: MutationObserver | null = null;

  /**
   * Property ancestorObserver
   *
   * @description
   * Watches the `hidden`, `class` and `style` attributes of the ancestors of an inline panel, only
   * while one of its submenus is open. A class on the `cw-menu` host or on an ancestor can hide a
   * submenu's trigger through a descendant rule without any mutation inside the panel, which the
   * content observer never sees. Null otherwise, and always for an overlay panel.
   *
   * @type {MutationObserver | null}
   */
  private ancestorObserver: MutationObserver | null = null;

  /**
   * Property viewportSubscription
   *
   * @description
   * Subscription to viewport size changes while a panel is open or inline. A breakpoint crossing
   * can show or hide an item (`max-sm:hidden`) without any DOM mutation, so the content observer
   * never sees it.
   *
   * @type {Subscription | null}
   */
  private viewportSubscription: Subscription | null = null;

  /**
   * Property refitFrame
   *
   * @description
   * Pending animation frame of the next settle (and refit), or null. Content mutations arrive in
   * bursts (a list replaced item by item, several items toggled together): they share one frame,
   * so the panel is measured and repositioned once per frame.
   *
   * @type {number | null}
   */
  private refitFrame: number | null = null;

  /**
   * Property positionSubscription
   *
   * @description
   * Subscription to overlay position changes.
   *
   * @type {Subscription | null}
   */
  private positionSubscription: Subscription | null = null;

  /**
   * Property child
   *
   * @description
   * Open submenu, or null when none is open.
   *
   * @type {CwMenu | null}
   */
  private child: CwMenu | null = null;

  /**
   * Property hoverTimer
   *
   * @description
   * Pending submenu hover timer.
   *
   * @type {ReturnType<typeof setTimeout> | undefined}
   */
  private hoverTimer: ReturnType<typeof setTimeout> | undefined;

  /**
   * Property typeaheadTimer
   *
   * @description
   * Pending timer that clears the typeahead query.
   *
   * @type {ReturnType<typeof setTimeout> | undefined}
   */
  private typeaheadTimer: ReturnType<typeof setTimeout> | undefined;

  /**
   * Property typed
   *
   * @description
   * Accumulated typeahead query.
   *
   * @type {string}
   */
  private typed: string = '';
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Synchronizes active items and cleans up overlay resources on destruction.
   *
   * @constructor
   */
  public constructor() {
    const changes: Subscription = this.keyManager.change.subscribe(() => {
      this.ɵactive.set(this.keyManager.activeItem);
    });
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      changes.unsubscribe();
      clearTimeout(this.hoverTimer);
      clearTimeout(this.typeaheadTimer);
      this.forgetOpeningRelease();
      this.positionSubscription?.unsubscribe();
      this.stopContentWatch();
      this.release(this.state()?.parent ?? null);
      // Forget the open state first: disposing detaches the pane, which must not emit `closed`.
      this.state.set(null);
      this.child = null;
      this.overlayRef?.dispose();
    });
    // An inline panel is always open and has no overlay: it watches its items from its first render.
    afterRenderEffect((onCleanup: (cleanupFn: () => void) => void) => {
      const panel: HTMLElement | undefined = this.inline()
        ? this.inlinePanel()?.nativeElement
        : undefined;
      if (!panel) return;
      this.watchContent(panel, false);
      onCleanup(() => {
        this.stopContentWatch();
      });
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method open
   *
   * @description
   * Opens the menu against `options.origin`; triggers call it. A menu already open moves there. Opening a root menu closes any other open menu; opening a submenu closes its open sibling. Does nothing for an `inline` menu.
   *
   * Closing the previous session or the other menus runs their `closed` handlers, which may destroy
   * this menu; it then stays closed. A caller that tracks the open state or subscribes to `closed`
   * does so only when this returns `true`.
   *
   * @param {CwMenuOpenOptions} options - Origin, trigger and opening options for the menu.
   * @returns {boolean} `true` when the menu is open, `false` when it is inline or was destroyed while
   * opening.
   */
  public open(options: CwMenuOpenOptions): boolean {
    if (this.inline()) return false;
    if (this.state()) this.ɵclose('none');
    if (this.isDestroyed()) return false;
    // Still running its closing animation: start again from a clean pane.
    if (this.overlayRef?.hasAttached()) this.detach();
    const parent: CwMenu | null = options.parent ?? null;
    if (parent) {
      // The keyboard can open a submenu before the parent's first overlay layout.
      parent.overlayRef?.updatePosition();
      parent.adoptChild(this);
    } else this.stack.open(this.stacked, options.trigger);
    // Closing the other menus emitted their `closed`, whose handlers may have destroyed this menu:
    // take back the registration made after its teardown, and install nothing on its behalf.
    if (this.isDestroyed()) {
      this.release(parent);
      return false;
    }
    // Every right-click entry point (the context-menu directive, a data table row, a board card or
    // column, a calendar day) passes its event here, so the release is held back for each of them.
    this.stopOpeningRelease = options.event
      ? ɵholdOpeningRelease(this.document, options.event)
      : null;
    // The panel is named by its trigger (`aria-labelledby`), which therefore needs an id.
    options.trigger.id ||= this.ids.getId('cw-menu-trigger-');
    this.state.set({
      origin: options.origin,
      trigger: options.trigger,
      data: options.data,
      parent,
    });

    const positions: ConnectedPosition[] = [
      ...(options.positions ??
        (parent
          ? SUBMENU_POSITIONS
          : ɵpanelPositions(this.side(), this.align(), this.sideOffset()))),
    ];
    // Mockup App.dc.html: on a phone the rail's menus and submenus dock above the tab bar. The
    // pane stays in the overlay container, as on a large screen: inserted after its trigger, a
    // submenu would sit inside its parent menu and its keys would reach the parent's handler.
    const sheet: ɵPhoneSheet | null = ɵphoneSheet(this.injector, null);
    if (sheet) this.positionSubscription?.unsubscribe();
    const overlayRef: OverlayRef = this.ensureOverlay(
      sheet?.strategy ?? this.positionStrategy(options.origin, positions),
    );
    overlayRef.updateSize(
      sheet ? { width: sheet.width, maxHeight: sheet.maxHeight } : { width: '', maxHeight: '' },
    );
    if (sheet) overlayRef.overlayElement.setAttribute('data-presentation', 'sheet');
    else overlayRef.overlayElement.removeAttribute('data-presentation');
    const view: { rootNodes: unknown[]; detectChanges: () => void } = overlayRef.attach(
      new TemplatePortal(this.template(), this.viewContainerRef),
    );
    view.detectChanges();
    const panel: HTMLElement | undefined = view.rootNodes.find(
      (node): node is HTMLElement => node instanceof HTMLElement,
    );
    this.panel = panel ?? null;
    if (panel) {
      panel.setAttribute('data-state', 'open');
      // The preferred position until the overlay reports the one it took; a sheet stays put.
      panel.style.setProperty('--menu-from', sheet?.menuFrom ?? ɵmenuFrom(positions[0]));
      panel.setAttribute('data-side', sheet ? 'top' : sideOf(positions[0]));
      panel.style.minHeight = sheet ? '' : `${String(this.minCap(panel))}px`;
    }
    this.stopContentWatch();
    if (panel) this.watchContent(panel, !sheet);
    const focus: CwMenuFocus = options.focus ?? 'panel';
    this.ɵfocus(focus);
    if (focus === 'first' || focus === 'last') {
      // The host can project different commands after it renders this opening's context.
      const items: MenuItemHandle[] = this.items();
      const focused: Element | null = this.document.activeElement;
      afterNextRender(
        () => {
          if (this.panel !== panel || !this.state() || this.items() === items) return;
          const active: Element | null = this.document.activeElement;
          if (
            active === focused ||
            (focused && !focused.isConnected && active === this.document.body)
          ) {
            this.ɵfocus(focus);
          }
        },
        { injector: this.injector },
      );
    }
    return true;
  }

  /**
   * Method close
   *
   * @description
   * Closes the menu and its submenus; the focus goes back to the trigger if it was inside.
   */
  public close(): void {
    this.ɵclose('auto');
  }

  /**
   * Method ɵclose
   *
   * @description
   * Closes the menu and its submenus. `trigger` gives the focus back to the trigger, `auto` only when the focus was inside the menus (an outside click on another control keeps its focus), `none` leaves it. An `inline` menu closes its submenus only. Not public API.
   *
   * @param {'trigger' | 'auto' | 'none'} restore - Focus restoration behavior when the menu closes.
   */
  public ɵclose(restore: 'trigger' | 'auto' | 'none'): void {
    const state: OpenState | null = this.state();
    if (!state) {
      this.child?.ɵclose(restore);
      return;
    }
    const focusInside: boolean = this.containsFocus();
    this.forgetOpeningRelease();
    this.child?.ɵclose('none');
    clearTimeout(this.hoverTimer);
    this.release(state.parent);
    this.state.set(null);
    this.keyManager.updateActiveItem(-1);
    this.ɵactive.set(null);
    if (restore === 'trigger' || (restore === 'auto' && focusInside)) state.trigger.focus();
    this.animateOut();
    this.closed.emit();
  }

  /**
   * Method forgetOpeningRelease
   *
   * @description
   * Stops holding back the release of the right click that opened the menu.
   */
  private forgetOpeningRelease(): void {
    this.stopOpeningRelease?.();
    this.stopOpeningRelease = null;
  }

  /**
   * Method isDestroyed
   *
   * @description
   * Reads `destroyed` again after a call that may have run `closed` handlers, which can destroy the
   * menu; a method keeps the type checker from carrying over an earlier check of the flag.
   *
   * @returns {boolean} `true` once the menu is destroyed.
   */
  private isDestroyed(): boolean {
    return this.destroyed;
  }

  /**
   * Method ɵcloseAll
   *
   * @description
   * Closes the whole chain of menus after an item was activated. Not public API.
   */
  public ɵcloseAll(): void {
    this.root().ɵclose('trigger');
  }

  /**
   * Method ɵfocus
   *
   * @description
   * Moves the focus inside the open panel (see `CwMenuFocus`). Not public API.
   *
   * @param {CwMenuFocus} focus - Target that receives focus after opening.
   */
  public ɵfocus(focus: CwMenuFocus): void {
    switch (focus) {
      case 'first':
      case 'last':
        // Every item hidden or disabled: the panel takes the focus, or it would stay on the trigger.
        if (!this.items().some((item: MenuItemHandle) => this.reachable(item))) {
          this.panelElement()?.focus();
        } else if (focus === 'first') this.keyManager.setFirstItemActive();
        else this.keyManager.setLastItemActive();
        break;
      case 'panel':
        this.panelElement()?.focus();
        break;
      case 'none':
        break;
    }
  }

  /**
   * Method ɵopenSubmenu
   *
   * @description
   * Opens the submenu of `item`, or only moves the focus when it is already open. Not public API.
   *
   * @param {MenuItemHandle} item - Menu item involved in the interaction.
   * @param {CwMenuFocus} focus - Target that receives focus after opening.
   */
  public ɵopenSubmenu(item: MenuItemHandle, focus: CwMenuFocus): void {
    const submenu: CwMenu | null = item.submenu();
    if (!submenu || item.disabled) return;
    clearTimeout(this.hoverTimer);
    if (submenu.openedBy() === item.element) {
      submenu.ɵfocus(focus);
      return;
    }
    submenu.open({ origin: item.element, trigger: item.element, parent: this, focus });
  }

  /**
   * Method ɵhover
   *
   * @description
   * The pointer entered `item`: it takes the highlight (and the focus) at once; after 100 ms another item's submenu closes and the item's own submenu opens. Not public API.
   *
   * @param {MenuItemHandle} item - Menu item involved in the interaction.
   */
  public ɵhover(item: MenuItemHandle): void {
    if (item.disabled) return;
    if (this.keyManager.activeItem !== item) this.keyManager.setActiveItem(item);
    clearTimeout(this.hoverTimer);
    this.hoverTimer = setTimeout(() => {
      if (this.child && this.child.openedBy() !== item.element) this.child.ɵclose('none');
      if (item.submenu()) this.ɵopenSubmenu(item, 'none');
    }, HOVER_DELAY);
  }

  /**
   * Method ɵfocused
   *
   * @description
   * An item got the focus (Tab inside an inline menu, a click, a script): the arrows go on from it. Not public API.
   *
   * @param {MenuItemHandle} item - Menu item involved in the interaction.
   */
  public ɵfocused(item: MenuItemHandle): void {
    if (this.keyManager.activeItem === item) return;
    this.keyManager.updateActiveItem(item);
    this.ɵactive.set(item);
  }

  /**
   * Method ɵunhover
   *
   * @description
   * The pointer left an item before its submenu opened. Not public API.
   */
  public ɵunhover(): void {
    clearTimeout(this.hoverTimer);
  }

  /**
   * Method onAnimationEnd
   *
   * @description
   * Aligns a submenu opened while its panel or trigger was still entering.
   *
   * @param {AnimationEvent} event - Completed panel or item animation.
   */
  protected onAnimationEnd(event: AnimationEvent): void {
    if (
      this.child &&
      event.target instanceof Element &&
      event.target.contains(this.child.openedBy())
    ) {
      this.child.overlayRef?.updatePosition();
    }
  }

  /**
   * Method onKeydown
   *
   * @description
   * Handles menu navigation, submenu keys and typeahead.
   *
   * @param {KeyboardEvent} event - Browser event associated with the interaction.
   */
  protected onKeydown(event: KeyboardEvent): void {
    const state: OpenState | null = this.state();
    const rtl: boolean = this.directionality?.value === 'rtl';
    switch (event.key) {
      case 'Escape':
        if (!state) return;
        event.preventDefault();
        // A dialog around the trigger must not close with the menu (integration guide, Dialog).
        event.stopPropagation();
        this.ɵclose('trigger');
        return;
      case 'Tab':
        // The focus returns to the root trigger and the browser moves it on from there.
        if (state) this.root().ɵclose('trigger');
        return;
      case rtl ? 'ArrowLeft' : 'ArrowRight': {
        const item: MenuItemHandle | null = this.keyManager.activeItem;
        if (item?.submenu()) {
          event.preventDefault();
          this.ɵopenSubmenu(item, 'first');
        }
        return;
      }
      case rtl ? 'ArrowRight' : 'ArrowLeft':
        if (state?.parent) {
          event.preventDefault();
          this.ɵclose('trigger');
        }
        return;
    }
    if (ɵnavigateList(this.keyManager, event, 'vertical', rtl)) {
      this.child?.ɵclose('none');
      ɵcancelKey(event);
      return;
    }
    if (this.typeahead(event)) event.preventDefault();
  }

  /**
   * Method typeahead
   *
   * @description
   * Moves the active item to a matching label for a typed character.
   *
   * @param {KeyboardEvent} event - Browser event associated with the interaction.
   * @returns {boolean} Whether the key was handled as typeahead.
   */
  private typeahead(event: KeyboardEvent): boolean {
    const { key }: KeyboardEvent = event;
    if (key.length !== 1 || key === ' ' || event.ctrlKey || event.metaKey || event.altKey) {
      return false;
    }
    clearTimeout(this.typeaheadTimer);
    this.typed += ɵfold(key);
    this.typeaheadTimer = setTimeout(() => {
      this.typed = '';
    }, TYPEAHEAD_RESET);
    const items: MenuItemHandle[] = this.items();
    // A first letter moves past the current item; more letters refine the current match.
    const current: number = this.keyManager.activeItemIndex ?? -1;
    const from: number = this.typed.length === 1 ? current + 1 : Math.max(current, 0);
    for (let step: number = 0; step < items.length; step++) {
      const item: MenuItemHandle = items[(from + step) % items.length];
      if (this.reachable(item) && ɵfold(item.getLabel()).startsWith(this.typed)) {
        this.keyManager.setActiveItem(item);
        this.child?.ɵclose('none');
        break;
      }
    }
    return true;
  }

  /**
   * Method minCap
   *
   * @description
   * The height under which the room cap never squeezes the panel: 96 px, or the content's own
   * height when it is shorter, so a short menu is never stretched.
   *
   * @param {HTMLElement} panel - Rendered panel, measured at its natural height.
   * @returns {number} Minimum panel height in pixels.
   */
  private minCap(panel: HTMLElement): number {
    // `scrollHeight` is the content height whatever the cap; the borders are outside it.
    const borders: number = panel.offsetHeight - panel.clientHeight;
    return Math.min(MIN_CAP, panel.scrollHeight + borders);
  }

  /**
   * Method changesLayout
   *
   * @description
   * Tells whether a mutation of the open panel can change its content height. The panel's own
   * `style` is excluded: the refit, the entrance and `keepInView` write it themselves, and
   * counting those writes would make every refit trigger the next one.
   *
   * @param {MutationRecord} record - Mutation reported for the panel or its content.
   * @param {HTMLElement} panel - Open overlay panel.
   * @returns {boolean} Whether the mutation calls for a refit.
   */
  private changesLayout(record: MutationRecord, panel: HTMLElement): boolean {
    return !(
      record.type === 'attributes' &&
      record.target === panel &&
      record.attributeName === 'style'
    );
  }

  /**
   * Method watchContent
   *
   * @description
   * Starts watching the items of a panel, for every presentation (overlay, phone sheet, inline):
   * a mutation of the content or a viewport resize schedules `settleHidden`, and, for an overlay
   * panel next to its trigger, the refit of its minimum height too. Call `stopContentWatch` first.
   *
   * @param {HTMLElement} panel - Panel to watch.
   * @param {boolean} refit - Whether the panel also refits its height and position, as an overlay
   * panel beside its trigger does; a phone sheet and an inline panel do not.
   */
  private watchContent(panel: HTMLElement, refit: boolean): void {
    // The host can project other items while the menu is open (a filtered or loaded list), or
    // show and hide the ones it has: the minimum measured at opening would then squeeze a longer
    // list under 96 px, or keep a short one in an empty 96 px panel, and a hidden item must stop
    // being a keyboard target. A viewport resize does the same through a responsive class
    // (`max-sm:hidden`), with no mutation to observe.
    const observer: MutationObserver = new MutationObserver((records: MutationRecord[]) => {
      if (records.some((record: MutationRecord) => this.changesLayout(record, panel))) {
        this.scheduleSettle(panel, refit);
      }
    });
    observer.observe(panel, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: LAYOUT_ATTRIBUTES,
    });
    this.contentObserver = observer;
    this.viewportSubscription = this.viewportRuler.change().subscribe(() => {
      this.scheduleSettle(panel, refit);
    });
  }

  /**
   * Method scheduleSettle
   *
   * @description
   * Settles hidden items, and refits an overlay panel, on the next animation frame, once however
   * many mutations came before it.
   *
   * @param {HTMLElement} panel - Watched panel.
   * @param {boolean} refit - Whether to refit the panel's height and position too.
   */
  private scheduleSettle(panel: HTMLElement, refit: boolean): void {
    if (this.refitFrame !== null) return;
    this.refitFrame = requestAnimationFrame(() => {
      this.refitFrame = null;
      if (this.panelElement() !== panel) return;
      this.settleHidden();
      if (refit) this.fitMinCap(panel);
    });
  }

  /**
   * Method reachable
   *
   * @description
   * Whether the arrows, Home, End and the typeahead may land on an item: it is enabled and
   * rendered. A hidden item is never a keyboard target, whichever way it was hidden.
   *
   * @param {MenuItemHandle} item - Item of this menu.
   * @returns {boolean} Whether the item can take the focus.
   */
  private reachable(item: MenuItemHandle): boolean {
    return !item.disabled && isRendered(item.element);
  }

  /**
   * Method settleHidden
   *
   * @description
   * Runs once the content changed: closes an open submenu whose trigger was hidden, and moves the
   * highlight off a hidden active item to the next reachable item, else the previous one, else
   * none. A browser drops the focus of an element that stops being rendered, so the focus follows
   * the highlight (to the panel when no item is left), but only when it was in the menu or lost
   * (on the body): a focus the user moved to another control stays there.
   */
  private settleHidden(): void {
    const focused: Element | null = this.document.activeElement;
    const restore: boolean = this.containsFocus() || !focused || focused === this.document.body;
    const child: CwMenu | null = this.child;
    const trigger: HTMLElement | null = child?.openedBy() ?? null;
    const closedChild: boolean = !!child && !!trigger && !isRendered(trigger);
    if (closedChild) child?.ɵclose('none');
    const active: MenuItemHandle | null = this.keyManager.activeItem;
    if (active && isRendered(active.element)) {
      if (closedChild && restore) active.focus();
      return;
    }
    if (!active && !(closedChild && restore)) return;
    const items: MenuItemHandle[] = this.items();
    const index: number = active ? items.indexOf(active) : -1;
    const next: MenuItemHandle | undefined =
      items.slice(index + 1).find((item: MenuItemHandle) => this.reachable(item)) ??
      items
        .slice(0, Math.max(index, 0))
        .reverse()
        .find((item: MenuItemHandle) => this.reachable(item));
    if (next && restore) {
      this.keyManager.setActiveItem(next);
      return;
    }
    if (next) {
      this.keyManager.updateActiveItem(next);
      this.ɵactive.set(next);
      return;
    }
    this.keyManager.updateActiveItem(-1);
    this.ɵactive.set(null);
    if (restore) this.panelElement()?.focus();
  }

  /**
   * Method stopContentWatch
   *
   * @description
   * Stops observing the panel's content and the viewport, and drops the settle still waiting for
   * its frame.
   */
  private stopContentWatch(): void {
    this.contentObserver?.disconnect();
    this.contentObserver = null;
    this.viewportSubscription?.unsubscribe();
    this.viewportSubscription = null;
    this.stopAncestorWatch();
    if (this.refitFrame !== null) cancelAnimationFrame(this.refitFrame);
    this.refitFrame = null;
  }

  /**
   * Method fitMinCap
   *
   * @description
   * Sets the panel's minimum height from its current content (`minCap`) and repositions the pane,
   * whose room cap and side depend on it. The previous minimum is cleared first: it would
   * otherwise count as content height and keep a shrunk list in a 96 px panel.
   *
   * @param {HTMLElement} panel - Open overlay panel.
   */
  private fitMinCap(panel: HTMLElement): void {
    panel.style.minHeight = '';
    const minimum: string = `${String(this.minCap(panel))}px`;
    panel.style.minHeight = minimum;
    this.overlayRef?.updatePosition();
  }

  /**
   * Method positionStrategy
   *
   * @description
   * Creates a connected position strategy and observes its chosen position. The first position
   * where the content fits wins; when none fits, the CDK keeps the one showing the most of the
   * panel, which is the side with the most room, and its flexible dimensions cap the pane at the
   * room left on that side less the 8 px margin, so the panel scrolls (`panelClasses`). The panel
   * is never pushed over its trigger.
   *
   * @param {HTMLElement | CwMenuPoint} origin - Element or viewport point used as overlay origin.
   * @param {ConnectedPosition[]} positions - Overlay positions to try in order.
   * @returns {FlexibleConnectedPositionStrategy} Configured connected overlay strategy.
   */
  private positionStrategy(
    origin: HTMLElement | CwMenuPoint,
    positions: ConnectedPosition[],
  ): FlexibleConnectedPositionStrategy {
    const strategy: FlexibleConnectedPositionStrategy = createFlexibleConnectedPositionStrategy(
      this.injector,
      origin,
    )
      .withPositions(positions)
      .withFlexibleDimensions(true)
      // The cap follows the room at every reposition: a scroll or a moved trigger that gives the
      // menu more room lets it grow back, instead of keeping the size of its first placement.
      .withGrowAfterOpen(true)
      .withPush(false)
      .withViewportMargin(VIEWPORT_MARGIN);
    if (origin instanceof HTMLElement && this.state()?.parent) {
      strategy.withScrollableContainers(this.scrollDispatcher.getAncestorScrollContainers(origin));
    }
    // `positionChanges` only fires when the chosen pair changes. A scroll, a resize or a moved
    // trigger repositions the pane on the same pair through `apply` (the strategy's own viewport
    // listener calls it too), so the slide back inside the margin is measured after each of them.
    const apply: () => void = strategy.apply.bind(strategy);
    strategy.apply = (): void => {
      apply();
      this.keepInView();
    };
    this.positionSubscription?.unsubscribe();
    this.positionSubscription = strategy.positionChanges.subscribe(
      ({ connectionPair, scrollableViewProperties }: ConnectedOverlayPositionChange) => {
        const parent: CwMenu | null | undefined = this.state()?.parent;
        if (parent && scrollableViewProperties.isOriginOutsideView) {
          // Returning focus to the hidden item would scroll it back into view.
          if (this.containsFocus() || this.document.activeElement === origin) {
            parent.panelElement()?.focus({ preventScroll: true });
          }
          this.ɵclose('none');
        } else {
          this.applyPosition(connectionPair);
        }
      },
    );
    return strategy;
  }

  /**
   * Method applyPosition
   *
   * @description
   * Updates the panel side and animation origin for the chosen position.
   *
   * @param {ConnectionPositionPair} pair - Chosen overlay connection position.
   */
  private applyPosition(pair: ConnectionPositionPair): void {
    const panel: HTMLElement | null = this.panel;
    if (!panel) return;
    panel.style.setProperty('--menu-from', ɵmenuFrom(pair));
    panel.setAttribute('data-side', sideOf(pair));
  }

  /**
   * Method keepInView
   *
   * @description
   * Slides the panel back inside the viewport margin when the 96 px minimum made it taller than
   * the room left on both sides (a very short window): the panel then overlaps its trigger rather
   * than leaving the screen. Uses the `translate` property, which the CDK's `transform` and the
   * entrance clip do not touch. Runs after every reposition of the pane (`positionStrategy`), so a slide no longer needed after a scroll, a resize or a moved trigger is dropped.
   */
  private keepInView(): void {
    const panel: HTMLElement | null = this.panel;
    if (!panel) return;
    panel.style.translate = '';
    const rect: DOMRect = panel.getBoundingClientRect();
    const height: number = this.document.documentElement.clientHeight;
    if (!height) return;
    let shift: number = 0;
    if (rect.bottom > height - VIEWPORT_MARGIN) shift = height - VIEWPORT_MARGIN - rect.bottom;
    if (rect.top + shift < VIEWPORT_MARGIN) shift = VIEWPORT_MARGIN - rect.top;
    if (shift) panel.style.translate = `0 ${String(Math.round(shift))}px`;
  }

  /**
   * Method ensureOverlay
   *
   * @description
   * Creates or updates the overlay for the supplied position strategy.
   *
   * @param {PositionStrategy} strategy - Position strategy to apply to the overlay: next to the
   * trigger, or docked as a phone sheet.
   * @returns {OverlayRef} Overlay using the requested position strategy.
   */
  private ensureOverlay(strategy: PositionStrategy): OverlayRef {
    if (this.overlayRef) {
      this.overlayRef.updatePositionStrategy(strategy);
      return this.overlayRef;
    }
    const overlayRef: OverlayRef = createOverlayRef(this.injector, {
      positionStrategy: strategy,
      scrollStrategy: createRepositionScrollStrategy(this.injector),
      direction: this.directionality?.value ?? 'ltr',
      disposeOnNavigation: true,
    });
    overlayRef.outsidePointerEvents().subscribe((event) => {
      this.onOutsidePointer(event);
    });
    overlayRef.detachments().subscribe(() => {
      // Detached from outside (navigation): forget the open state.
      if (this.state()) this.ɵclose('none');
      this.stopContentWatch();
      this.panel = null;
    });
    this.overlayRef = overlayRef;
    return overlayRef;
  }

  /**
   * Method onOutsidePointer
   *
   * @description
   * Closes the appropriate menu branch for an outside pointer event.
   *
   * @param {MouseEvent} event - Browser event associated with the interaction.
   */
  private onOutsidePointer(event: MouseEvent): void {
    const state: OpenState | null = this.state();
    if (!state) return;
    const target: Node | null = _getEventTarget<Node>(event);
    // A click on the trigger element belongs to the trigger, which toggles the menu itself.
    if (state.origin instanceof HTMLElement && target && state.origin.contains(target)) return;
    for (
      let ancestor: CwMenu | null = state.parent;
      ancestor;
      ancestor = ancestor.state()?.parent ?? null
    ) {
      if (target && ancestor.panelElement()?.contains(target)) {
        // A click in a parent menu closes this branch only; the clicked item does the rest.
        this.ɵclose('none');
        return;
      }
    }
    this.root().ɵclose('auto');
  }

  /**
   * Method animateOut
   *
   * @description
   * Starts the exit animation and detaches the panel when it finishes.
   */
  private animateOut(): void {
    const panel: HTMLElement | null = this.panel;
    if (!this.overlayRef?.hasAttached() || !panel) return;
    panel.setAttribute('data-state', 'closed');
    // Detached unless the menu reopened meanwhile (a new panel, or the same one open again).
    ɵafterExitAnimation(
      panel,
      () => {
        if (this.panel === panel && !this.state()) this.detach();
      },
      { fallback: CLOSE_FALLBACK },
    );
  }

  /**
   * Method detach
   *
   * @description
   * Detaches the overlay panel.
   */
  private detach(): void {
    this.stopContentWatch();
    this.panel = null;
    this.overlayRef?.detach();
  }

  /**
   * Method panelElement
   *
   * @description
   * Returns the overlay or inline panel element.
   * @returns {HTMLElement | null} Current panel element, or null when absent.
   */
  private panelElement(): HTMLElement | null {
    return this.panel ?? this.inlinePanel()?.nativeElement ?? null;
  }

  /**
   * Method containsFocus
   *
   * @description
   * Checks whether focus is inside this menu or an open submenu.
   * @returns {boolean} Whether focus is inside the open menu chain.
   */
  private containsFocus(): boolean {
    const active: Element | null = this.document.activeElement;
    if (!active) return false;
    return !!this.panelElement()?.contains(active) || !!this.child?.containsFocus();
  }

  /**
   * Method holds
   *
   * @description
   * Whether `node` is in this menu's panel or in one of its open submenus.
   *
   * @param {Node} node - Node to check against the open menu chain.
   * @returns {boolean} Whether the node is inside this menu or an open submenu.
   */
  private holds(node: Node): boolean {
    return !!this.panelElement()?.contains(node) || !!this.child?.holds(node);
  }

  /**
   * Method root
   *
   * @description
   * Finds the root menu in the current chain.
   * @returns {CwMenu} Root menu of the current chain.
   */
  private root(): CwMenu {
    const parent: CwMenu | null | undefined = this.state()?.parent;
    return parent ? parent.root() : this;
  }

  /**
   * Method adoptChild
   *
   * @description
   * Closes an existing sibling and records the open submenu.
   *
   * @param {CwMenu} menu - Submenu to register as the active child.
   */
  private adoptChild(menu: CwMenu): void {
    if (this.child && this.child !== menu) this.child.ɵclose('none');
    this.child = menu;
    this.watchAncestors();
  }

  /**
   * Method watchAncestors
   *
   * @description
   * For an inline menu with an open submenu, schedules the settle when `hidden`, `class`, `style` or
   * `open` (a closed `<details>` hides its content) changes on any ancestor of its panel up to the document element, so a trigger hidden from
   * outside the panel closes its submenu. A mutation observer on those few elements is cheaper
   * than a `ResizeObserver` or an `IntersectionObserver` on the trigger, which a
   * `visibility: hidden` trigger never wakes. It lives only while the submenu is open
   * (`stopAncestorWatch`); a stylesheet or media query change is covered by the viewport stream.
   */
  private watchAncestors(): void {
    const panel: HTMLElement | undefined = this.inline()
      ? this.inlinePanel()?.nativeElement
      : undefined;
    if (!panel) return;
    this.stopAncestorWatch();
    const observer: MutationObserver = new MutationObserver(() => {
      this.scheduleSettle(panel, false);
    });
    for (
      let ancestor: HTMLElement | null = panel.parentElement;
      ancestor;
      ancestor = ancestor.parentElement
    ) {
      observer.observe(ancestor, { attributes: true, attributeFilter: ANCESTOR_ATTRIBUTES });
    }
    this.ancestorObserver = observer;
  }

  /**
   * Method stopAncestorWatch
   *
   * @description
   * Stops watching the ancestors of an inline panel.
   */
  private stopAncestorWatch(): void {
    this.ancestorObserver?.disconnect();
    this.ancestorObserver = null;
  }

  /**
   * Method release
   *
   * @description
   * Releases this menu from its parent and the shared panel stack.
   *
   * @param {CwMenu | null} parent - Parent menu to release, or null for a root menu.
   */
  private release(parent: CwMenu | null): void {
    if (parent?.child === this) {
      parent.child = null;
      parent.stopAncestorWatch();
    }
    this.stack.release(this.stacked);
  }
  // #endregion
}
