import { NgTemplateOutlet } from '@angular/common';
import { _IdGenerator } from '@angular/cdk/a11y';
import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  model,
  signal,
  viewChild,
  type InputSignal,
  type ModelSignal,
  type Signal,
  type WritableSignal,
} from '@angular/core';
import { CwRipple, ɵFOCUS, ɵFOCUS_INSET } from '@cadenway/ui/core';
import { CwTooltip } from '@cadenway/ui/components/tooltip';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorCaretRightBold } from '@ng-icons/phosphor-icons/bold';

import { SIDEBAR_ITEM } from '../sidebar-item.token';
import { SIDEBAR_SPACE } from '../sidebar-space.token';
import type { CwSidebarItem } from '../sidebar-item/sidebar-item.component';
import type { CwSidebarSpaceBadge } from '../sidebar-space-badge/sidebar-space-badge.directive';
import { CwSidebar } from '../sidebar.component';
import { SIDEBAR_COLORS } from '../sidebar.styles';
import type { CwSidebarSpaceColor } from '../sidebar.types';

/* Mockup App.dc.html, « Navigation des espaces »: chevron, colored mark, name, total. */
/**
 * Constant TRIGGER
 *
 * @description
 * The disclosure button spans the row and uses its trailing track for the count, sized alongside
 * the projected actions. The name can truncate before that track without narrowing the button.
 *
 * @type {string}
 */
const TRIGGER: string =
  'relative isolate col-span-2 col-start-1 row-start-1 grid h-8 min-w-0 grid-cols-subgrid items-center gap-x-2 overflow-hidden rounded-md px-2 text-left text-sm transition-colors hover:bg-accent [&_ng-icon]:shrink-0 ' +
  ɵFOCUS_INSET;

/* In the rail a space is one 32 px button; when it holds the current page it takes the violet
   tint of a current item, `bg-primary/5` (Sidebar sheet, "États": « Courant dans un espace
   replié »; mockup App.dc.html: selected is violet). */
/**
 * Constant RAIL
 *
 * @description
 * Classes for an icon-only sidebar link.
 *
 * @type {string}
 */
const RAIL: string =
  'relative isolate flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md transition-colors hover:bg-accent data-[active=true]:bg-primary/5 data-[active=true]:hover:bg-primary/10 ' +
  ɵFOCUS;

/* Sidebar sheet, "Mouvement": grid rows from 0fr to 1fr with a fade, 300 ms `ease-snap`. */
/**
 * Constant CONTENT
 *
 * @description
 * Classes for the animated list of space items.
 *
 * @type {string}
 */
const CONTENT: string =
  'grid transition-[grid-template-rows,opacity] duration-300 ease-snap motion-reduce:transition-none ' +
  'data-[state=closed]:grid-rows-[0fr] data-[state=closed]:opacity-0 data-[state=open]:grid-rows-[1fr]';

/**
 * Component CwSidebarSpace
 *
 * @description
 * A folding space of the sidebar and its lists (Sidebar sheet of the Design System artifact, mockup `App.dc.html`). Put it in a `cw-sidebar-group`, its `a[cwSidebarItem]` lists inside. Its trigger shows a chevron, the space's mark (`icon`, an ng-icons name the consumer registers, or else the first letter of `name`) in `color`, the `name`, a `ng-template[cwSidebarSpaceBadge]` right after it (a private space's lock, a badge; part of the trigger's name), and the optional `count`. Controls projected with `cwSidebarSpaceAction` share a trailing column with the count and appear on hover or keyboard focus. The space name truncates within its own column and exposes the full name on hover. `[(expanded)]` opens it: click, Enter and Space toggle, → opens and ← closes; the lists slide open under a rule (300 ms). Closed, they are `inert`. In the icon rail the space is one button with a tooltip, `bg-selected` when it holds the current page; pressing it expands the sidebar and opens the space.
 */
@Component({
  selector: 'cw-sidebar-space',
  imports: [NgIcon, NgTemplateOutlet, CwTooltip, CwRipple],
  providers: [
    provideIcons({ phosphorCaretRightBold }),
    { provide: SIDEBAR_SPACE, useExisting: forwardRef(() => CwSidebarSpace) },
  ],
  host: {
    '[class]': 'sidebar.rail() ? "flex flex-col items-center" : "flex flex-col"',
    '[attr.data-state]': 'state()',
  },
  templateUrl: './sidebar-space.component.html',
})
export class CwSidebarSpace {
  // #region Properties
  /**
   * Property name
   *
   * @description
   * Name of the space (« Produit »).
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly name: InputSignal<string> = input.required<string>();

  /**
   * Property icon
   *
   * @description
   * Name of the space's icon; the first letter of the name without it.
   *
   * @type {InputSignal<string | undefined>}
   * @readonly
   */
  public readonly icon: InputSignal<string | undefined> = input<string>();

  /**
   * Property color
   *
   * @description
   * Hue of the icon or the letter.
   *
   * @type {InputSignal<CwSidebarSpaceColor>}
   * @readonly
   */
  public readonly color: InputSignal<CwSidebarSpaceColor> = input<CwSidebarSpaceColor>('neutral');

  /**
   * Property count
   *
   * @description
   * Total shown on the right of the trigger (open tasks of its lists).
   *
   * @type {InputSignal<number | null | undefined>}
   * @readonly
   */
  public readonly count: InputSignal<number | null | undefined> = input<number | null | undefined>(
    undefined,
  );

  /**
   * Property expanded
   *
   * @description
   * Whether the lists show; `[(expanded)]`.
   *
   * @type {ModelSignal<boolean>}
   * @readonly
   */
  public readonly expanded: ModelSignal<boolean> = model(false);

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
   * Property injector
   *
   * @description
   * Injector used for work scheduled after rendering.
   *
   * @type {Injector}
   * @readonly
   */
  private readonly injector: Injector = inject(Injector);

  /**
   * Property items
   *
   * @description
   * Sidebar items projected into this space.
   *
   * @type {Signal<readonly CwSidebarItem[]>}
   * @readonly
   */
  private readonly items: Signal<readonly CwSidebarItem[]> = contentChildren(SIDEBAR_ITEM, {
    descendants: true,
  });

  /**
   * Property trigger
   *
   * @description
   * Expanded-space button used when restoring focus.
   *
   * @type {Signal<ElementRef<HTMLButtonElement> | undefined>}
   * @readonly
   */
  private readonly trigger: Signal<ElementRef<HTMLButtonElement> | undefined> = viewChild<
    string,
    ElementRef<HTMLButtonElement>
  >('trigger', {
    read: ElementRef,
  });

  /**
   * Property ids
   *
   * @description
   * Identifier generator for the space controls.
   *
   * @type {_IdGenerator}
   * @readonly
   */
  private readonly ids: _IdGenerator = inject(_IdGenerator);

  /**
   * Property triggerId
   *
   * @description
   * Unique identifier of the space trigger.
   *
   * @type {string}
   * @readonly
   */
  protected readonly triggerId: string = this.ids.getId('cw-sidebar-space-');

  /**
   * Property contentId
   *
   * @description
   * Unique identifier of the space content.
   *
   * @type {string}
   * @readonly
   */
  protected readonly contentId: string = this.ids.getId('cw-sidebar-space-content-');

  /**
   * Property state
   *
   * @description
   * Open or closed state of the space content.
   *
   * @type {Signal<"open" | "closed">}
   * @readonly
   */
  protected readonly state: Signal<'open' | 'closed'> = computed(() =>
    this.expanded() ? 'open' : 'closed',
  );

  /**
   * Property hasActive
   *
   * @description
   * Whether the space contains the current page.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly hasActive: Signal<boolean> = computed(() =>
    this.items().some((item) => item.active()),
  );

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
   * Property initial
   *
   * @description
   * First letter of the space name in uppercase.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly initial: Signal<string> = computed(() =>
    this.name().trim().charAt(0).toUpperCase(),
  );

  /**
   * Property markClasses
   *
   * @description
   * Classes for the colored space icon or initial.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly markClasses: Signal<string> = computed(
    () =>
      `flex size-5 shrink-0 items-center justify-center text-xs font-semibold [--ng-icon__size:1rem] ${SIDEBAR_COLORS[this.color()]}`,
  );

  /**
   * Property contentClasses
   *
   * @description
   * Content classes for the current sidebar layout.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly contentClasses: Signal<string> = computed(() =>
    this.sidebar.rail() ? 'hidden' : CONTENT,
  );

  /**
   * Property triggerClasses
   *
   * @description
   * Classes for the expanded-space trigger.
   *
   * @type {string}
   * @readonly
   */
  protected readonly triggerClasses: string = TRIGGER;

  /**
   * Property railClasses
   *
   * @description
   * Classes for the space button in the icon rail.
   *
   * @type {string}
   * @readonly
   */
  protected readonly railClasses: string = RAIL;

  /**
   * Property badge
   *
   * @description
   * Projected `CwSidebarSpaceBadge` template shown after the space's name, when present.
   *
   * @type {WritableSignal<CwSidebarSpaceBadge | null>}
   * @readonly
   */
  protected readonly badge: WritableSignal<CwSidebarSpaceBadge | null> =
    signal<CwSidebarSpaceBadge | null>(null);
  // #endregion

  // #region Methods
  /**
   * Method ɵregisterBadge
   *
   * @description
   * Called by a projected `CwSidebarSpaceBadge` template when it is created (itself) and destroyed
   * (null); not public API.
   *
   * @param {CwSidebarSpaceBadge | null} badge - The template directive, or null once it is gone.
   */
  public ɵregisterBadge(badge: CwSidebarSpaceBadge | null): void {
    this.badge.set(badge);
  }

  /**
   * Method toggle
   *
   * @description
   * Opens closed lists and closes open ones.
   */
  public toggle(): void {
    this.expanded.update((expanded) => !expanded);
  }

  /**
   * Method onKeydown
   *
   * @description
   * Opens or closes the space for horizontal arrow keys.
   *
   * @param {KeyboardEvent} event - Keyboard event from the sidebar or space.
   */
  protected onKeydown(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    // Sidebar sheet, "Clavier": → opens, ← closes the space.
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      this.expanded.set(event.key === 'ArrowRight');
    }
  }

  /**
   * Method openFromRail
   *
   * @description
   * Expands the sidebar and space, then focuses the trigger.
   */
  protected openFromRail(): void {
    this.sidebar.expand();
    this.expanded.set(true);
    // The rail's button is gone once the sidebar is expanded: the focus moves to the trigger.
    afterNextRender(
      () => {
        this.trigger()?.nativeElement.focus();
      },
      { injector: this.injector },
    );
  }
  // #endregion
}
