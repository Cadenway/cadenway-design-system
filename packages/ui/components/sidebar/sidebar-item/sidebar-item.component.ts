import {
  Component,
  ElementRef,
  afterEveryRender,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  signal,
  viewChild,
  type InputSignalWithTransform,
  type InputSignal,
  type WritableSignal,
  type Signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ɵFOCUS, ɵFOCUS_INSET } from '@cadenway/ui/core';
import { CwTooltip } from '@cadenway/ui/components/tooltip';
import { NgIcon, NgIconLoaderToken, NgIconsToken } from '@ng-icons/core';

import { SIDEBAR_ITEM } from '../sidebar-item.token';
import { SIDEBAR_SPACE } from '../sidebar-space.token';
import type { CwSidebarSpace } from '../sidebar-space/sidebar-space.component';
import type { CwSidebarItemBadge } from '../sidebar-item-badge/sidebar-item-badge.directive';
import { CwSidebar } from '../sidebar.component';
import { SIDEBAR_ICON_COLORS } from '../sidebar.styles';
import type { CwSidebarSpaceColor } from '../sidebar.types';

/* Literal class strings (Sidebar sheet and preview of the Design System artifact): a row of the
   sidebar with the inset focus ring. Selected is violet: the current row is a 5 % primary tint with
   primary, medium-weight text and the filled icon (mockup App.dc.html, the current list of a space:
   `bg-primary/5 font-medium text-primary`); its count stays muted and regular. */
/**
 * Constant ROW
 *
 * @description
 * Base classes for a sidebar link row.
 *
 * @type {string}
 */
const ROW: string =
  'relative isolate flex w-full min-w-0 items-center gap-2 overflow-hidden rounded-md px-2 text-left text-sm transition-colors hover:bg-accent ' +
  'data-[active=true]:bg-primary/5 data-[active=true]:font-medium data-[active=true]:text-primary ' +
  '[&_ng-icon]:shrink-0 [&_ng-icon]:[--ng-icon__size:1rem] ' +
  ɵFOCUS_INSET;

// Main items are 32 px; the lists of a space, 28 px.
/**
 * Constant ROW_HEIGHTS
 *
 * @description
 * Row heights for primary and nested links.
 *
 * @type {{ readonly item: "h-8"; readonly subitem: "h-7"; }}
 */
const ROW_HEIGHTS: { readonly item: 'h-8'; readonly subitem: 'h-7' } = {
  item: 'h-8',
  subitem: 'h-7',
} as const;

/* The rail's 32 px icon buttons stand alone, so they take the offset focus ring; the current one
   takes the same primary tint as a current row. */
/**
 * Constant RAIL
 *
 * @description
 * Classes for an icon-only sidebar link.
 *
 * @type {string}
 */
const RAIL: string =
  'relative isolate flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md transition-colors hover:bg-accent ' +
  'data-[active=true]:bg-primary/5 data-[active=true]:text-primary [&_ng-icon]:shrink-0 [&_ng-icon]:[--ng-icon__size:1rem] ' +
  ɵFOCUS;

/**
 * Function filled
 *
 * @description
 * Phosphor names its two weights `…Bold` and `…Fill`: the current item shows the filled one.
 *
 * @param {string} icon - Bold icon name to convert when applicable.
 * @returns {string} Fill icon name, or the original name when it has no Bold suffix.
 */
function filled(icon: string): string {
  return icon.endsWith('Bold') ? `${icon.slice(0, -'Bold'.length)}Fill` : icon;
}

/**
 * Function registered
 *
 * @description
 * Whether an icon name can be drawn for an element: it is among the icons provided to it
 * (`provideIcons`), or an icon loader is provided (`provideNgIconLoader`), which may fetch any
 * name, or no icons are provided at all.
 *
 * @param {readonly Record<string, string>[] | null} icons - Icon sets visible from the element.
 * @param {boolean} loader - Whether an icon loader is provided.
 * @param {string} name - Icon name to look for.
 * @returns {boolean} Whether the name can be drawn.
 */
function registered(
  icons: readonly Record<string, string>[] | null,
  loader: boolean,
  name: string,
): boolean {
  if (loader || !icons || icons.length === 0) return true;
  return icons.some((set) => Object.hasOwn(set, name));
}

/**
 * Component CwSidebarItem
 *
 * @description
 * A link of the sidebar: icon, label, count (Sidebar sheet of the Design System artifact). Put it on an `<a>` inside a `cw-sidebar-group` or a `cw-sidebar-space` (where it is a 28 px sub-item); the label is its content. `icon` is an ng-icons name of the Bold weight; the current item shows the Fill weight in `text-primary` when it is registered (`provideIcons`) or an icon loader is provided (`provideNgIconLoader`), else the Bold one; `activeIcon` names another current icon, or `null` keeps `icon`. `color` gives the icon a hue of the palette (a list's color). A `ng-template[cwSidebarItemBadge]` shows right after the label, outside the rail (a lock, a badge; part of the link's name). `count` is shown muted on the right (open tasks, unread) and read after the label as `countLabel` (« 3 non lus »), or as the number, inside the label element so a screen reader reads « Boîte de réception, 3 non lus » in one piece. `active` marks the current page: `data-active="true"`, `aria-current="page"`, a `bg-primary/5` tint with `text-primary` and `font-medium`, and the Fill icon (mockup App.dc.html: selected is violet); bind it to the router (`routerLinkActive`), which `@cadenway/ui` does not depend on. In the icon rail the item is a 32 px icon button named by its label and count, with a tooltip on the right (`tooltip`, by default the label and the count) on hover and keyboard focus; the count becomes a dot. Following the link closes the phone drawer.
 */
@Component({
  selector: 'a[cwSidebarItem]',
  imports: [NgIcon, NgTemplateOutlet, CwTooltip],
  providers: [{ provide: SIDEBAR_ITEM, useExisting: forwardRef(() => CwSidebarItem) }],
  host: {
    '[class]': 'classes()',
    '[attr.data-active]': 'active() ? "true" : null',
    '[attr.aria-current]': 'active() ? "page" : null',
    '[attr.aria-label]': 'railName()',
    '(click)': 'sidebar.itemActivated()',
    '(focus)': 'forwardFocus("focus")',
    '(blur)': 'forwardFocus("blur")',
  },
  templateUrl: './sidebar-item.component.html',
})
export class CwSidebarItem {
  // #region Properties
  /**
   * Property icon
   *
   * @description
   * Name of the Bold icon (`phosphorTrayBold`); the Fill weight shows when current.
   *
   * @type {InputSignal<string | undefined>}
   * @readonly
   */
  public readonly icon: InputSignal<string | undefined> = input<string>();

  /**
   * Property activeIcon
   *
   * @description
   * Icon of the current item: by default (unset) the Fill weight of `icon` when it is registered,
   * else `icon` itself; a name to use another icon; `null` to keep `icon` (mockup `App.dc.html`:
   * a favorite saved view keeps its Bold funnel, which has no Fill twin).
   *
   * @type {InputSignal<string | null | undefined>}
   * @readonly
   */
  public readonly activeIcon: InputSignal<string | null | undefined> = input<
    string | null | undefined
  >(undefined);

  /**
   * Property icons
   *
   * @description
   * Icon sets provided to the item, to fall back to `icon` when its Fill twin is not registered.
   *
   * @type {readonly Record<string, string>[] | null}
   * @readonly
   */
  private readonly icons: readonly Record<string, string>[] | null = inject(NgIconsToken, {
    optional: true,
  });

  /**
   * Property loader
   *
   * @description
   * Whether an icon loader is provided: it may serve a Fill twin that no icon set registers, so
   * the item then keeps the Fill name.
   *
   * @type {boolean}
   * @readonly
   */
  private readonly loader: boolean = inject(NgIconLoaderToken, { optional: true }) !== null;

  /**
   * Property count
   *
   * @description
   * Number shown on the right; nothing when absent.
   *
   * @type {InputSignal<number | null | undefined>}
   * @readonly
   */
  public readonly count: InputSignal<number | null | undefined> = input<number | null | undefined>(
    undefined,
  );

  /**
   * Property countLabel
   *
   * @description
   * Spoken form of the count, read after the label (« 3 non lus »); the number by default.
   *
   * @type {InputSignal<string | undefined>}
   * @readonly
   */
  public readonly countLabel: InputSignal<string | undefined> = input<string>();

  /**
   * Property tooltip
   *
   * @description
   * Text of the rail's tooltip; the label and the count by default (« Boîte de réception · 3 »).
   *
   * @type {InputSignal<string | undefined>}
   * @readonly
   */
  public readonly tooltip: InputSignal<string | undefined> = input<string>();

  /**
   * Property active
   *
   * @description
   * Whether the link leads to the current page.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly active: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property color
   *
   * @description
   * Hue of the icon (a list's color, mockup `App.dc.html` `listIcon`): it replaces the muted and
   * the current violet tones, current or not; unset or `neutral` keeps them.
   *
   * @type {InputSignal<CwSidebarSpaceColor | undefined>}
   * @readonly
   */
  public readonly color: InputSignal<CwSidebarSpaceColor | undefined> = input<
    CwSidebarSpaceColor | undefined
  >(undefined);

  /**
   * Property sidebar
   *
   * @description
   * Containing sidebar providing the current layout.
   *
   * @type {CwSidebar}
   * @readonly
   */
  protected readonly sidebar: CwSidebar = inject(CwSidebar);

  /**
   * Property space
   *
   * @description
   * Containing space, or null for a primary link.
   *
   * @type {CwSidebarSpace | null}
   * @readonly
   */
  private readonly space: CwSidebarSpace | null = inject(SIDEBAR_SPACE, { optional: true });

  /**
   * Property tip
   *
   * @description
   * Tooltip layer used to forward focus in the icon rail.
   *
   * @type {Signal<ElementRef<HTMLElement>>}
   * @readonly
   */
  private readonly tip: Signal<ElementRef<HTMLElement>> = viewChild.required<
    string,
    ElementRef<HTMLElement>
  >('tip', {
    read: ElementRef,
  });

  /**
   * Property labelElement
   *
   * @description
   * Projected label element read after rendering.
   *
   * @type {Signal<ElementRef<HTMLElement>>}
   * @readonly
   */
  private readonly labelElement: Signal<ElementRef<HTMLElement>> = viewChild.required<
    string,
    ElementRef<HTMLElement>
  >('label', {
    read: ElementRef,
  });

  /**
   * Property label
   *
   * @description
   * Projected link label used for the icon rail and tooltip.
   *
   * @type {WritableSignal<string>}
   * @readonly
   */
  private readonly label: WritableSignal<string> = signal('');

  /**
   * Property rail
   *
   * @description
   * Whether the sidebar currently displays its icon rail.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly rail: Signal<boolean> = computed(() => this.sidebar.rail());

  /**
   * Property hasCount
   *
   * @description
   * Whether a count was supplied.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly hasCount: Signal<boolean> = computed(() => {
    const count: number | null | undefined = this.count();
    return count !== null && count !== undefined;
  });

  /**
   * Property spokenCount
   *
   * @description
   * Accessible count label, falling back to the number.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly spokenCount: Signal<string> = computed(
    () => this.countLabel() ?? String(this.count()),
  );

  /**
   * Property iconName
   *
   * @description
   * Icon name for the active or inactive link.
   *
   * @type {Signal<string | null>}
   * @readonly
   */
  protected readonly iconName: Signal<string | null> = computed(() => {
    const icon: string | undefined = this.icon();
    if (!icon) return null;
    if (!this.active()) return icon;
    const active: string | null | undefined = this.activeIcon();
    if (active === null) return icon;
    if (active !== undefined) return active;
    const fill: string = filled(icon);
    return registered(this.icons, this.loader, fill) ? fill : icon;
  });

  /**
   * Property iconClasses
   *
   * @description
   * Icon color classes: the item's `color`, else the tone of the current link state.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly iconClasses: Signal<string> = computed(() => {
    const color: CwSidebarSpaceColor | undefined = this.color();
    if (color && color !== 'neutral') return SIDEBAR_ICON_COLORS[color];
    return this.active()
      ? '[--ng-icon__color:var(--primary)]'
      : '[--ng-icon__color:var(--muted-foreground)]';
  });

  /**
   * Property tooltipText
   *
   * @description
   * Tooltip text from the supplied override or link label and count.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly tooltipText: Signal<string> = computed(() => {
    const tooltip: string | undefined = this.tooltip();
    if (tooltip !== undefined) return tooltip;
    return this.hasCount() ? `${this.label()} · ${String(this.count())}` : this.label();
  });

  /**
   * Property railName
   *
   * @description
   * Accessible rail name excluding the tooltip bubble inserted inside the link.
   *
   * @type {Signal<string | null>}
   * @readonly
   */
  protected readonly railName: Signal<string | null> = computed(() => {
    if (!this.rail()) return null;
    return this.hasCount() ? `${this.label()}, ${this.spokenCount()}` : this.label();
  });

  /**
   * Property classes
   *
   * @description
   * Link classes for the current sidebar layout.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly classes: Signal<string> = computed(() => {
    if (this.rail()) return RAIL;
    return `${ROW} ${this.space ? ROW_HEIGHTS.subitem : ROW_HEIGHTS.item}`;
  });

  /**
   * Property badge
   *
   * @description
   * Projected `CwSidebarItemBadge` template shown after the item's label, when present.
   *
   * @type {WritableSignal<CwSidebarItemBadge | null>}
   * @readonly
   */
  protected readonly badge: WritableSignal<CwSidebarItemBadge | null> =
    signal<CwSidebarItemBadge | null>(null);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Reads the projected link label after rendering.
   *
   * @constructor
   */
  public constructor() {
    afterEveryRender({
      read: () => {
        this.label.set(this.labelElement().nativeElement.textContent.trim());
      },
    });
  }
  // #endregion

  /*
   * The tooltip cannot sit on the link itself (a directive on a component's host cannot be bound
   * by that component), so it sits on a layer that covers the link and catches the pointer. Its
   * keyboard focus opening is the CDK FocusMonitor's: the link's focus and blur are replayed on the
   * layer, which the monitor attributes to the keyboard when a key moved the focus.
   */
  // #region Methods
  /**
   * Method ɵregisterBadge
   *
   * @description
   * Called by a projected `CwSidebarItemBadge` template when it is created (itself) and destroyed
   * (null); not public API.
   *
   * @param {CwSidebarItemBadge | null} badge - The template directive, or null once it is gone.
   */
  public ɵregisterBadge(badge: CwSidebarItemBadge | null): void {
    this.badge.set(badge);
  }

  /**
   * Method forwardFocus
   *
   * @description
   * Forwards focus or blur to the tooltip layer in the icon rail.
   *
   * @param {'focus' | 'blur'} type - Focus event type to forward.
   */
  protected forwardFocus(type: 'focus' | 'blur'): void {
    if (this.rail()) this.tip().nativeElement.dispatchEvent(new FocusEvent(type));
  }
  // #endregion
}
