import { CdkDrag, CdkDragPlaceholder, CdkDragPreview, CdkDropList } from '@angular/cdk/drag-drop';
import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  ElementRef,
  afterEveryRender,
  booleanAttribute,
  computed,
  inject,
  input,
  viewChildren,
  type InputSignalWithTransform,
  type InputSignal,
  type Signal,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorPlusBold, phosphorTrayBold } from '@ng-icons/phosphor-icons/bold';

import { CwButton } from '@cadenway/ui/components/button';

import { KanbanQuickAddPart } from '../kanban-quick-add/kanban-quick-add.component';
import { CARD_BASE, CARD_DENSITIES, CARD_TONES, INDICATORS, PREVIEW } from '../kanban.styles';
import {
  KANBAN_BOARD,
  type KanbanBoard,
  type KanbanCardView,
  type KanbanCellView,
} from '../kanban.token';
import type { CwKanbanDensity } from '../kanban.types';

/* Literal class strings (Kanban sheet, "Mouvement"): the neighbours make room in 300 ms while a
   card is dragged, and a dropped card glides to its place; nothing moves under reduced motion. */
/**
 * Constant LIST
 *
 * @description
 * Classes for a card drop list.
 *
 * @type {string}
 */
const LIST: string =
  'flex min-h-0 flex-1 flex-col overflow-y-auto ' +
  '[&.cdk-drop-list-dragging>.cdk-drag:not(.cdk-drag-preview)]:transition-transform [&.cdk-drop-list-dragging>.cdk-drag:not(.cdk-drag-preview)]:duration-300 [&.cdk-drop-list-dragging>.cdk-drag:not(.cdk-drag-preview)]:ease-snap ' +
  'motion-reduce:[&.cdk-drop-list-dragging>.cdk-drag]:transition-none';

/**
 * Constant LIST_GAPS
 *
 * @description
 * Spacing classes by card density.
 *
 * @type {{ readonly detailed: "gap-2"; readonly compact: "gap-1.5"; }}
 */
const LIST_GAPS: { readonly detailed: 'gap-2'; readonly compact: 'gap-1.5' } = {
  detailed: 'gap-2',
  compact: 'gap-1.5',
} as const;

/**
 * Constant ITEM
 *
 * @description
 * Classes for draggable card wrappers.
 *
 * @type {string}
 */
const ITEM: string =
  'group/card relative block [&.cdk-drag-animating]:transition-transform [&.cdk-drag-animating]:duration-300 [&.cdk-drag-animating]:ease-snap motion-reduce:[&.cdk-drag-animating]:transition-none';

/**
 * Constant ACTIONS_BASE
 *
 * @description
 * Classes of a card's actions slot shared by both densities.
 *
 * @type {string}
 */
const ACTIONS_BASE: string =
  'absolute right-1.5 z-10 flex items-center gap-0.5 opacity-0 transition-opacity duration-150 group-hover/card:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none';

/**
 * Constant ACTIONS
 *
 * @description
 * Classes of a card's actions slot at each density: in the top right corner of the card, centred on
 * the first row of a detailed card and on the single line of a compact one, shown while the card is
 * hovered or holds the focus, and always on a coarse pointer (touch), where hovering does not exist
 * and a long press does not reliably open the context menu. It sits in the room `ACTIONS_ROOM`
 * keeps free, so it never covers the card's content.
 *
 * @type {Record<CwKanbanDensity, string>}
 */
const ACTIONS: Record<CwKanbanDensity, string> = {
  detailed: `top-2 ${ACTIONS_BASE}`,
  compact: `inset-y-0 ${ACTIONS_BASE}`,
};

/* The room kept for one `icon-xs` button (24 px) of the actions slot, at rest too, so the content
   does not shift when the button shows on hover. A detailed card whose template starts with an
   element keeps it on that element only, its first row (identifier and priority in the mockup's
   board card), so the name below keeps the full width. A detailed card whose template starts with
   text (`data-text-start`, set by `markTextStart`) has no element to hold it: an anonymous run of
   text cannot take a padding, so the whole card keeps it on its right side. A compact card is one
   line and keeps it on the whole line. Like the mockup's list rows, where the « … » button has its
   own cell, the button never sits over the priority or any other field. */
/**
 * Constant ACTIONS_ROOM
 *
 * @description
 * Classes keeping room for the actions slot on a card (and its lifted preview) at each density.
 *
 * @type {Record<CwKanbanDensity, string>}
 */
const ACTIONS_ROOM: Record<CwKanbanDensity, string> = {
  detailed: '[&:not([data-text-start])>:first-child]:pr-6 data-text-start:pr-9',
  compact: 'pr-9',
};

/**
 * Function markTextStart
 *
 * @description
 * Marks a card frame whose content starts with text rather than an element with
 * `data-text-start`, so `ACTIONS_ROOM` keeps the room on its whole right side. Comments (Angular's
 * anchors) and blank text are skipped; an empty frame is not marked.
 *
 * @param {HTMLElement} frame - Card frame (`article`) or lifted preview holding the card template.
 */
function markTextStart(frame: HTMLElement): void {
  let textStart: boolean = false;
  for (const node of Array.from(frame.childNodes)) {
    if (node.nodeType === Node.ELEMENT_NODE) break;
    if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
      textStart = true;
      break;
    }
  }
  if (frame.hasAttribute('data-text-start') !== textStart) {
    frame.toggleAttribute('data-text-start', textStart);
  }
}

/**
 * Constant TARGET
 *
 * @description
 * Classes for a cell drop target.
 *
 * @type {string}
 */
const TARGET: string = 'rounded-lg bg-linear-to-b from-selected to-selected';

/**
 * Component KanbanCellPart
 *
 * @description
 * The drop list of a column (without swimlanes) or of a column × lane cell of `cw-kanban`, generated by the board: a `role="list"` of cards, each a `listitem` holding the focusable `article` frame and the consumer's card template, with the CDK placeholder (line or ghost) and the lifted preview (`aria-hidden`). In a column it also draws the empty state, the ghost of an empty column during a drag, and the quick add.
 */
@Component({
  selector: 'cw-kanban-cell',
  imports: [
    CdkDrag,
    CdkDragPlaceholder,
    CdkDragPreview,
    CdkDropList,
    CwButton,
    KanbanQuickAddPart,
    NgIcon,
    NgTemplateOutlet,
  ],
  providers: [provideIcons({ phosphorPlusBold, phosphorTrayBold })],
  host: {
    '[class]': 'hostClass()',
    '[attr.data-drop-target]': 'cell().target ? "" : null',
  },
  templateUrl: './kanban-cell.component.html',
})
export class KanbanCellPart {
  // #region Properties
  /**
   * Property cell
   *
   * @description
   * The cell as the board computed it.
   *
   * @type {InputSignal<KanbanCellView>}
   * @readonly
   */
  public readonly cell: InputSignal<KanbanCellView> = input.required<KanbanCellView>();

  /**
   * Property inLane
   *
   * @description
   * A cell of a swimlane: no empty state, the target veil on the cell itself.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly inLane: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property board
   *
   * @description
   * Board state and handlers exposed to this part.
   *
   * @type {KanbanBoard}
   * @readonly
   */
  protected readonly board: KanbanBoard = inject(KANBAN_BOARD);

  /**
   * Property item
   *
   * @description
   * Classes for draggable card wrappers.
   *
   * @type {string}
   * @readonly
   */
  protected readonly item: string = ITEM;

  /**
   * Property actionsClass
   *
   * @description
   * Classes of a card's actions slot at the board's density.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly actionsClass: Signal<string> = computed(() => ACTIONS[this.board.density()]);

  /**
   * Property actionsHidden
   *
   * @description
   * Classes of the actions slot of a card held for a keyboard move: hidden, so nothing but the card
   * moves.
   *
   * @type {string}
   * @readonly
   */
  protected readonly actionsHidden: string = 'hidden';

  /**
   * Property emptyGhost
   *
   * @description
   * Classes for the empty-cell drop placeholder.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly emptyGhost: Signal<string> = computed(() => {
    const ghost:
      | 'h-24 shrink-0 rounded-xl border-2 border-dashed border-line-control'
      | 'h-[34px] shrink-0 rounded-lg border-2 border-dashed border-line-control' =
      this.board.density() === 'compact' ? INDICATORS.ghostCompact : INDICATORS.ghostDetailed;
    return `pointer-events-none absolute inset-x-0 top-0 ${ghost}`;
  });

  /**
   * Property hostClass
   *
   * @description
   * Classes for the current cell or column state.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly hostClass: Signal<string> = computed(() =>
    this.inLane() && this.cell().target ? `relative ${TARGET}` : 'relative',
  );

  /**
   * Property listClass
   *
   * @description
   * Classes for the card list at the current density.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly listClass: Signal<string> = computed(
    () => `${LIST} ${LIST_GAPS[this.board.density()]}`,
  );

  /**
   * Property previewClass
   *
   * @description
   * Classes for the drag preview.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly previewClass: Signal<string> = computed(
    () => `${PREVIEW} ${CARD_DENSITIES[this.board.density()]} ${this.actionsRoom()}`,
  );

  /**
   * Property actionsRoom
   *
   * @description
   * Classes keeping room for the actions slot on a card and its preview, empty without a slot. The
   * preview keeps it too, so the fields do not move when the card is lifted.
   *
   * @type {Signal<string>}
   * @readonly
   */
  private readonly actionsRoom: Signal<string> = computed(() =>
    this.board.cardActionsTemplate() ? ACTIONS_ROOM[this.board.density()] : '',
  );

  /**
   * Property frames
   *
   * @description
   * The card frames and lifted previews of this cell, which hold the consumer's card template.
   *
   * @type {Signal<readonly ElementRef<HTMLElement>[]>}
   * @readonly
   */
  private readonly frames: Signal<readonly ElementRef<HTMLElement>[]> =
    viewChildren<ElementRef<HTMLElement>>('frame');
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * After every render, marks the detailed card frames whose template starts with text, so they keep
   * the actions room on their whole right side: the template's content can change without the cell
   * knowing (its own signals), and the check only reads the first child nodes of each frame.
   *
   * @constructor
   */
  public constructor() {
    afterEveryRender({
      write: () => {
        if (!this.board.cardActionsTemplate() || this.board.density() !== 'detailed') return;
        for (const frame of this.frames()) markTextStart(frame.nativeElement);
      },
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method cardClass
   *
   * @description
   * Builds classes for a card based on its state.
   *
   * @param {KanbanCardView} card - Card involved in the interaction.
   * @returns {string} Classes for the card.
   */
  protected cardClass(card: KanbanCardView): string {
    const tone: 'grabbed' | 'selected' | 'dimmed' | 'rest' = card.grabbed
      ? 'grabbed'
      : card.selected
        ? 'selected'
        : card.dimmed
          ? 'dimmed'
          : 'rest';
    return `${CARD_BASE} ${CARD_DENSITIES[this.board.density()]} ${CARD_TONES[tone]} ${this.actionsRoom()}`;
  }
  // #endregion
}
