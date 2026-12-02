import {
  CdkDrag,
  CdkDropList,
  type CdkDragDrop,
  type CdkDragEnter,
  type CdkDragExit,
} from '@angular/cdk/drag-drop';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Component, signal, type DebugElement, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { CwHeatGridChipDef } from './heat-grid-chip/heat-grid-chip.directive';
import { CwHeatGridTotalDef } from './heat-grid-total/heat-grid-total.directive';
import { CwHeatGrid } from './heat-grid.component';
import { provideCwHeatGridLabels } from './heat-grid.providers';
import type {
  CwHeatGridCellEvent,
  CwHeatGridCellRef,
  CwHeatGridColumn,
  CwHeatGridItemDrop,
  CwHeatGridRow,
} from './heat-grid.types';

/**
 * Interface Item
 *
 * @description
 * An item of a cell in the fixture.
 */
interface Item {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Identity of the item.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;
  // #endregion
}

/**
 * Constant COLUMNS
 *
 * @description
 * Two days of the fixture.
 *
 * @type {readonly CwHeatGridColumn[]}
 */
const COLUMNS: readonly CwHeatGridColumn[] = [
  { key: 'mon', label: 'Monday 23', caption: 'Mon.', short: '23', current: true },
  { key: 'tue', label: 'Tuesday 24', caption: 'Tue.', short: '24' },
];

/**
 * Constant ROWS
 *
 * @description
 * Two people and the unassigned row of the fixture.
 *
 * @type {readonly CwHeatGridRow<Item>[]}
 */
const ROWS: readonly CwHeatGridRow<Item>[] = [
  {
    key: 'ana',
    label: 'Ana Martin',
    capacity: 12,
    cells: {
      mon: { value: 4, items: [{ key: 'CAD-1' }] },
      tue: { value: 7, items: [{ key: 'CAD-2' }, { key: 'CAD-3' }, { key: 'CAD-4' }] },
    },
  },
  {
    key: 'ben',
    label: 'Ben Roux',
    capacity: 12,
    cells: { mon: { value: 4, items: [{ key: 'CAD-5' }] } },
  },
  {
    key: 'none',
    label: 'Unassigned',
    placeholder: true,
    cells: { tue: { value: 2, items: [{ key: 'CAD-6' }] } },
  },
];

/**
 * Component Host
 *
 * @description
 * Hosts a heat grid and records the opened cells.
 */
@Component({
  imports: [CwHeatGrid, CwHeatGridChipDef, CwHeatGridTotalDef],
  template: `
    <cw-heat-grid
      ariaLabel="Workload"
      [rows]="rows()"
      [columns]="columns"
      [capacity]="6"
      [loading]="loading()"
      [valueFormat]="hours"
      (cellOpen)="opened.set($event)"
    >
      <ng-template cwHeatGridChip let-item let-placement="placement">
        <button type="button" [attr.data-placement]="placement">{{ item.key }}</button>
      </ng-template>
      <ng-template cwHeatGridTotal let-row>
        <span data-total-line>Spent on {{ row.label }}</span>
      </ng-template>
    </cw-heat-grid>
  `,
})
class Host {
  // #region Properties
  /**
   * Property rows
   *
   * @description
   * Rows given to the grid.
   *
   * @type {WritableSignal<readonly CwHeatGridRow<Item>[]>}
   * @readonly
   */
  public readonly rows: WritableSignal<readonly CwHeatGridRow<Item>[]> =
    signal<readonly CwHeatGridRow<Item>[]>(ROWS);

  /**
   * Property columns
   *
   * @description
   * Columns given to the grid.
   *
   * @type {readonly CwHeatGridColumn[]}
   * @readonly
   */
  public readonly columns: readonly CwHeatGridColumn[] = COLUMNS;

  /**
   * Property loading
   *
   * @description
   * Whether the grid shows its loading state.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly loading: WritableSignal<boolean> = signal(false);

  /**
   * Property hours
   *
   * @description
   * Value format of the fixture.
   *
   * @type {(value: number) => string}
   * @readonly
   */
  public readonly hours: (value: number) => string = (value: number): string =>
    `${String(value)} h`;

  /**
   * Property opened
   *
   * @description
   * Last cell whose popover opened.
   *
   * @type {WritableSignal<CwHeatGridCellEvent<Item> | null>}
   * @readonly
   */
  public readonly opened: WritableSignal<CwHeatGridCellEvent<Item> | null> =
    signal<CwHeatGridCellEvent<Item> | null>(null);
  // #endregion
}

/**
 * Function key
 *
 * @description
 * Dispatches a keydown event.
 *
 * @param {Element} target - Element receiving the event.
 * @param {KeyboardEventInit} init - Key and modifiers.
 * @returns {KeyboardEvent} The dispatched event.
 */
function key(target: Element, init: KeyboardEventInit): KeyboardEvent {
  const event: KeyboardEvent = new KeyboardEvent('keydown', {
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

/**
 * Function focused
 *
 * @description
 * Returns the focused element.
 *
 * @returns {Element} The document's active element.
 */
function focused(): Element {
  const active: Element | null = document.activeElement;
  if (!active) throw new Error('Nothing focused');
  return active;
}

describe('CwHeatGrid', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;
  let component: Host;

  /**
   * Function cell
   *
   * @description
   * Finds a day cell by the start of its text, its visually hidden description.
   *
   * @param {string} name - Start of the cell's accessible name.
   * @returns {HTMLElement} The cell.
   */
  function cell(name: string): HTMLElement {
    const found: HTMLElement | undefined = Array.from(
      host.querySelectorAll<HTMLElement>('[role="gridcell"][aria-haspopup]'),
    ).find((element) => element.textContent.trim().startsWith(name));
    if (!found) throw new Error(`No cell named ${name}`);
    return found;
  }

  /**
   * Function popover
   *
   * @description
   * Finds the open popover panel.
   * @returns {HTMLElement | null} The panel, or null when closed.
   */
  function popover(): HTMLElement | null {
    return document.querySelector<HTMLElement>('[role="dialog"]');
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('is a named grid with column headers, row headers and grid cells', () => {
    const grid: HTMLElement | null = host.querySelector('table[role="grid"]');
    expect(grid?.getAttribute('aria-label')).toBe('Workload');
    const headers: string[] = Array.from(host.querySelectorAll('[role="columnheader"]')).map((th) =>
      th.textContent.replace(/\s+/g, ' ').trim(),
    );
    expect(headers).toEqual(['Personne', 'Monday 23Mon.23', 'Tuesday 24Tue.24', 'Total']);
    const rowHeaders: HTMLElement[] = Array.from(
      host.querySelectorAll<HTMLElement>('[role="rowheader"]'),
    );
    // The avatar is hidden from assistive technologies; the name is the row header's text.
    expect(rowHeaders.map((th) => th.textContent)).toEqual([
      expect.stringContaining('Ana Martin'),
      expect.stringContaining('Ben Roux'),
      expect.stringContaining('Unassigned'),
    ]);
  });

  it('names each cell from its load, level and items, and sets its level', () => {
    expect(
      cell('Ana Martin, Monday 23')
        .textContent.trim()
        .startsWith('Ana Martin, Monday 23 : 4 h sur 6 h, 1 tâche'),
    ).toBe(true);
    expect(
      cell('Ana Martin, Tuesday 24')
        .textContent.trim()
        .startsWith('Ana Martin, Tuesday 24 : 7 h sur 6 h, surcharge, 3 tâches'),
    ).toBe(true);
    expect(cell('Ben Roux, Monday 23').dataset['level']).toBe('available');
    expect(
      cell('Ben Roux, Tuesday 24')
        .textContent.trim()
        .startsWith('Ben Roux, Tuesday 24 : aucune tâche'),
    ).toBe(true);
    // A placeholder row has no capacity, hence no level.
    expect(cell('Unassigned, Tuesday 24').dataset['level']).toBe('neutral');
  });

  it('draws the first chips of a cell, then a button for the others', () => {
    const tuesday: HTMLElement = cell('Ana Martin, Tuesday 24');
    const chips: string[] = Array.from(tuesday.querySelectorAll('[data-placement="cell"]')).map(
      (chip) => chip.textContent.trim(),
    );
    expect(chips).toEqual(['CAD-2', 'CAD-3']);
    const more: HTMLButtonElement | undefined = Array.from(tuesday.querySelectorAll('button')).at(
      -1,
    );
    expect(more?.textContent.replace(/\s+/g, ' ').trim()).toBe('+1, Voir les 3 tâches');
  });

  it('sums each row in the total, with its note, its extra line and its meter', () => {
    const totals: string[] = Array.from(host.querySelectorAll('[data-cw-col="__total"]')).map(
      (total) => total.textContent.replace(/\s+/g, ' ').replace(/ ,/g, ',').trim(),
    );
    expect(totals[0]).toBe('11 h / 12 h, Charge élevée Spent on Ana Martin');
    expect(totals[2]).toBe('2 h, À répartir Spent on Unassigned');
    const meters: HTMLElement[] = Array.from(host.querySelectorAll<HTMLElement>('[role="meter"]'));
    expect(meters.map((meter) => meter.getAttribute('aria-label'))).toEqual([
      'Charge de Ana Martin : 11 h sur 12 h',
      'Charge de Ben Roux : 4 h sur 12 h',
    ]);
  });

  it('opens the popover of a cell on a click, with its title, sum and items', async () => {
    const tuesday: HTMLElement = cell('Ana Martin, Tuesday 24');
    tuesday.click();
    await fixture.whenStable();

    expect(tuesday.getAttribute('aria-expanded')).toBe('true');
    const panel: HTMLElement | null = popover();
    expect(panel?.getAttribute('aria-label')).toBe('Ana Martin · Tuesday 24');
    expect(panel?.textContent).toContain('7 h sur 6 h');
    const items: string[] = Array.from(
      panel?.querySelectorAll('[data-placement="popover"]') ?? [],
    ).map((item) => item.textContent.trim());
    expect(items).toEqual(['CAD-2', 'CAD-3', 'CAD-4']);
    expect(component.opened()?.column.key).toBe('tue');
    expect(component.opened()?.row.key).toBe('ana');
  });

  it('says so in the popover of a cell without items', async () => {
    cell('Ben Roux, Tuesday 24').click();
    await fixture.whenStable();
    expect(popover()?.textContent).toContain('Aucune tâche ce jour-là.');
  });

  it('keeps one tab stop and moves it with the arrows, Home and End', async () => {
    const stops: HTMLElement[] = Array.from(host.querySelectorAll<HTMLElement>('[tabindex="0"]'));
    expect(stops).toHaveLength(1);
    expect(stops[0]).toBe(cell('Ana Martin, Monday 23'));

    const first: HTMLElement = cell('Ana Martin, Monday 23');
    first.focus();
    key(first, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(cell('Ana Martin, Tuesday 24'));
    key(focused(), { key: 'ArrowDown' });
    expect(document.activeElement).toBe(cell('Ben Roux, Tuesday 24'));
    key(focused(), { key: 'Home' });
    expect(document.activeElement?.getAttribute('role')).toBe('rowheader');
    key(focused(), { key: 'End', ctrlKey: true });
    expect((document.activeElement as HTMLElement).dataset['cwCol']).toBe('__total');
    expect(document.activeElement?.closest('tr')?.dataset['cwRow']).toBe('none');
    await fixture.whenStable();
    expect(host.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  });

  it('keeps the chips of inactive cells out of the tab order', async () => {
    await fixture.whenStable();
    const chip: HTMLElement | null = cell('Ana Martin, Tuesday 24').querySelector('button');
    expect(chip?.tabIndex).toBe(-1);
    const active: HTMLElement | null = cell('Ana Martin, Monday 23').querySelector('button');
    expect(active?.tabIndex).toBe(0);
  });

  it('opens the popover with Enter on a cell and closes it with Escape, back on the cell', async () => {
    const monday: HTMLElement = cell('Ben Roux, Monday 23');
    monday.focus();
    key(monday, { key: 'Enter' });
    await fixture.whenStable();
    expect(popover()).not.toBeNull();

    key(document.activeElement ?? document.body, { key: 'Escape' });
    await fixture.whenStable();
    expect(monday.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(monday);
  });

  it('is busy while loading and says so without rows', async () => {
    component.loading.set(true);
    await fixture.whenStable();
    expect(host.querySelector('cw-heat-grid')?.getAttribute('aria-busy')).toBe('true');
    expect(host.querySelector('[role="rowheader"]')).toBeNull();
    expect(host.querySelector('[role="status"]')?.textContent.trim()).toBe(
      'Chargement de la charge de travail',
    );

    component.loading.set(false);
    component.rows.set([]);
    await fixture.whenStable();
    expect(host.querySelector('[role="status"]')?.textContent.trim()).toBe(
      'Aucune tâche ne correspond à la recherche ou aux filtres.',
    );
  });
});

/**
 * Component EditableHost
 *
 * @description
 * Hosts a heat grid whose items are editable notes.
 */
@Component({
  imports: [CwHeatGrid, CwHeatGridChipDef],
  template: `
    <cw-heat-grid ariaLabel="Workload" [rows]="rows" [columns]="columns" [capacity]="6">
      <ng-template cwHeatGridChip let-item>
        <span contenteditable="true" [attr.aria-label]="'Note ' + item.key">{{ item.key }}</span>
      </ng-template>
    </cw-heat-grid>
  `,
})
class EditableHost {
  // #region Properties
  /**
   * Property rows
   *
   * @description
   * Rows given to the grid.
   *
   * @type {readonly CwHeatGridRow<Item>[]}
   * @readonly
   */
  public readonly rows: readonly CwHeatGridRow<Item>[] = ROWS;

  /**
   * Property columns
   *
   * @description
   * Columns given to the grid.
   *
   * @type {readonly CwHeatGridColumn[]}
   * @readonly
   */
  public readonly columns: readonly CwHeatGridColumn[] = COLUMNS;
  // #endregion
}

describe('CwHeatGrid with editable items', () => {
  let fixture: ComponentFixture<EditableHost>;
  let host: HTMLElement;

  /**
   * Function note
   *
   * @description
   * Finds the editable note of an item by its accessible name.
   *
   * @param {string} key - Item key.
   * @returns {HTMLElement} The editable note.
   */
  function note(key: string): HTMLElement {
    const found: HTMLElement | null = host.querySelector<HTMLElement>(
      `[contenteditable][aria-label="Note ${key}"]`,
    );
    if (!found) throw new Error(`No note ${key}`);
    return found;
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(EditableHost);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('keeps editable items out of the tab order outside the active cell', () => {
    // CAD-1 is in the first day cell of the first row, the tab stop.
    expect(note('CAD-1').hasAttribute('tabindex')).toBe(false);
    expect(note('CAD-2').getAttribute('tabindex')).toBe('-1');
  });

  it('leaves the clicks and keys of an editable item to it', async () => {
    const editable: HTMLElement = note('CAD-1');
    editable.click();
    await fixture.whenStable();
    expect(document.querySelector('[role="dialog"]')).toBeNull();

    editable.focus();
    const event: KeyboardEvent = key(editable, { key: 'ArrowRight' });
    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(editable);
  });
});

describe('provideCwHeatGridLabels', () => {
  it('replaces the texts of the grid', () => {
    TestBed.configureTestingModule({
      providers: [provideCwHeatGridLabels({ rowHeader: 'Person', high: 'High load' })],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const text: string = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Person');
    expect(text).toContain('High load');
  });
});

/**
 * Component DragHost
 *
 * @description
 * Hosts a heat grid whose chips can be dragged to another cell, and records the drops.
 */
@Component({
  imports: [CwHeatGrid, CwHeatGridChipDef],
  template: `
    <cw-heat-grid
      ariaLabel="Workload"
      [rows]="rows()"
      [columns]="columns"
      [capacity]="6"
      [dragItems]="drag()"
      [itemDraggable]="itemDraggable()"
      (itemDrop)="drops.push($event)"
    >
      <ng-template cwHeatGridChip let-item let-move="move">
        <button type="button">{{ item.key }}</button>
        @if (move) {
          <button type="button" [attr.aria-label]="'Déplacer ' + item.key" (click)="move()">
            …
          </button>
        }
      </ng-template>
    </cw-heat-grid>
  `,
})
class DragHost {
  // #region Properties
  /**
   * Property rows
   *
   * @description
   * Rows given to the grid.
   *
   * @type {WritableSignal<readonly CwHeatGridRow<Item>[]>}
   * @readonly
   */
  public readonly rows: WritableSignal<readonly CwHeatGridRow<Item>[]> = signal(ROWS);

  /**
   * Property columns
   *
   * @description
   * Columns given to the grid.
   *
   * @type {readonly CwHeatGridColumn[]}
   * @readonly
   */
  public readonly columns: readonly CwHeatGridColumn[] = COLUMNS;

  /**
   * Property drag
   *
   * @description
   * Whether the chips can be dragged.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly drag: WritableSignal<boolean> = signal(true);

  /**
   * Property itemDraggable
   *
   * @description
   * Selects which chips can move from their cells.
   *
   * @type {WritableSignal<(item: Item, cell: CwHeatGridCellRef<Item>) => boolean>}
   * @readonly
   */
  public readonly itemDraggable: WritableSignal<
    (item: Item, cell: CwHeatGridCellRef<Item>) => boolean
  > = signal(() => true);

  /**
   * Property drops
   *
   * @description
   * Drops emitted by the grid.
   *
   * @type {CwHeatGridItemDrop<Item>[]}
   * @readonly
   */
  public readonly drops: CwHeatGridItemDrop<Item>[] = [];
  // #endregion
}

describe('CwHeatGrid drag and drop', () => {
  let fixture: ComponentFixture<DragHost>;
  let host: HTMLElement;
  let lists: CdkDropList<CwHeatGridCellRef<Item>>[];
  let announce: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    announce = vi.fn(() => Promise.resolve());
    TestBed.configureTestingModule({
      providers: [{ provide: LiveAnnouncer, useValue: { announce } }],
    });
    fixture = TestBed.createComponent(DragHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    host = fixture.nativeElement as HTMLElement;
    lists = fixture.debugElement
      .queryAll(By.directive(CdkDropList))
      .map(
        (list: DebugElement) =>
          list.injector.get(CdkDropList) as unknown as CdkDropList<CwHeatGridCellRef<Item>>,
      );
  });

  /**
   * Function listOf
   *
   * @description
   * Finds the drop target of a cell.
   *
   * @param {string} row - Row key.
   * @param {string} col - Column key.
   * @returns {CdkDropList<CwHeatGridCellRef<Item>>} Drop list of the cell.
   */
  function listOf(row: string, col: string): CdkDropList<CwHeatGridCellRef<Item>> {
    const found: CdkDropList<CwHeatGridCellRef<Item>> | undefined = lists.find(
      (list) => list.data.row.key === row && list.data.column.key === col,
    );
    if (!found) throw new Error(`No cell ${row} ${col}`);
    return found;
  }

  /**
   * Function cellOf
   *
   * @description
   * Finds a day cell by its row header and column.
   *
   * @param {string} row - Row label.
   * @param {number} index - Index of the day column.
   * @returns {HTMLElement} The grid cell.
   */
  function cellOf(row: string, index: number): HTMLElement {
    const found: HTMLElement | undefined = Array.from(
      host.querySelectorAll<HTMLElement>('[role="row"]'),
    )
      .find((element) => element.querySelector('[role="rowheader"]')?.textContent.includes(row))
      ?.querySelectorAll<HTMLElement>('[role="gridcell"]')[index];
    if (!found) throw new Error(`No cell ${row} ${String(index)}`);
    return found;
  }

  it('makes every day cell a drop target and every drawn chip a drag', () => {
    expect(lists).toHaveLength(ROWS.length * COLUMNS.length);
    expect(listOf('ana', 'tue').disabled).toBe(false);
    expect(listOf('ana', 'tue').getSortedItems()).toHaveLength(2);
  });

  it('emits the item, its cell and the target cell when a chip is dropped on another cell', async () => {
    const source: CdkDropList<CwHeatGridCellRef<Item>> = listOf('ana', 'mon');
    const target: CdkDropList<CwHeatGridCellRef<Item>> = listOf('ben', 'tue');
    const item: CdkDrag<Item> | undefined = source.getSortedItems().at(0) as
      CdkDrag<Item> | undefined;
    if (!item) throw new Error('Drag missing');

    target.entered.emit({ container: target, item, currentIndex: 0 } as unknown as CdkDragEnter<
      CwHeatGridCellRef<Item>
    >);
    await fixture.whenStable();
    expect(cellOf('Ben Roux', 1).hasAttribute('data-drop-target')).toBe(true);

    target.dropped.emit({
      previousContainer: source,
      container: target,
      previousIndex: 0,
      currentIndex: 0,
      isPointerOverContainer: true,
      item,
    } as unknown as CdkDragDrop<CwHeatGridCellRef<Item>, CwHeatGridCellRef<Item>, Item>);
    await fixture.whenStable();

    expect(fixture.componentInstance.drops).toEqual([
      {
        item: { key: 'CAD-1' },
        source: { row: ROWS[0], column: COLUMNS[0] },
        target: { row: ROWS[1], column: COLUMNS[1] },
      },
    ]);
    expect(cellOf('Ben Roux', 1).hasAttribute('data-drop-target')).toBe(false);
  });

  it.each(['dragItems', 'itemDraggable'])(
    'ignores a pointer drop after %s is revoked',
    async (revoked) => {
      const source: CdkDropList<CwHeatGridCellRef<Item>> = listOf('ana', 'mon');
      const target: CdkDropList<CwHeatGridCellRef<Item>> = listOf('ben', 'tue');
      const item: CdkDrag<Item> = source.getSortedItems()[0] as CdkDrag<Item>;
      if (revoked === 'dragItems') fixture.componentInstance.drag.set(false);
      else fixture.componentInstance.itemDraggable.set(() => false);
      await fixture.whenStable();
      target.dropped.emit({
        previousContainer: source,
        container: target,
        previousIndex: 0,
        currentIndex: 0,
        isPointerOverContainer: true,
        item,
      } as unknown as CdkDragDrop<CwHeatGridCellRef<Item>, CwHeatGridCellRef<Item>, Item>);
      await fixture.whenStable();
      expect(fixture.componentInstance.drops).toEqual([]);
    },
  );

  it('ignores a drop on its own cell and does not mark it as a target', async () => {
    const source: CdkDropList<CwHeatGridCellRef<Item>> = listOf('ana', 'mon');
    const item: CdkDrag<Item> | undefined = source.getSortedItems().at(0) as
      CdkDrag<Item> | undefined;
    if (!item) throw new Error('Drag missing');
    source.entered.emit({ container: source, item, currentIndex: 0 } as unknown as CdkDragEnter<
      CwHeatGridCellRef<Item>
    >);
    await fixture.whenStable();
    expect(cellOf('Ana Martin', 0).hasAttribute('data-drop-target')).toBe(false);

    source.exited.emit({ container: source, item } as unknown as CdkDragExit<
      CwHeatGridCellRef<Item>
    >);
    source.dropped.emit({
      previousContainer: source,
      container: source,
      previousIndex: 0,
      currentIndex: 0,
      item,
    } as unknown as CdkDragDrop<CwHeatGridCellRef<Item>, CwHeatGridCellRef<Item>, Item>);
    expect(fixture.componentInstance.drops).toEqual([]);
  });

  it('emits nothing when a chip entered another cell but is released outside every cell', async () => {
    const source: CdkDropList<CwHeatGridCellRef<Item>> = listOf('ana', 'mon');
    const target: CdkDropList<CwHeatGridCellRef<Item>> = listOf('ben', 'tue');
    const item: CdkDrag<Item> | undefined = source.getSortedItems().at(0) as
      CdkDrag<Item> | undefined;
    if (!item) throw new Error('Drag missing');
    target.entered.emit({ container: target, item, currentIndex: 0 } as unknown as CdkDragEnter<
      CwHeatGridCellRef<Item>
    >);
    await fixture.whenStable();
    expect(cellOf('Ben Roux', 1).hasAttribute('data-drop-target')).toBe(true);

    // The CDK reports the drop on the last cell entered, with the pointer outside it.
    target.dropped.emit({
      previousContainer: source,
      container: target,
      previousIndex: 0,
      currentIndex: 0,
      isPointerOverContainer: false,
      item,
    } as unknown as CdkDragDrop<CwHeatGridCellRef<Item>, CwHeatGridCellRef<Item>, Item>);
    await fixture.whenStable();

    expect(fixture.componentInstance.drops).toEqual([]);
    expect(cellOf('Ben Roux', 1).hasAttribute('data-drop-target')).toBe(false);
  });

  it('moves a chip with the keyboard: arrows to the target cell, Enter to drop', async () => {
    const start: HTMLButtonElement | null = cellOf('Ana Martin', 0).querySelector(
      'button[aria-label="Déplacer CAD-1"]',
    );
    start?.focus();
    start?.click();
    await fixture.whenStable();

    expect(document.activeElement).toBe(cellOf('Ana Martin', 0));
    expect(announce).toHaveBeenLastCalledWith(
      'Déplacement : choisissez une case avec les flèches, Entrée pour déposer, Échap pour annuler.',
      'polite',
    );
    key(cellOf('Ana Martin', 0), { key: 'ArrowDown' });
    key(cellOf('Ben Roux', 0), { key: 'ArrowRight' });
    await fixture.whenStable();
    expect(document.activeElement).toBe(cellOf('Ben Roux', 1));
    expect(cellOf('Ben Roux', 1).hasAttribute('data-drop-target')).toBe(true);

    key(cellOf('Ben Roux', 1), { key: 'Enter' });
    await fixture.whenStable();
    expect(fixture.componentInstance.drops).toEqual([
      {
        item: { key: 'CAD-1' },
        source: { row: ROWS[0], column: COLUMNS[0] },
        target: { row: ROWS[1], column: COLUMNS[1] },
      },
    ]);
    expect(announce).toHaveBeenLastCalledWith('Déposée dans Ben Roux · Tuesday 24.', 'polite');
    expect(cellOf('Ben Roux', 1).hasAttribute('data-drop-target')).toBe(false);
    expect(cellOf('Ben Roux', 1).getAttribute('aria-expanded')).toBe('false');
  });

  it.each(['dragItems', 'itemDraggable'])(
    'cancels a keyboard drop after %s is revoked',
    async (revoked) => {
      cellOf('Ana Martin', 0)
        .querySelector<HTMLButtonElement>('button[aria-label="Déplacer CAD-1"]')
        ?.click();
      await fixture.whenStable();
      key(cellOf('Ana Martin', 0), { key: 'ArrowDown' });
      await fixture.whenStable();
      if (revoked === 'dragItems') fixture.componentInstance.drag.set(false);
      else fixture.componentInstance.itemDraggable.set(() => false);
      await fixture.whenStable();
      key(cellOf('Ben Roux', 0), { key: 'Enter' });
      await fixture.whenStable();
      expect(fixture.componentInstance.drops).toEqual([]);
      expect(announce).toHaveBeenLastCalledWith('Déplacement annulé.', 'polite');
      expect(cellOf('Ben Roux', 0).hasAttribute('data-drop-target')).toBe(false);
    },
  );

  it('cancels a keyboard move when rows are replaced', async () => {
    cellOf('Ana Martin', 0)
      .querySelector<HTMLButtonElement>('button[aria-label="Déplacer CAD-1"]')
      ?.click();
    await fixture.whenStable();
    key(cellOf('Ana Martin', 0), { key: 'ArrowDown' });
    await fixture.whenStable();
    fixture.componentInstance.rows.set(ROWS.map((row) => ({ ...row })));
    await fixture.whenStable();
    expect(announce).toHaveBeenLastCalledWith('Déplacement annulé.', 'polite');
    key(cellOf('Ben Roux', 0), { key: 'Enter' });
    await fixture.whenStable();
    expect(fixture.componentInstance.drops).toEqual([]);
    expect(cellOf('Ben Roux', 0).hasAttribute('data-drop-target')).toBe(false);
  });

  it('cancels a keyboard move with Escape, back on the chip cell, and with Enter on its own cell', async () => {
    cellOf('Ana Martin', 0)
      .querySelector<HTMLButtonElement>('button[aria-label="Déplacer CAD-1"]')
      ?.click();
    await fixture.whenStable();
    key(cellOf('Ana Martin', 0), { key: 'ArrowDown' });
    await fixture.whenStable();
    key(cellOf('Ben Roux', 0), { key: 'Escape' });
    await fixture.whenStable();

    expect(fixture.componentInstance.drops).toEqual([]);
    expect(document.activeElement).toBe(cellOf('Ana Martin', 0));
    expect(announce).toHaveBeenLastCalledWith('Déplacement annulé.', 'polite');
    expect(cellOf('Ben Roux', 0).hasAttribute('data-drop-target')).toBe(false);

    cellOf('Ana Martin', 0)
      .querySelector<HTMLButtonElement>('button[aria-label="Déplacer CAD-1"]')
      ?.click();
    await fixture.whenStable();
    key(cellOf('Ana Martin', 0), { key: 'Enter' });
    await fixture.whenStable();
    expect(fixture.componentInstance.drops).toEqual([]);
    expect(announce).toHaveBeenLastCalledWith('Déplacement annulé.', 'polite');
  });

  it('disables pointer drag and omits the keyboard move for an excluded item', async () => {
    fixture.componentInstance.itemDraggable.set(
      (item, cell) => item.key !== 'CAD-1' || cell.row.key !== 'ana',
    );
    await fixture.whenStable();
    const source: CdkDropList<CwHeatGridCellRef<Item>> = listOf('ana', 'mon');
    const excluded: CdkDrag<unknown> = source.getSortedItems()[0];
    const started: ReturnType<typeof vi.fn> = vi.fn();
    excluded.started.subscribe(started);
    expect(excluded.disabled).toBe(true);
    excluded
      .getRootElement()
      .dispatchEvent(
        new MouseEvent('mousedown', { bubbles: true, button: 0, clientX: 10, clientY: 10 }),
      );
    document.dispatchEvent(
      new MouseEvent('mousemove', { bubbles: true, clientX: 80, clientY: 80 }),
    );
    document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    expect(started).not.toHaveBeenCalled();
    expect(listOf('ana', 'tue').getSortedItems()[0].disabled).toBe(false);
    expect(host.querySelector('button[aria-label="Déplacer CAD-1"]')).toBeNull();
    expect(host.querySelector('button[aria-label="Déplacer CAD-2"]')).not.toBeNull();
    expect(fixture.componentInstance.drops).toEqual([]);
  });

  it('keeps the chips still without dragItems', async () => {
    fixture.componentInstance.drag.set(false);
    await fixture.whenStable();
    expect(host.querySelector('button[aria-label="Déplacer CAD-1"]')).toBeNull();
    expect(listOf('ana', 'tue').disabled).toBe(true);
    expect(
      listOf('ana', 'tue')
        .getSortedItems()
        .every((item) => item.disabled),
    ).toBe(true);
  });
});
