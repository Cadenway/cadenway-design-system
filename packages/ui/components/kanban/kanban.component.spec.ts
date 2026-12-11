import { LiveAnnouncer } from '@angular/cdk/a11y';
import { CdkDropList, type CdkDrag, type CdkDragDrop } from '@angular/cdk/drag-drop';
import { Component, signal, type DebugElement, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { CwMenu, CwMenuItem, CwMenuTriggerFor } from '@cadenway/ui/components/menu';

import { CwKanban } from './kanban.component';
import { CwKanbanCardActionsDef } from './kanban-card-actions-def/kanban-card-actions-def.directive';
import { CwKanbanCardDef } from './kanban-card-def/kanban-card-def.directive';
import { CwKanbanColumnMenuDef } from './kanban-column-menu-def/kanban-column-menu-def.directive';
import { CwKanbanEmptyDef } from './kanban-empty-def/kanban-empty-def.directive';
import { provideCwKanbanLabels } from './kanban.providers';
import type { KanbanCellData } from './kanban.token';
import type {
  CwKanbanAddRequest,
  CwKanbanColumn,
  CwKanbanCreate,
  CwKanbanLane,
  CwKanbanMove,
  CwKanbanWipExceeded,
} from './kanban.types';

/**
 * Interface Card
 *
 * @description
 * Card data used by the board fixture.
 */
interface Card {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable card identifier.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property name
   *
   * @description
   * Displayed card name.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property status
   *
   * @description
   * Column identifier of the card.
   *
   * @type {string}
   * @readonly
   */
  readonly status: string;

  /**
   * Property priority
   *
   * @description
   * Swimlane identifier of the card.
   *
   * @type {string}
   * @readonly
   */
  readonly priority: string;
  // #endregion
}

/**
 * Constant COLUMNS
 *
 * @description
 * Columns supplied to the board fixture.
 *
 * @type {CwKanbanColumn[]}
 */
const COLUMNS: CwKanbanColumn[] = [
  { id: 'todo', label: 'To do', status: 'todo' },
  { id: 'progress', label: 'In progress', status: 'progress' },
  { id: 'blocked', label: 'Blocked', status: 'blocked' },
];

/**
 * Constant LANES
 *
 * @description
 * Swimlanes supplied to the board fixture.
 *
 * @type {CwKanbanLane[]}
 */
const LANES: CwKanbanLane[] = [
  { id: 'haute', label: 'High' },
  { id: 'basse', label: 'Low' },
];

/**
 * Constant CARDS
 *
 * @description
 * Cards supplied to the board fixture.
 *
 * @type {Card[]}
 */
const CARDS: Card[] = [
  { id: 'CAD-488', name: 'Import spaces', status: 'todo', priority: 'haute' },
  { id: 'CAD-485', name: 'Email notifications', status: 'todo', priority: 'basse' },
  { id: 'CAD-482', name: 'Fix the CSV export', status: 'progress', priority: 'haute' },
  { id: 'CAD-479', name: 'Mock up the Calendar view', status: 'progress', priority: 'basse' },
];

/**
 * Component Host
 *
 * @description
 * Hosts the kanban board and records emitted interactions.
 */
@Component({
  imports: [CwKanban, CwKanbanCardDef, CwKanbanEmptyDef],
  template: `
    <cw-kanban
      ariaLabel="Sprint 14 board"
      [columns]="columns"
      [items]="items()"
      [trackBy]="id"
      [groupBy]="status"
      [itemLabel]="label"
      [lanes]="lanes()"
      [swimlaneBy]="swimlaneBy()"
      [wipLimits]="limits"
      [readonly]="readonly()"
      [(collapsedColumns)]="collapsed"
      [(collapsedLanes)]="collapsedLanes"
      [(selection)]="selection"
      (moved)="moves.push($event)"
      (created)="creations.push($event)"
      (wipExceeded)="exceeded.push($event)"
      (open)="opened.push($event)"
    >
      <ng-template cwKanbanCard [cwKanbanCardOf]="items()" let-card>
        <span>{{ card.id }}</span>
        <p>{{ card.name }}</p>
      </ng-template>
      <ng-template cwKanbanEmpty let-column>Nothing in {{ column.label }}</ng-template>
    </cw-kanban>
  `,
})
class Host {
  // #region Properties
  /**
   * Property columns
   *
   * @description
   * Columns supplied to the board.
   *
   * @type {CwKanbanColumn[]}
   * @readonly
   */
  public readonly columns: CwKanbanColumn[] = COLUMNS;

  /**
   * Property items
   *
   * @description
   * Cards displayed by the board.
   *
   * @type {WritableSignal<readonly Card[]>}
   * @readonly
   */
  public readonly items: WritableSignal<readonly Card[]> = signal<readonly Card[]>(CARDS);

  /**
   * Property lanes
   *
   * @description
   * Swimlanes displayed by the board.
   *
   * @type {WritableSignal<readonly CwKanbanLane[]>}
   * @readonly
   */
  public readonly lanes: WritableSignal<readonly CwKanbanLane[]> = signal<readonly CwKanbanLane[]>(
    [],
  );

  /**
   * Property swimlaneBy
   *
   * @description
   * Optional accessor for a card swimlane.
   *
   * @type {WritableSignal<((card: Card) => string) | null>}
   * @readonly
   */
  public readonly swimlaneBy: WritableSignal<((card: Card) => string) | null> = signal<
    ((card: Card) => string) | null
  >(null);

  /**
   * Property readonly
   *
   * @description
   * Whether board changes are disabled.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly readonly: WritableSignal<boolean> = signal(false);

  /**
   * Property limits
   *
   * @description
   * Work-in-progress limits by column.
   *
   * @type {{ progress: number; }}
   * @readonly
   */
  public readonly limits: { progress: number } = { progress: 2 };

  /**
   * Property collapsed
   *
   * @description
   * Identifiers of folded columns.
   *
   * @type {WritableSignal<readonly string[]>}
   * @readonly
   */
  public readonly collapsed: WritableSignal<readonly string[]> = signal<readonly string[]>([]);

  /**
   * Property collapsedLanes
   *
   * @description
   * Identifiers of folded swimlanes.
   *
   * @type {WritableSignal<readonly string[]>}
   * @readonly
   */
  public readonly collapsedLanes: WritableSignal<readonly string[]> = signal<readonly string[]>([]);

  /**
   * Property selection
   *
   * @description
   * Selected card identifiers.
   *
   * @type {WritableSignal<readonly string[]>}
   * @readonly
   */
  public readonly selection: WritableSignal<readonly string[]> = signal<readonly string[]>([]);

  /**
   * Property moves
   *
   * @description
   * Moves emitted by the board.
   *
   * @type {CwKanbanMove<Card>[]}
   * @readonly
   */
  public readonly moves: CwKanbanMove<Card>[] = [];

  /**
   * Property creations
   *
   * @description
   * Card creation requests emitted by the board.
   *
   * @type {CwKanbanCreate[]}
   * @readonly
   */
  public readonly creations: CwKanbanCreate[] = [];

  /**
   * Property exceeded
   *
   * @description
   * Work-in-progress alerts emitted by the board.
   *
   * @type {CwKanbanWipExceeded[]}
   * @readonly
   */
  public readonly exceeded: CwKanbanWipExceeded[] = [];

  /**
   * Property opened
   *
   * @description
   * Cards opened on the board.
   *
   * @type {Card[]}
   * @readonly
   */
  public readonly opened: Card[] = [];

  /**
   * Property id
   *
   * @description
   * Stable card identifier.
   *
   * @type {(card: Card) => string}
   * @readonly
   */
  public readonly id: (card: Card) => string = (card: Card): string => card.id;

  /**
   * Property status
   *
   * @description
   * Column identifier of the card.
   *
   * @type {(card: Card) => string}
   * @readonly
   */
  public readonly status: (card: Card) => string = (card: Card): string => card.status;

  /**
   * Property label
   *
   * @description
   * Formats the accessible name of a card.
   *
   * @type {(card: Card) => string}
   * @readonly
   */
  public readonly label: (card: Card) => string = (card: Card): string =>
    `${card.id} — ${card.name}`;
  // #endregion
}

/**
 * Function group
 *
 * @description
 * Finds a board group by accessible name.
 *
 * @param {HTMLElement} host - Fixture element to search.
 * @param {string} name - Accessible name to find.
 * @returns {HTMLElement} Matching board group.
 */
function group(host: HTMLElement, name: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    host.querySelectorAll<HTMLElement>('[role="group"]'),
  ).find((element) => element.getAttribute('aria-label') === name);
  if (!found) throw new Error(`No group named ${name}`);
  return found;
}

/**
 * Function card
 *
 * @description
 * Finds a card by its identifier.
 *
 * @param {HTMLElement} host - Fixture element to search.
 * @param {string} id - Identifier of the card.
 * @returns {HTMLElement} Matching card element.
 */
function card(host: HTMLElement, id: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    host.querySelectorAll<HTMLElement>('article'),
  ).find((element) => element.getAttribute('aria-label')?.startsWith(id));
  if (!found) throw new Error(`No card ${id}`);
  return found;
}

/**
 * Function button
 *
 * @description
 * Finds a button by accessible name.
 *
 * @param {HTMLElement} host - Fixture element to search.
 * @param {string} name - Accessible name to find.
 * @returns {HTMLButtonElement} Matching button.
 */
function button(host: HTMLElement, name: string): HTMLButtonElement {
  const found: HTMLButtonElement | undefined = Array.from(
    host.querySelectorAll<HTMLButtonElement>('button'),
  ).find((element) => (element.getAttribute('aria-label') ?? element.textContent.trim()) === name);
  if (!found) throw new Error(`No button named ${name}`);
  return found;
}

/**
 * Function laneHeader
 *
 * @description
 * Finds a swimlane header by label.
 *
 * @param {HTMLElement} host - Fixture element to search.
 * @param {string} label - Displayed lane label.
 * @returns {HTMLButtonElement} Matching lane header button.
 */
function laneHeader(host: HTMLElement, label: string): HTMLButtonElement {
  const found: HTMLButtonElement | undefined = Array.from(
    host.querySelectorAll<HTMLButtonElement>('button[aria-expanded]'),
  ).find((element) => element.textContent.trim().startsWith(label));
  if (!found) throw new Error(`No lane header ${label}`);
  return found;
}

/**
 * Function cardNames
 *
 * @description
 * Reads card identifiers from a list.
 *
 * @param {HTMLElement} list - List containing the cards.
 * @returns {string[]} Card identifiers in display order.
 */
function cardNames(list: HTMLElement): string[] {
  return Array.from(list.querySelectorAll('article')).map(
    (element) => element.getAttribute('aria-label')?.split(' — ')[0] ?? '',
  );
}

/**
 * Function press
 *
 * @description
 * Dispatches a keyboard event to a target.
 *
 * @param {HTMLElement} target - Element receiving the event.
 * @param {string} key - Keyboard key to dispatch.
 * @param {KeyboardEventInit} init - Additional keyboard event options.
 */
function press(target: HTMLElement, key: string, init: KeyboardEventInit = {}): void {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }),
  );
}

describe('CwKanban', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;
  let component: Host;
  let announce: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    announce = vi.fn(() => Promise.resolve());
    TestBed.configureTestingModule({
      providers: [{ provide: LiveAnnouncer, useValue: { announce } }],
    });
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  it('draws a named region with one named group and list per column', () => {
    expect(host.querySelector('[role="region"]')?.getAttribute('aria-label')).toBe(
      'Sprint 14 board',
    );
    const todo: HTMLElement = group(host, 'Column To do');
    const list: Element | null = todo.querySelector('[role="list"]');
    expect(list?.getAttribute('aria-label')).toBe('To do');
    expect(list?.querySelectorAll('[role="listitem"]').length).toBe(2);
    expect(cardNames(todo)).toEqual(['CAD-488', 'CAD-485']);
    expect(todo.textContent).toContain('2 tasks');
    expect(card(host, 'CAD-488').textContent).toContain('Import spaces');
  });

  it('gives one tab stop to the cards', () => {
    const stops: HTMLElement[] = Array.from(host.querySelectorAll('article')).filter(
      (element) => element.getAttribute('tabindex') === '0',
    );
    expect(stops.length).toBe(1);
    expect(card(host, 'CAD-488').getAttribute('aria-describedby')).toBeTruthy();
  });

  it('shows the limit as a counter and warns when it is exceeded', async () => {
    const progress: HTMLElement = group(host, 'Column In progress');
    expect(progress.textContent).toContain('2/2');
    expect(progress.textContent).toContain('2 tasks, limit 2');
    expect(progress.querySelector('[role="status"]')).toBeNull();

    component.items.set([
      ...CARDS,
      { id: 'CAD-471', name: 'Migrer', status: 'progress', priority: 'haute' },
    ]);
    await fixture.whenStable();
    expect(progress.textContent).toContain('3/2');
    expect(progress.querySelector('[role="status"]')?.textContent.trim()).toBe(
      'Limit of 2 exceeded',
    );
    expect(progress.hasAttribute('data-over-limit')).toBe(true);
  });

  it('moves the focus with the arrows', async () => {
    const first: HTMLElement = card(host, 'CAD-488');
    first.focus();
    press(first, 'ArrowDown');
    await fixture.whenStable();
    expect(document.activeElement).toBe(card(host, 'CAD-485'));

    press(card(host, 'CAD-485'), 'ArrowRight');
    await fixture.whenStable();
    expect(document.activeElement).toBe(card(host, 'CAD-479'));
    expect(card(host, 'CAD-479').getAttribute('tabindex')).toBe('0');
  });

  it('opens a card on Enter and on click, and toggles the selection with Ctrl', async () => {
    const target: HTMLElement = card(host, 'CAD-482');
    press(target, 'Enter');
    target.click();
    expect(component.opened.map((item) => item.id)).toEqual(['CAD-482', 'CAD-482']);

    press(target, ' ', { ctrlKey: true });
    await fixture.whenStable();
    expect(component.selection()).toEqual(['CAD-482']);
    expect(card(host, 'CAD-482').getAttribute('aria-label')).toBe(
      'CAD-482 — Fix the CSV export, selected',
    );

    card(host, 'CAD-482').dispatchEvent(new MouseEvent('click', { ctrlKey: true, bubbles: true }));
    await fixture.whenStable();
    expect(component.selection()).toEqual([]);
  });

  it('moves a grabbed card with the keyboard and announces each step', async () => {
    const grabbed: HTMLElement = card(host, 'CAD-485');
    grabbed.focus();
    press(grabbed, ' ');
    await fixture.whenStable();
    expect(announce).toHaveBeenLastCalledWith(
      'CAD-485 — Email notifications picked up. Column To do, position 2 of 2. Arrow keys to move, Space to drop, Esc to cancel.',
      'assertive',
    );

    press(card(host, 'CAD-485'), 'ArrowRight');
    await fixture.whenStable();
    expect(cardNames(group(host, 'Column In progress'))).toEqual(['CAD-482', 'CAD-485', 'CAD-479']);
    expect(document.activeElement).toBe(card(host, 'CAD-485'));
    expect(announce).toHaveBeenLastCalledWith(
      'Column In progress, position 2 of 3. Limit of 2 exceeded.',
      'assertive',
    );

    press(card(host, 'CAD-485'), 'Home');
    await fixture.whenStable();
    press(card(host, 'CAD-485'), ' ');
    await fixture.whenStable();

    expect(component.moves).toEqual([
      {
        item: CARDS[1],
        from: { column: 'todo', lane: null, index: 1 },
        to: { column: 'progress', lane: null, index: 0 },
      },
    ]);
    expect(component.exceeded).toEqual([{ column: 'progress', count: 3, limit: 2 }]);
    expect(announce).toHaveBeenLastCalledWith(
      'CAD-485 — Email notifications dropped in In progress, position 1 of 3.',
      'assertive',
    );
  });

  it('puts a grabbed card back on Escape', async () => {
    press(card(host, 'CAD-488'), ' ');
    press(card(host, 'CAD-488'), 'ArrowRight');
    await fixture.whenStable();
    press(card(host, 'CAD-488'), 'Escape');
    await fixture.whenStable();
    expect(cardNames(group(host, 'Column To do'))).toEqual(['CAD-488', 'CAD-485']);
    expect(component.moves).toEqual([]);
    expect(announce).toHaveBeenLastCalledWith('Move canceled.', 'assertive');
  });

  it('moves a card dropped with the pointer and resets on new items', async () => {
    const lists: DebugElement[] = fixture.debugElement.queryAll(By.directive(CdkDropList));
    const [source, , target]: CdkDropList<KanbanCellData>[] = lists.map(
      (list) => list.injector.get(CdkDropList) as unknown as CdkDropList<KanbanCellData>,
    );
    const drag: CdkDrag<string> | undefined = source.getSortedItems().at(0);
    if (!drag) throw new Error('Drag missing');
    target.dropped.emit({
      previousContainer: source,
      container: target,
      previousIndex: 0,
      currentIndex: 0,
      item: drag,
    } as unknown as CdkDragDrop<KanbanCellData, KanbanCellData, string>);
    await fixture.whenStable();

    expect(cardNames(group(host, 'Column Blocked'))).toEqual(['CAD-488']);
    expect(component.moves[0]?.to).toEqual({ column: 'blocked', lane: null, index: 0 });

    component.items.set([...CARDS]);
    await fixture.whenStable();
    expect(cardNames(group(host, 'Column To do'))).toEqual(['CAD-488', 'CAD-485']);
  });

  it('keeps an empty column out of the tab order: its controls hold the stops', () => {
    const blocked: HTMLElement = group(host, 'Column Blocked');
    expect(blocked.querySelector('[role="list"]')?.hasAttribute('tabindex')).toBe(false);
    expect(
      Array.from(host.querySelectorAll('[role="list"]')).filter((list: Element) =>
        list.hasAttribute('tabindex'),
      ),
    ).toEqual([]);
  });

  it('draws the empty state of a column with the consumer text', () => {
    const blocked: HTMLElement = group(host, 'Column Blocked');
    expect(blocked.textContent).toContain('Nothing in Blocked');
    expect(button(blocked, 'Add task')).toBeTruthy();
  });

  it('folds and unfolds a column', async () => {
    button(host, 'Collapse column To do').click();
    await fixture.whenStable();
    expect(component.collapsed()).toEqual(['todo']);
    const unfold: HTMLButtonElement = button(host, 'Expand column To do, 2 tasks');
    expect(unfold.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(unfold);
    expect(group(host, 'Column To do').querySelector('[role="list"]')).toBeNull();

    unfold.click();
    await fixture.whenStable();
    expect(component.collapsed()).toEqual([]);
  });

  it('creates cards from the quick add and keeps it open', async () => {
    button(host, 'Add task to To do').click();
    await fixture.whenStable();
    const form: HTMLFormElement | null = host.querySelector<HTMLFormElement>(
      'form[aria-label="New task in To do"]',
    );
    const field: HTMLInputElement | null | undefined = form?.querySelector('input');
    if (!form || !field) throw new Error('Quick add missing');
    expect(document.activeElement).toBe(field);
    expect(field.getAttribute('aria-label')).toBe('Task name');

    field.value = '  Prepare the sprint demo ';
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    expect(component.creations).toEqual([
      { title: 'Prepare the sprint demo', column: 'todo', lane: null },
    ]);
    expect(field.value).toBe('');
    expect(host.querySelector('form')).not.toBeNull();

    press(field, 'Escape');
    await fixture.whenStable();
    expect(host.querySelector('form')).toBeNull();
  });

  it('opens the quick add with N on a card', async () => {
    press(card(host, 'CAD-482'), 'n');
    await fixture.whenStable();
    expect(host.querySelector('form[aria-label="New task in In progress"]')).not.toBeNull();
  });

  it('turns off grabbing and creation when read-only', async () => {
    component.readonly.set(true);
    await fixture.whenStable();
    expect(host.textContent).not.toContain('Add task');
    press(card(host, 'CAD-488'), ' ');
    expect(announce).not.toHaveBeenCalled();
  });

  describe('with swimlanes', () => {
    beforeEach(async () => {
      component.lanes.set(LANES);
      component.swimlaneBy.set((item: Card) => item.priority);
      await fixture.whenStable();
    });

    it('draws a lane header per lane and one list per cell', () => {
      expect(laneHeader(host, 'High').textContent).toContain('2 tasks');
      expect(laneHeader(host, 'Low').getAttribute('aria-expanded')).toBe('true');
      const cell: Element | undefined = Array.from(host.querySelectorAll('[role="list"]')).find(
        (element) => element.getAttribute('aria-label') === 'In progress, High',
      );
      expect(cell ? cardNames(cell as HTMLElement) : null).toEqual(['CAD-482']);
    });

    it('folds a lane from its header', async () => {
      const header: HTMLButtonElement = laneHeader(host, 'High');
      header.click();
      await fixture.whenStable();
      expect(component.collapsedLanes()).toEqual(['haute']);
      expect(header.getAttribute('aria-expanded')).toBe('false');

      press(header, 'ArrowRight');
      await fixture.whenStable();
      expect(component.collapsedLanes()).toEqual([]);
    });

    it('moves a grabbed card to the next lane at the edge of a cell', async () => {
      const grabbed: HTMLElement = card(host, 'CAD-482');
      press(grabbed, ' ');
      press(grabbed, 'ArrowDown');
      await fixture.whenStable();
      press(card(host, 'CAD-482'), ' ');
      expect(component.moves[0]?.to).toEqual({ column: 'progress', lane: 'basse', index: 0 });
    });
  });
});

describe('provideCwKanbanLabels', () => {
  it('replaces the default texts of the boards below it', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: LiveAnnouncer, useValue: { announce: vi.fn(() => Promise.resolve()) } },
        provideCwKanbanLabels({ column: 'Stage {column}', countOther: '{count} cards' }),
      ],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const todo: HTMLElement = group(fixture.nativeElement as HTMLElement, 'Stage To do');

    expect(todo.textContent).toContain('2 cards');
    expect(button(todo, 'Add task to To do')).toBeTruthy();
  });
});

/**
 * Component PlanningHost
 *
 * @description
 * Hosts a board with the planning hooks: add requests without the quick add, card and column
 * menus, the column header slot and the loading state.
 */
@Component({
  imports: [CwKanban, CwKanbanColumnMenuDef, CwMenu, CwMenuItem, CwMenuTriggerFor],
  template: `
    <cw-kanban
      ariaLabel="Sprint 14 board"
      [columns]="columns"
      [items]="items"
      [trackBy]="id"
      [groupBy]="status"
      [itemLabel]="label"
      [lanes]="lanes()"
      [swimlaneBy]="swimlaneBy()"
      [quickAdd]="quickAdd()"
      [loading]="loading()"
      [cardMenu]="cardMenu"
      [columnMenu]="columnMenu"
      (addRequest)="requests.push($event)"
    >
      <ng-template cwKanbanColumnMenu let-column let-count="count">
        <button
          type="button"
          [attr.aria-label]="'Actions ' + column.label + ' ' + count"
          [cwMenuTriggerFor]="columnMenu"
        >
          ...
        </button>
      </ng-template>
    </cw-kanban>
    <cw-menu #cardMenu ariaLabel="Card actions">
      <button cwMenuItem (triggered)="picked.push(cardMenu.data())">Open</button>
    </cw-menu>
    <cw-menu #columnMenu ariaLabel="Column actions">
      <button cwMenuItem (triggered)="picked.push(columnMenu.data())">Hide column</button>
    </cw-menu>
  `,
})
class PlanningHost {
  // #region Properties
  /**
   * Property columns
   *
   * @description
   * Columns supplied to the board.
   *
   * @type {CwKanbanColumn[]}
   * @readonly
   */
  public readonly columns: CwKanbanColumn[] = COLUMNS;

  /**
   * Property items
   *
   * @description
   * Cards displayed by the board.
   *
   * @type {readonly Card[]}
   * @readonly
   */
  public readonly items: readonly Card[] = CARDS;

  /**
   * Property quickAdd
   *
   * @description
   * Whether the inline quick add opens on an add request.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly quickAdd: WritableSignal<boolean> = signal(false);

  /**
   * Property lanes
   *
   * @description
   * Swimlanes of the board, none by default.
   *
   * @type {WritableSignal<readonly CwKanbanLane[]>}
   * @readonly
   */
  public readonly lanes: WritableSignal<readonly CwKanbanLane[]> = signal<readonly CwKanbanLane[]>(
    [],
  );

  /**
   * Property swimlaneBy
   *
   * @description
   * Lane accessor, null without swimlanes.
   *
   * @type {WritableSignal<((item: Card) => string) | null>}
   * @readonly
   */
  public readonly swimlaneBy: WritableSignal<((item: Card) => string) | null> = signal<
    ((item: Card) => string) | null
  >(null);

  /**
   * Property loading
   *
   * @description
   * Whether the board shows its loading skeleton.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly loading: WritableSignal<boolean> = signal(false);

  /**
   * Property requests
   *
   * @description
   * Recorded add requests.
   *
   * @type {CwKanbanAddRequest[]}
   * @readonly
   */
  public readonly requests: CwKanbanAddRequest[] = [];

  /**
   * Property picked
   *
   * @description
   * Data the menus acted on.
   *
   * @type {unknown[]}
   * @readonly
   */
  public readonly picked: unknown[] = [];
  // #endregion

  // #region Methods
  /**
   * Method id
   *
   * @description
   * Reads a card identifier.
   *
   * @param {Card} item - Card to read.
   * @returns {string} Card identifier.
   */
  public id(item: Card): string {
    return item.id;
  }

  /**
   * Method status
   *
   * @description
   * Reads the column of a card.
   *
   * @param {Card} item - Card to read.
   * @returns {string} Column identifier.
   */
  public status(item: Card): string {
    return item.status;
  }

  /**
   * Method label
   *
   * @description
   * Reads the accessible name of a card.
   *
   * @param {Card} item - Card to read.
   * @returns {string} Card name.
   */
  public label(item: Card): string {
    return `${item.id} — ${item.name}`;
  }
  // #endregion
}

/**
 * Function menuItem
 *
 * @description
 * Finds an item of an open menu by its visible name.
 *
 * @param {string} name - Visible menu item text.
 * @returns {HTMLElement} Matching menu item.
 */
function menuItem(name: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    document.querySelectorAll<HTMLElement>('[role="menuitem"]'),
  ).find((element) => element.textContent.trim() === name);
  if (!found) throw new Error(`No menu item named ${name}`);
  return found;
}

describe('CwKanban planning hooks', () => {
  let fixture: ComponentFixture<PlanningHost>;
  let host: HTMLElement;
  let component: PlanningHost;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: LiveAnnouncer, useValue: { announce: vi.fn(() => Promise.resolve()) } },
      ],
    });
    fixture = TestBed.createComponent(PlanningHost);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('emits addRequest from the header, the footer and N without opening the quick add', async () => {
    const todo: HTMLElement = group(host, 'Column To do');
    button(todo, 'Add task to To do').click();
    button(todo, 'Add task').click();
    press(card(host, 'CAD-482'), 'n');
    await fixture.whenStable();

    expect(component.requests).toEqual([
      { column: 'todo', lane: null },
      { column: 'todo', lane: null },
      { column: 'progress', lane: null },
    ]);
    expect(host.querySelector('input')).toBeNull();
  });

  it('still opens the quick add after the request when quickAdd is on', async () => {
    component.quickAdd.set(true);
    await fixture.whenStable();
    button(group(host, 'Column To do'), 'Add task to To do').click();
    await fixture.whenStable();

    expect(component.requests).toEqual([{ column: 'todo', lane: null }]);
    expect(host.querySelector('input')).not.toBeNull();
  });

  it('opens the card menu on a right click and on Shift + F10, on that item', async () => {
    const target: HTMLElement = card(host, 'CAD-482');
    const event: MouseEvent = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: 10,
      clientY: 10,
    });
    target.dispatchEvent(event);
    await fixture.whenStable();

    expect(event.defaultPrevented).toBe(true);
    expect(document.querySelector('[role="menu"][aria-label="Card actions"]')).not.toBeNull();
    menuItem('Open').click();
    await fixture.whenStable();
    expect(component.picked).toEqual([CARDS[2]]);

    const other: HTMLElement = card(host, 'CAD-488');
    other.focus();
    press(other, 'F10', { shiftKey: true });
    await fixture.whenStable();
    expect(document.activeElement).toBe(menuItem('Open'));
    menuItem('Open').click();
    await fixture.whenStable();
    expect(component.picked).toEqual([CARDS[2], CARDS[0]]);
  });

  it('keeps a card menu open through the release of the right click that opened it', async () => {
    card(host, 'CAD-482').dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        button: 2,
        clientX: 10,
        clientY: 10,
      }),
    );
    await fixture.whenStable();
    // Linux and macOS fire `contextmenu` on the press: the release comes after the opening.
    document.body.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, button: 2 }));
    await fixture.whenStable();
    expect(document.querySelector('[role="menu"][aria-label="Card actions"]')).not.toBeNull();

    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 2 }));
    document.body.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, button: 2 }));
    await fixture.whenStable();
    expect(document.querySelector('[role="menu"][aria-label="Card actions"]')).toBeNull();
  });

  it('still opens the menu of another card right clicked just after a keyboard opening', async () => {
    const first: HTMLElement = card(host, 'CAD-482');
    first.focus();
    press(first, 'F10', { shiftKey: true });
    await fixture.whenStable();
    press(document.activeElement as HTMLElement, 'Escape');
    await fixture.whenStable();

    const second: HTMLElement = card(host, 'CAD-488');
    const event: MouseEvent = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    second.dispatchEvent(event);
    await fixture.whenStable();
    menuItem('Open').click();
    await fixture.whenStable();

    expect(event.defaultPrevented).toBe(true);
    expect(component.picked).toEqual([CARDS[0]]);
  });

  it('opens the column menu on a right click in a column and draws the header slot', async () => {
    const blocked: HTMLElement = group(host, 'Column Blocked');
    expect(button(blocked, 'Actions Blocked 0')).toBeTruthy();

    blocked.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    menuItem('Hide column').click();
    await fixture.whenStable();

    expect(component.picked).toEqual([COLUMNS[2]]);
  });

  it('gives the focus back to the column fold button when its menu closes', async () => {
    const blocked: HTMLElement = group(host, 'Column Blocked');
    blocked.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    press(document.activeElement as HTMLElement, 'Escape');
    await fixture.whenStable();

    expect(document.activeElement).toBe(button(blocked, 'Collapse column Blocked'));
  });

  it('opens the column menu from a right click in a swimlane cell, on its column', async () => {
    component.lanes.set(LANES);
    component.swimlaneBy.set((item: Card): string => item.priority);
    await fixture.whenStable();
    const cell: HTMLElement | null = host.querySelector(
      '[role="list"][aria-label="In progress, High"]',
    );
    if (!cell) throw new Error('Lane cell missing');

    cell.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    menuItem('Hide column').click();
    await fixture.whenStable();

    expect(component.picked).toEqual([COLUMNS[1]]);
  });

  it('replaces the board with a named busy skeleton while loading', async () => {
    component.loading.set(true);
    await fixture.whenStable();

    const status: HTMLElement | null = host.querySelector('[role="status"]');
    expect(status?.getAttribute('aria-label')).toBe('Loading board');
    expect(status?.getAttribute('aria-busy')).toBe('true');
    expect(host.querySelector('[role="region"]')).toBeNull();
    expect(host.querySelectorAll('[role="status"] > div')).toHaveLength(3);
  });
});

/**
 * Component ActionsHost
 *
 * @description
 * Hosts a board whose cards carry an actions button opening the card menu.
 */
@Component({
  imports: [CwKanban, CwKanbanCardActionsDef, CwMenu, CwMenuItem],
  template: `
    <cw-kanban
      ariaLabel="Sprint 14 board"
      [columns]="columns"
      [items]="items"
      [trackBy]="id"
      [groupBy]="status"
      [itemLabel]="label"
      [cardMenu]="cardMenu"
      [(collapsedColumns)]="collapsed"
      (open)="opened.push($event)"
    >
      <ng-template
        cwKanbanCardActions
        [cwKanbanCardActionsOf]="items"
        let-item
        let-openMenu="openMenu"
        let-tabIndex="tabIndex"
      >
        <button
          #trigger
          type="button"
          [tabindex]="tabIndex"
          [attr.aria-label]="'Actions for ' + item.id"
          (click)="openMenu(trigger)"
        >
          ...
        </button>
      </ng-template>
    </cw-kanban>
    <cw-menu #cardMenu ariaLabel="Card actions">
      <button cwMenuItem (triggered)="picked.push(cardMenu.data())">Open</button>
    </cw-menu>
  `,
})
class ActionsHost {
  // #region Properties
  /**
   * Property columns
   *
   * @description
   * Columns supplied to the board.
   *
   * @type {CwKanbanColumn[]}
   * @readonly
   */
  public readonly columns: CwKanbanColumn[] = COLUMNS;

  /**
   * Property items
   *
   * @description
   * Cards displayed by the board.
   *
   * @type {readonly Card[]}
   * @readonly
   */
  public readonly items: readonly Card[] = CARDS;

  /**
   * Property collapsed
   *
   * @description
   * Folded columns.
   *
   * @type {WritableSignal<readonly string[]>}
   * @readonly
   */
  public readonly collapsed: WritableSignal<readonly string[]> = signal<readonly string[]>([]);

  /**
   * Property picked
   *
   * @description
   * Items the card menu acted on.
   *
   * @type {unknown[]}
   * @readonly
   */
  public readonly picked: unknown[] = [];

  /**
   * Property opened
   *
   * @description
   * Items opened by a card click.
   *
   * @type {Card[]}
   * @readonly
   */
  public readonly opened: Card[] = [];

  /**
   * Property id
   *
   * @description
   * Identity of a card.
   *
   * @type {(item: Card) => string}
   * @readonly
   */
  public readonly id: (item: Card) => string = (item: Card): string => item.id;

  /**
   * Property status
   *
   * @description
   * Column of a card.
   *
   * @type {(item: Card) => string}
   * @readonly
   */
  public readonly status: (item: Card) => string = (item: Card): string => item.status;

  /**
   * Property label
   *
   * @description
   * Accessible name of a card.
   *
   * @type {(item: Card) => string}
   * @readonly
   */
  public readonly label: (item: Card) => string = (item: Card): string => `${item.id} ${item.name}`;
  // #endregion
}

describe('CwKanban card actions', () => {
  let fixture: ComponentFixture<ActionsHost>;
  let host: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: LiveAnnouncer, useValue: { announce: vi.fn(() => Promise.resolve()) } },
      ],
    });
    fixture = TestBed.createComponent(ActionsHost);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('draws the slot beside each card, not inside its focusable frame', () => {
    const trigger: HTMLButtonElement = button(host, 'Actions for CAD-482');
    expect(card(host, 'CAD-482').contains(trigger)).toBe(false);
    expect(trigger.closest('[role="listitem"]')).toBe(card(host, 'CAD-482').parentElement);
  });

  it('gives the slot the tab index of its card: only the tab stop card adds a stop', () => {
    const indexes: string[] = CARDS.map(
      (item) => button(host, `Actions for ${item.id}`).getAttribute('tabindex') ?? '',
    );
    expect(indexes.filter((index) => index === '0')).toHaveLength(1);
    const stop: string =
      CARDS.find((item) => card(host, item.id).getAttribute('tabindex') === '0')?.id ?? '';
    expect(button(host, `Actions for ${stop}`).getAttribute('tabindex')).toBe('0');
  });

  it('opens the card menu on its card from the slot, without opening the card', async () => {
    button(host, 'Actions for CAD-482').click();
    await fixture.whenStable();

    expect(document.querySelector('[role="menu"][aria-label="Card actions"]')).not.toBeNull();
    menuItem('Open').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.picked).toEqual([CARDS[2]]);
    expect(fixture.componentInstance.opened).toEqual([]);
  });
});
