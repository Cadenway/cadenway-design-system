import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  type InputSignal,
  type Signal,
} from '@angular/core';
import { FocusKeyManager, type FocusableOption } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import {
  ɵcancelKey,
  ɵfocusFollowsKey,
  ɵisReplayedEvent,
  ɵnavigateList,
  ɵReplayedKeyStart,
} from '@cadenway/ui/core';

import type { CwTab } from '../tab/tab.component';
import type { CwTabPanel } from '../tab-panel/tab-panel.component';
import { CwTabs } from '../tabs.component';
import type { CwTabsLayout, CwTabsSize } from '../tabs.types';

/* Literal class strings (Tabs sheet and preview of the Design System artifact), so Tailwind finds
   them in the compiled package. `group/tabs` and `data-measured` drive the sliding indicator, as in
   the mockup's view tabs (`App.dc.html`, `placeTabIndicator`): until the list is measured each
   active tab draws its own mark, then the single indicator takes over and slides. */
/**
 * Constant LISTS
 *
 * @description
 * List layout classes for each orientation and size.
 *
 * @type {Record<CwTabsLayout, Record<CwTabsSize, string>>}
 */
const LISTS: Record<CwTabsLayout, Record<CwTabsSize, string>> = {
  segmented: {
    default:
      'group/tabs relative isolate inline-flex h-8 w-fit items-center rounded-lg bg-secondary p-0.5 text-muted-foreground dark:border dark:bg-canvas',
    sm: 'group/tabs relative isolate inline-flex h-7 w-fit items-center rounded-lg bg-secondary p-0.5 text-muted-foreground dark:border dark:bg-canvas',
  },
  bar: {
    default: 'group/tabs relative flex items-stretch gap-4 border-b',
    sm: 'group/tabs relative flex items-stretch gap-4 border-b',
  },
  vertical: {
    default: 'group/tabs relative flex w-50 shrink-0 flex-col items-stretch gap-0.5 border-l',
    sm: 'group/tabs relative flex w-50 shrink-0 flex-col items-stretch gap-0.5 border-l',
  },
};

/* Tabs sheet, "Motion": one indicator slides to the active tab (300 ms, `ease-snap`). It moves
   with `translate`, as the mockup's does, and stops under reduced motion. Its geometry comes from
   the `--tab-*` variables the list measures. */
/**
 * Constant INDICATORS
 *
 * @description
 * Sliding indicator classes for each tab layout.
 *
 * @type {Record<CwTabsLayout, string>}
 */
const INDICATORS: Record<CwTabsLayout, string> = {
  segmented:
    'pointer-events-none absolute inset-y-0.5 left-0 -z-10 hidden w-(--tab-w) translate-x-(--tab-x) rounded-md border border-border bg-background transition-[translate,width] duration-300 ease-snap group-data-[measured]/tabs:block motion-reduce:transition-none dark:bg-secondary',
  bar: 'pointer-events-none absolute -bottom-px left-0 hidden h-0.5 w-(--tab-w) translate-x-(--tab-x) rounded-full bg-foreground transition-[translate,width] duration-300 ease-snap group-data-[measured]/tabs:block motion-reduce:transition-none',
  vertical:
    'pointer-events-none absolute top-0 -left-px hidden h-(--tab-h) w-0.5 translate-y-(--tab-y) rounded-full bg-foreground transition-[translate,height] duration-300 ease-snap group-data-[measured]/tabs:block motion-reduce:transition-none',
};

/**
 * Class CwTabsList
 * @class CwTabsList
 *
 * @description
 * The row (or column) of tabs of a `cw-tabs`: project its `button[cwTab]` or `a[cwTab]` elements
 * and name it with `ariaLabel` (“List views”).
 *
 * With buttons it is a `role="tablist"` with `aria-orientation`; with links it is a
 * `role="navigation"` landmark (Page Header sheet: “a `nav aria-label="Views"`”). One Tab stop
 * (roving tabindex through the CDK `FocusKeyManager`): the active tab, else the first enabled one.
 * Left and right (up and down when vertical) move to the previous or next tab and wrap, Home and End
 * reach the ends, disabled tabs are skipped; with `activation="automatic"` the tab reached is
 * activated (a link is followed). The active mark is one indicator that slides between tabs, placed
 * from the tabs' measured boxes and kept in place by a `ResizeObserver`. Style hooks:
 * `data-orientation`, `data-measured` once the indicator is placed.
 */
@Component({
  selector: 'cw-tabs-list',
  host: {
    '[class]': 'classes()',
    '[attr.role]': 'isNav() ? "navigation" : "tablist"',
    '[attr.aria-label]': 'ariaLabel() || null',
    '[attr.aria-orientation]': 'isNav() ? null : orientation()',
    '[attr.data-orientation]': 'orientation()',
    '(keydown)': 'onKeydown($event)',
    '(click)': 'onClick($event)',
  },
  templateUrl: './tabs-list.component.html',
})
export class CwTabsList {
  // #region Properties
  /**
   * Property ariaLabel
   * @readonly
   *
   * @description
   * Accessible name of the tab list.
   *
   * @type {InputSignal<string>}
   */
  public readonly ariaLabel: InputSignal<string> = input('');

  /**
   * Property root
   * @readonly
   *
   * @description
   * Tab set supplying shared state and tabs.
   *
   * @type {CwTabs}
   */
  private readonly root: CwTabs = inject(CwTabs);

  /**
   * Property host
   * @readonly
   *
   * @description
   * Native list element used to place the indicator.
   *
   * @type {HTMLElement}
   */
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /**
   * Property dir
   * @readonly
   *
   * @description
   * Optional writing direction used for keyboard navigation.
   *
   * @type {Directionality | null}
   */
  private readonly dir: Directionality | null = inject(Directionality, { optional: true });

  /**
   * Property destroyRef
   * @readonly
   *
   * @description
   * Lifecycle hook for disconnecting observers.
   *
   * @type {DestroyRef}
   */
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  /**
   * Property measured
   *
   * @description
   * Whether the active indicator has been positioned.
   *
   * @type {boolean}
   */
  private measured: boolean = false;

  /**
   * Property injector
   * @readonly
   *
   * @description
   * Injector for the key manager and the panel focus scheduled after a render.
   *
   * @type {Injector}
   */
  private readonly injector: Injector = inject(Injector);

  /**
   * Property keyManager
   * @readonly
   *
   * @description
   * Keyboard focus manager for the tab options.
   *
   * @type {FocusKeyManager<FocusableOption>}
   */
  private readonly keyManager: FocusKeyManager<FocusableOption> =
    new FocusKeyManager<FocusableOption>(
      computed(() => this.root.tabs().map((tab) => tab.keyOption)),
      this.injector,
    )
      .withWrap()
      .withHomeAndEnd();

  /**
   * Property keyStart
   * @readonly
   *
   * @description
   * Resolves the item a key press starts from: its event target, chained across keys replayed
   * after hydration (`ɵReplayedKeyStart`).
   *
   * @type {ɵReplayedKeyStart<CwTab>}
   */
  private readonly keyStart: ɵReplayedKeyStart<CwTab> = new ɵReplayedKeyStart<CwTab>();

  /**
   * Property isNav
   * @readonly
   *
   * @description
   * Whether links make the list a navigation landmark.
   *
   * @type {Signal<boolean>}
   */
  public readonly isNav: Signal<boolean> = computed(() =>
    this.root.tabs().some((tab) => tab.isLink),
  );

  /**
   * Property tabStop
   * @readonly
   *
   * @description
   * Active or first enabled tab receiving the tab stop.
   *
   * @type {Signal<CwTab | null>}
   */
  public readonly tabStop: Signal<CwTab | null> = computed(() => {
    const enabled: CwTab[] = this.root.tabs().filter((tab) => !tab.disabled());
    return enabled.find((tab) => tab.isActive()) ?? enabled.at(0) ?? null;
  });

  /**
   * Property activeTab
   * @readonly
   *
   * @description
   * Currently active tab, when present.
   *
   * @type {Signal<CwTab | null>}
   */
  private readonly activeTab: Signal<CwTab | null> = computed(
    () => this.root.tabs().find((tab) => tab.isActive()) ?? null,
  );

  /**
   * Property orientation
   * @readonly
   *
   * @description
   * Effective arrow-key and list orientation.
   *
   * @type {Signal<'vertical' | 'horizontal'>}
   */
  protected readonly orientation: Signal<'vertical' | 'horizontal'> = computed(() =>
    this.root.layout() === 'vertical' ? 'vertical' : 'horizontal',
  );

  /**
   * Property classes
   * @readonly
   *
   * @description
   * List classes for the current layout and size.
   *
   * @type {Signal<string>}
   */
  protected readonly classes: Signal<string> = computed(
    () => LISTS[this.root.layout()][this.root.size()],
  );

  /**
   * Property indicatorClasses
   * @readonly
   *
   * @description
   * Indicator classes for the current layout.
   *
   * @type {Signal<string>}
   */
  protected readonly indicatorClasses: Signal<string> = computed(
    () => INDICATORS[this.root.layout()],
  );
  // #endregion

  // #region Constructor
  /**
   * Constructor
   * @constructor
   *
   * @description
   * Places the indicator after rendering and observes subsequent layout changes.
   */
  public constructor() {
    afterRenderEffect(() => {
      this.place(this.activeTab(), this.root.layout());
    });

    // Boxes change without a new render: fonts loading, a count growing, a hidden panel shown.
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const resizes: ResizeObserver = new ResizeObserver(() => {
        this.place(this.activeTab(), this.root.layout());
      });
      const observeChildren: () => void = (): void => {
        resizes.observe(this.host);
        for (const child of Array.from(this.host.children)) resizes.observe(child);
      };
      observeChildren();
      const additions: MutationObserver = new MutationObserver(observeChildren);
      additions.observe(this.host, { childList: true });
      this.destroyRef.onDestroy(() => {
        resizes.disconnect();
        additions.disconnect();
      });
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method holdsFocus
   * @method holdsFocus
   *
   * @description
   * Tells the items' focus adapters to leave the focus where it is: true while a key replayed after
   * hydration navigates and the focus is on none of the items (`ɵReplayedKeyStart.navigate`).
   * @internal
   *
   * @returns {boolean} True when the key manager must not focus the item it reaches.
   */
  public holdsFocus(): boolean {
    return this.keyStart.holdsFocus;
  }

  /**
   * Method focused
   * @method focused
   *
   * @description
   * Synchronizes the focus manager when a tab receives focus.
   * @internal
   *
   * @param {CwTab} tab - Tab that received focus.
   */
  public focused(tab: CwTab): void {
    this.keyStart.moved(tab);
    this.keyManager.updateActiveItem(tab.keyOption);
  }

  /**
   * Method onClick
   * @method onClick
   *
   * @description
   * Ends the chain of replayed keys: a click selects outside the key navigation, so the next key
   * starts from the item it was pressed on. A click replayed after hydration also gives its tab
   * the focus while the focus is still on one of the group's tabs (a replayed key may have moved
   * it there), so the selection, the focus and the Tab stop agree; a focus elsewhere stays put,
   * except in a panel the click hides, which hands the focus to the panel it shows, as for keys.
   *
   * @param {MouseEvent} event - Click in the group.
   */
  protected onClick(event: MouseEvent): void {
    this.keyStart.reset();
    if (!ɵisReplayedEvent(event)) return;
    const target: EventTarget | null = event.target;
    const tab: CwTab | undefined = this.root
      .tabs()
      .find((each) => target instanceof Node && each.element.contains(target));
    if (!tab || tab.disabled()) return;
    if (ɵfocusFollowsKey(event, (element) => this.isTab(element))) {
      tab.focus({ preventScroll: true });
      return;
    }
    // The tab's own click has selected it: the panel holding the focus may be about to hide.
    const holder: CwTabPanel | undefined = this.focusedPanel();
    if (holder) this.keepPanelFocus(holder, tab);
  }

  /**
   * Method onKeydown
   * @method onKeydown
   *
   * @description
   * Moves focus and optionally activates a tab for keyboard navigation, then cancels the key's
   * default scrolling. A key replayed by Angular event replay (pressed before hydration) is handled
   * the same way, without that cancellation, and moves the focus only while it is on a tab. Once
   * the user has moved on, a replayed key does not follow a link tab, and a button tab it activates
   * hands the focus to its panel when the panel that held the focus is hidden.
   *
   * @param {KeyboardEvent} event - Keyboard event from the tab list.
   */
  protected onKeydown(event: KeyboardEvent): void {
    const follows: boolean = ɵfocusFollowsKey(event, (element) => this.isTab(element));
    // Following a link for a key replayed once the user has moved on would take them away from
    // what they are doing: the key is dropped, and the chain of replayed keys with it.
    if (!follows && this.isNav()) {
      this.keyStart.reset();
      return;
    }
    // The tab the key was pressed on, not the last focused one: a key replayed after hydration may
    // arrive once the focus has moved elsewhere.
    const start: CwTab | undefined = this.keyStart.startOf(
      event,
      this.root.tabs().find((tab) => tab.element === event.target),
    );
    if (start) this.keyManager.updateActiveItem(start.keyOption);
    const before: FocusableOption | null = this.keyManager.activeItem;
    // A key replayed once the user has moved on to another control leaves the focus there.
    const handled: boolean = this.keyStart.navigate(
      event,
      (element) => this.isTab(element),
      () => ɵnavigateList(this.keyManager, event, this.orientation(), this.dir?.value === 'rtl'),
    );
    if (!handled) return;
    const after: FocusableOption | null = this.keyManager.activeItem;
    const reached: CwTab | undefined = this.root.tabs().find((tab) => tab.keyOption === after);
    if (this.root.activation() === 'automatic' && reached && after !== before) {
      // The panel holding the focus, which the activation hides, when the user has moved on to it.
      const holder: CwTabPanel | undefined = follows ? undefined : this.focusedPanel();
      reached.activate();
      if (holder) this.keepPanelFocus(holder, reached);
    }
    // After the activation: a link tab activates by a click, which ends the chain (`onClick`).
    this.keyStart.reached(event, reached);
    // After the activation: a key replayed after hydration must still activate (`ɵcancelKey`).
    ɵcancelKey(event);
  }

  /**
   * Method isTab
   * @method isTab
   *
   * @description
   * Tells whether an element is one of these tabs.
   *
   * @param {Element} element - Element to check.
   *
   * @returns {boolean} True for a tab of this list.
   */
  private isTab(element: Element): boolean {
    return this.root.tabs().some((tab) => tab.element === element);
  }

  /**
   * Method focusedPanel
   * @method focusedPanel
   *
   * @description
   * Finds the panel of these tabs that holds the focus.
   *
   * @returns {CwTabPanel | undefined} Panel containing the focused element, if any.
   */
  private focusedPanel(): CwTabPanel | undefined {
    const active: Element | null = this.host.ownerDocument.activeElement;
    if (!active) return undefined;
    return this.root.panels().find((panel) => panel.element.contains(active));
  }

  /**
   * Method keepPanelFocus
   * @method keepPanelFocus
   *
   * @description
   * Moves the focus to the panel a replayed key shows when it hides the panel holding the focus,
   * so the focus is not lost to the page. Runs once the panels have rendered, and only while the
   * reached tab is still selected and the focus is still in the hidden panel or on the page.
   *
   * @param {CwTabPanel} holder - Panel that held the focus when the key was replayed.
   * @param {CwTab} reached - Tab the key activated.
   */
  private keepPanelFocus(holder: CwTabPanel, reached: CwTab): void {
    const shown: CwTabPanel | undefined = this.root
      .panels()
      .find((panel) => panel.value() === reached.value());
    if (!shown || shown === holder) return;
    afterNextRender(
      () => {
        if (this.root.selected() !== shown.value()) return;
        const page: Document = this.host.ownerDocument;
        const active: Element | null = page.activeElement;
        if (active && active !== page.body && !holder.element.contains(active)) return;
        shown.element.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }

  /**
   * Method place
   * @method place
   *
   * @description
   * Positions the indicator over a measurable active tab; vertical layout retains four-pixel insets.
   *
   * @param {CwTab | null} tab - Active tab, or null when none is active.
   * @param {CwTabsLayout} layout - Layout used to position the indicator.
   */
  private place(tab: CwTab | null, layout: CwTabsLayout): void {
    if (!tab) return;
    const element: HTMLElement = tab.element;
    if (element.offsetWidth === 0 && element.offsetHeight === 0) return;
    const style: CSSStyleDeclaration = this.host.style;
    if (layout === 'vertical') {
      style.setProperty('--tab-y', `${String(element.offsetTop + 4)}px`);
      style.setProperty('--tab-h', `${String(Math.max(0, element.offsetHeight - 8))}px`);
    } else {
      style.setProperty('--tab-x', `${String(element.offsetLeft)}px`);
      style.setProperty('--tab-w', `${String(element.offsetWidth)}px`);
    }
    if (!this.measured) {
      this.measured = true;
      this.host.setAttribute('data-measured', '');
    }
  }
  // #endregion
}
