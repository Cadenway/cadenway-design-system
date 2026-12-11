import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideCwKbdLabels } from '@cadenway/ui/components/kbd';
import { CwContextMenuTriggerFor } from '@cadenway/ui/components/context-menu';
import { CwMenu, CwMenuItem } from '@cadenway/ui/components/menu';
import { provideCwLocale } from '@cadenway/ui/core';
import { type MockInstance, vi } from 'vitest';

import { CwCellDef } from './cell/cell.directive';
import { CwCellEditorDef } from './cell-editor/cell-editor.directive';
import { CwDataTableColumn } from './data-table-column/data-table-column.component';
import { CwDataTableEmpty } from './data-table-empty/data-table-empty.directive';
import { CwDataTableGroupSelection } from './data-table-group-selection/data-table-group-selection.directive';
import { CwFooterCellDef } from './footer-cell/footer-cell.directive';
import { CwHeaderCellDef } from './header-cell/header-cell.directive';
import { CwDataTable } from './data-table.component';
import { provideCwDataTableTexts } from './data-table.providers';
import type {
  CwBulkAction,
  CwBulkActionEvent,
  CwCellEditEvent,
  CwColumnResizeEvent,
  CwDataTablePhoneLayout,
  CwDataTableSelection,
  CwDataTableTexts,
  CwGroupDef,
  CwSort,
} from './data-table.types';

/**
 * Interface Task
 *
 * @description
 * Row data used by the table fixture.
 */
interface Task {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable task identifier.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property name
   *
   * @description
   * Displayed task name.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property status
   *
   * @description
   * Task status used for grouping.
   *
   * @type {string}
   * @readonly
   */
  readonly status: string;

  /**
   * Property estimate
   *
   * @description
   * Task estimate used for numeric sorting.
   *
   * @type {number}
   * @readonly
   */
  readonly estimate: number;
  // #endregion
}

/**
 * Constant TASKS
 *
 * @description
 * Rows supplied to the table fixture.
 *
 * @type {readonly Task[]}
 */
const TASKS: readonly Task[] = [
  { id: 'CAD-482', name: 'Fix the CSV export', status: 'progress', estimate: 3 },
  { id: 'CAD-479', name: 'Lay out the Calendar view', status: 'progress', estimate: 5 },
  { id: 'CAD-471', name: 'Migrate the attachments', status: 'blocked', estimate: 8 },
  { id: 'CAD-488', name: 'Import the spaces', status: 'todo', estimate: 2 },
];

/**
 * Constant ACTIONS
 *
 * @description
 * Bulk actions supplied to the table fixture.
 *
 * @type {readonly CwBulkAction[]}
 */
const ACTIONS: readonly CwBulkAction[] = [
  { id: 'status', label: 'Status', shortcut: 'S' },
  { id: 'delete', label: 'Delete', shortcut: 'Delete', variant: 'destructive' },
];

/**
 * Component GroupSelectionHost
 *
 * @description
 * Supplies a separately controlled selection input to each group header.
 */
@Component({
  imports: [CwDataTable, CwDataTableColumn, CwDataTableGroupSelection],
  template: `
    <cw-data-table
      ariaLabel="Tasks"
      [data]="data"
      [groupBy]="groupBy()"
      [selectable]="selectable()"
    >
      @if (showSelection()) {
        <ng-template cwDataTableGroupSelection let-key>
          <input
            type="checkbox"
            [attr.aria-label]="'Select group ' + key"
            (change)="changes.set(changes() + 1)"
          />
        </ng-template>
      }
      <cw-data-table-column key="name" header="Name" />
    </cw-data-table>
  `,
})
class GroupSelectionHost {
  // #region Properties
  /**
   * Property data
   *
   * @description
   * Rows displayed by the grouped table.
   *
   * @type {readonly Task[]}
   * @readonly
   */
  public readonly data: readonly Task[] = TASKS;

  /**
   * Property groupBy
   *
   * @description
   * Grouping field under test.
   *
   * @type {WritableSignal<string | null>}
   * @readonly
   */
  public readonly groupBy: WritableSignal<string | null> = signal('status');

  /**
   * Property selectable
   *
   * @description
   * Controls whether group selection is available.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly selectable: WritableSignal<boolean> = signal(true);

  /**
   * Property showSelection
   *
   * @description
   * Controls the lifetime of the projected group selection template.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly showSelection: WritableSignal<boolean> = signal(true);

  /**
   * Property changes
   *
   * @description
   * Counts the consumer's checkbox change events.
   *
   * @type {WritableSignal<number>}
   * @readonly
   */
  public readonly changes: WritableSignal<number> = signal(0);
  // #endregion
}

/**
 * Function queued
 *
 * @description
 * Delivers a key press as incremental hydration hands it over once its `@defer` block hydrated:
 * after its browser dispatch ended, so its phase reads `Event.NONE` (0).
 *
 * @param {HTMLElement} target - Element the key was pressed on.
 * @param {string} key - Key pressed.
 * @param {number} keyCode - Legacy key code the CDK key manager reads.
 */
function queued(target: HTMLElement, key: string, keyCode: number): void {
  const event: KeyboardEvent = new KeyboardEvent('keydown', {
    key,
    keyCode,
    bubbles: true,
    cancelable: true,
  });
  Object.defineProperty(event, 'eventPhase', { value: 0 });
  target.dispatchEvent(event);
}

describe('CwDataTable group selection template', () => {
  it('projects each group key outside its independent disclosure button', async () => {
    const fixture: ComponentFixture<GroupSelectionHost> =
      TestBed.createComponent(GroupSelectionHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const checkbox: HTMLInputElement = required(
      host.querySelector<HTMLInputElement>('input[aria-label="Select group progress"]'),
    );
    const row: HTMLElement = required(checkbox.closest<HTMLElement>('tr'));
    const disclosure: HTMLButtonElement = required(
      row.querySelector<HTMLButtonElement>('button[aria-expanded]'),
    );
    expect(disclosure.contains(checkbox)).toBe(false);
    expect(disclosure.getAttribute('aria-expanded')).toBe('true');
    checkbox.focus();
    expect(document.activeElement).toBe(checkbox);
    checkbox.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    await fixture.whenStable();
    expect(disclosure.getAttribute('aria-expanded')).toBe('true');
    checkbox.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.changes()).toBe(1);
    expect(disclosure.getAttribute('aria-expanded')).toBe('true');
    disclosure.click();
    await fixture.whenStable();
    expect(disclosure.getAttribute('aria-expanded')).toBe('false');
    expect(checkbox.checked).toBe(true);
  });

  it('renders the group selection template only on selectable grouped tables', async () => {
    const fixture: ComponentFixture<GroupSelectionHost> =
      TestBed.createComponent(GroupSelectionHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(host.querySelectorAll('input[aria-label^="Select group "]').length).toBeGreaterThan(0);
    fixture.componentInstance.selectable.set(false);
    await fixture.whenStable();
    expect(host.querySelector('input[aria-label^="Select group "]')).toBeNull();
    fixture.componentInstance.selectable.set(true);
    fixture.componentInstance.groupBy.set(null);
    await fixture.whenStable();
    expect(host.querySelector('input[aria-label^="Select group "]')).toBeNull();
  });

  it('removes and restores a conditional group selection template', async () => {
    const fixture: ComponentFixture<GroupSelectionHost> =
      TestBed.createComponent(GroupSelectionHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(
      required(host.querySelector<HTMLInputElement>('input[aria-label="Select group blocked"]'))
        .tabIndex,
    ).toBe(-1);
    fixture.componentInstance.showSelection.set(false);
    await fixture.whenStable();
    expect(host.querySelector('input[aria-label="Select group blocked"]')).toBeNull();
    fixture.componentInstance.showSelection.set(true);
    await fixture.whenStable();
    expect(
      required(host.querySelector<HTMLInputElement>('input[aria-label="Select group blocked"]'))
        .tabIndex,
    ).toBe(-1);
  });
});

/**
 * Component Host
 *
 * @description
 * Hosts the table and records emitted interactions.
 */
@Component({
  imports: [CwDataTable, CwDataTableColumn, CwCellDef, CwCellEditorDef, CwDataTableEmpty],
  template: `
    <cw-data-table
      ariaLabel="Product tasks"
      [data]="data()"
      [virtual]="virtual()"
      [groupBy]="groupBy()"
      [groupLabel]="groupLabel"
      [foldMotion]="foldMotion()"
      [(page)]="page"
      [pageSize]="pageSize()"
      [loading]="loading()"
      [bulkActions]="actions"
      [editOn]="editOn()"
      [(sort)]="sort"
      [(selection)]="selection"
      [(collapsed)]="collapsed"
      [(columnWidths)]="widths"
      [(columnOrder)]="order"
      [(columnVisibility)]="visibility"
      (rowOpen)="opened.set($event)"
      (cellEdit)="edits.push($event)"
      (bulkAction)="bulk.push($event)"
      (columnResize)="resizes.push($event)"
    >
      <cw-data-table-column key="name" header="Name" sortable>
        <ng-template cwCell let-task>
          <span>{{ task.name }}</span>
        </ng-template>
        <ng-template cwCellEditor let-task let-commit="commit">
          <input
            aria-label="Task name"
            [value]="task.name"
            (keydown.enter)="commit($any($event.target).value)"
            (blur)="commitOnBlur() && commit($any($event.target).value)"
          />
        </ng-template>
      </cw-data-table-column>
      <cw-data-table-column key="status" header="Status" sortable />
      <cw-data-table-column key="estimate" header="Estimate" align="end" sortable [minWidth]="72" />
      @if (projectEmpty()) {
        <p cwDataTableEmpty>No results for “export pdf”</p>
      }
    </cw-data-table>
  `,
})
class Host {
  // #region Properties
  /**
   * Property data
   *
   * @description
   * Rows displayed by the table.
   *
   * @type {WritableSignal<readonly Task[]>}
   * @readonly
   */
  public readonly data: WritableSignal<readonly Task[]> = signal<readonly Task[]>(TASKS);

  /**
   * Property virtual
   *
   * @description
   * Enables windowed rendering in the fixture.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly virtual: WritableSignal<boolean> = signal(false);

  /**
   * Property groupBy
   *
   * @description
   * Column used for grouping.
   *
   * @type {WritableSignal<string | null>}
   * @readonly
   */
  public readonly groupBy: WritableSignal<string | null> = signal<string | null>(null);

  /**
   * Property foldMotion
   *
   * @description
   * Whether group and nested-row folds animate; on by default, as in the table.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly foldMotion: WritableSignal<boolean> = signal(true);

  /**
   * Property page
   *
   * @description
   * Current page controlled by the fixture.
   *
   * @type {WritableSignal<number | null>}
   * @readonly
   */
  public readonly page: WritableSignal<number | null> = signal<number | null>(null);

  /**
   * Property pageSize
   *
   * @description
   * Rows per page.
   *
   * @type {WritableSignal<number>}
   * @readonly
   */
  public readonly pageSize: WritableSignal<number> = signal(50);

  /**
   * Property loading
   *
   * @description
   * Whether the loading state is displayed.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly loading: WritableSignal<boolean> = signal(false);

  /**
   * Property projectEmpty
   *
   * @description
   * Whether custom empty-state content is projected.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly projectEmpty: WritableSignal<boolean> = signal(false);

  /**
   * Property sort
   *
   * @description
   * Sort criteria controlled by the fixture.
   *
   * @type {WritableSignal<readonly CwSort[]>}
   * @readonly
   */
  public readonly sort: WritableSignal<readonly CwSort[]> = signal<readonly CwSort[]>([]);

  /**
   * Property selection
   *
   * @description
   * Selected row identifiers.
   *
   * @type {WritableSignal<CwDataTableSelection>}
   * @readonly
   */
  public readonly selection: WritableSignal<CwDataTableSelection> = signal<CwDataTableSelection>(
    [],
  );

  /**
   * Property collapsed
   *
   * @description
   * Folded group identifiers.
   *
   * @type {WritableSignal<readonly string[]>}
   * @readonly
   */
  public readonly collapsed: WritableSignal<readonly string[]> = signal<readonly string[]>([]);

  /**
   * Property widths
   *
   * @description
   * Column widths controlled by the fixture.
   *
   * @type {WritableSignal<Readonly<Record<string, number>>>}
   * @readonly
   */
  public readonly widths: WritableSignal<Readonly<Record<string, number>>> = signal<
    Readonly<Record<string, number>>
  >({});

  /**
   * Property order
   *
   * @description
   * Column order controlled by the fixture.
   *
   * @type {WritableSignal<readonly string[]>}
   * @readonly
   */
  public readonly order: WritableSignal<readonly string[]> = signal<readonly string[]>([]);

  /**
   * Property visibility
   *
   * @description
   * Column visibility controlled by the fixture.
   *
   * @type {WritableSignal<Readonly<Record<string, boolean>>>}
   * @readonly
   */
  public readonly visibility: WritableSignal<Readonly<Record<string, boolean>>> = signal<
    Readonly<Record<string, boolean>>
  >({});

  /**
   * Property opened
   *
   * @description
   * Last row opened by the table.
   *
   * @type {WritableSignal<Task | null>}
   * @readonly
   */
  public readonly opened: WritableSignal<Task | null> = signal<Task | null>(null);

  /**
   * Property editOn
   *
   * @description
   * Pointer gesture that opens a cell editor.
   *
   * @type {WritableSignal<'dblclick' | 'click'>}
   * @readonly
   */
  public readonly editOn: WritableSignal<'dblclick' | 'click'> = signal<'dblclick' | 'click'>(
    'dblclick',
  );

  /**
   * Property commitOnBlur
   *
   * @description
   * Commits the editor draft as the field loses focus.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly commitOnBlur: WritableSignal<boolean> = signal(false);

  /**
   * Property edits
   *
   * @description
   * Cell edits emitted by the table.
   *
   * @type {CwCellEditEvent<Task>[]}
   * @readonly
   */
  public readonly edits: CwCellEditEvent<Task>[] = [];

  /**
   * Property bulk
   *
   * @description
   * Bulk actions emitted by the table.
   *
   * @type {CwBulkActionEvent[]}
   * @readonly
   */
  public readonly bulk: CwBulkActionEvent[] = [];

  /**
   * Property resizes
   *
   * @description
   * Column resizes emitted by the table.
   *
   * @type {CwColumnResizeEvent[]}
   * @readonly
   */
  public readonly resizes: CwColumnResizeEvent[] = [];

  /**
   * Property actions
   *
   * @description
   * Bulk actions available in the fixture.
   *
   * @type {readonly CwBulkAction[]}
   * @readonly
   */
  public readonly actions: readonly CwBulkAction[] = ACTIONS;

  /**
   * Property groupLabel
   *
   * @description
   * Formats a group label for the fixture.
   *
   * @type {(key: string) => string}
   * @readonly
   */
  public readonly groupLabel: (key: string) => string = (key: string): string =>
    ({ progress: 'In progress', blocked: 'Blocked', todo: 'To do' })[key] ?? key;
  // #endregion
}

/**
 * Function byRole
 *
 * @description
 * Finds elements with a role and optional accessible name.
 *
 * @param {HTMLElement} root - Fixture element to search.
 * @param {string} role - ARIA role to find.
 * @param {string} name - Accessible name to find, when provided.
 * @returns {HTMLElement[]} Matching elements.
 */
function byRole(root: HTMLElement, role: string, name?: string): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(`[role="${role}"]`)).filter(
    (element) =>
      name === undefined ||
      element.getAttribute('aria-label') === name ||
      element.textContent.replace(/\s+/g, ' ').trim() === name,
  );
}

/**
 * Function one
 *
 * @description
 * Finds one element by role and accessible name.
 *
 * @param {HTMLElement} root - Fixture element to search.
 * @param {string} role - ARIA role to find.
 * @param {string} name - Accessible name to find, when provided.
 * @returns {HTMLElement} Matching element.
 */
function one(root: HTMLElement, role: string, name: string): HTMLElement {
  const found: HTMLElement | undefined = byRole(root, role, name).at(0);
  if (!found) throw new Error(`No ${role} named ${name}`);
  return found;
}

/**
 * Function button
 *
 * @description
 * Finds a button by accessible name.
 *
 * @param {HTMLElement} root - Fixture element to search.
 * @param {string} name - Accessible name to find, when provided.
 * @returns {HTMLButtonElement} Matching button.
 */
function button(root: HTMLElement, name: string): HTMLButtonElement {
  const found: HTMLButtonElement | undefined = Array.from(root.querySelectorAll('button')).find(
    (element) => {
      const label: string =
        element.getAttribute('aria-label') ?? element.textContent.replace(/\s+/g, ' ');
      return label.trim().startsWith(name);
    },
  );
  if (!found) throw new Error(`No button named ${name}`);
  return found;
}

/**
 * Function dataRows
 *
 * @description
 * Finds rendered data rows.
 *
 * @param {HTMLElement} root - Fixture element to search.
 * @returns {HTMLElement[]} Rendered data row elements.
 */
function dataRows(root: HTMLElement): HTMLElement[] {
  return byRole(root, 'row').filter((row) => row.hasAttribute('aria-selected'));
}

/**
 * Function names
 *
 * @description
 * Reads displayed task names from the table.
 *
 * @param {HTMLElement} root - Fixture element to search.
 * @returns {string[]} Displayed task names.
 */
function names(root: HTMLElement): string[] {
  return dataRows(root).map((row) => byRole(row, 'gridcell')[1]?.textContent.trim() ?? '');
}

/**
 * Function required
 *
 * @description
 * Returns a value or fails the test when it is missing.
 *
 * @param {V | null | undefined} value - Value that must be present.
 * @returns {V} Non-null value.
 */
function required<V>(value: V | null | undefined): V {
  if (value === null || value === undefined) throw new Error('Missing element');
  return value;
}

/**
 * Function key
 *
 * @description
 * Dispatches a keyboard event to an element.
 *
 * @param {Element} target - Element receiving the keyboard event.
 * @param {KeyboardEventInit} init - Keyboard event options.
 * @returns {KeyboardEvent} Dispatched keyboard event.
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

describe('CwDataTable', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;
  let component: Host;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    component = fixture.componentInstance;
    host = fixture.nativeElement as HTMLElement;
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  /**
   * Function stable
   *
   * @description
   * Waits for the fixture to settle.
   * @returns {Promise<void>} Promise resolved when the fixture settles.
   */
  async function stable(): Promise<void> {
    await fixture.whenStable();
  }

  describe('rows and columns', () => {
    it('renders a named grid with a header and one row per item', () => {
      const grid: HTMLElement = one(host, 'grid', 'Product tasks');
      expect(grid.getAttribute('aria-multiselectable')).toBe('true');
      expect(grid.getAttribute('aria-rowcount')).toBe('5');
      expect(grid.getAttribute('aria-colcount')).toBe('4');
      expect(byRole(host, 'columnheader').map((th) => th.textContent.trim())).toEqual([
        '',
        'Name',
        'Status',
        'Estimate',
      ]);
      expect(names(host)).toEqual(TASKS.map((task) => task.name));
    });

    it('renders the default cell from the row value', () => {
      const [first]: HTMLElement[] = dataRows(host);
      expect(byRole(first, 'gridcell')[3].textContent.trim()).toBe('3');
    });

    it('hides a column through columnVisibility, never the first one', async () => {
      component.visibility.set({ status: false, name: false });
      await stable();
      expect(byRole(host, 'columnheader').map((th) => th.textContent.trim())).toEqual([
        '',
        'Name',
        'Estimate',
      ]);
    });

    it('follows columnOrder', async () => {
      component.order.set(['estimate', 'status']);
      await stable();
      expect(byRole(host, 'columnheader').map((th) => th.textContent.trim())).toEqual([
        '',
        'Name',
        'Estimate',
        'Status',
      ]);
    });
  });

  describe('virtual rendering', () => {
    it('windows a long list and preserves its full estimated height while scrolling', async () => {
      component.data.set(
        Array.from({ length: 2000 }, (_, index): Task => ({
          id: String(index),
          name: String(index),
          status: 'a',
          estimate: index,
        })),
      );
      component.virtual.set(true);
      await stable();
      expect(dataRows(host).length).toBeLessThan(50);
      expect(dataRows(host)[0].getAttribute('aria-rowindex')).toBe('2');
      const grid: HTMLElement = one(host, 'grid', 'Product tasks');
      const scroller: HTMLElement = required(grid.parentElement);
      Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 360 });
      Object.defineProperty(scroller, 'scrollTop', {
        configurable: true,
        writable: true,
        value: 36000,
      });
      scroller.dispatchEvent(new Event('scroll'));
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => {
          resolve();
        }),
      );
      await stable();
      const rows: HTMLElement[] = dataRows(host);
      expect(rows.length).toBeLessThan(50);
      expect(Number(rows[0].getAttribute('aria-rowindex'))).toBeGreaterThan(900);
      expect(Number(rows[0].getAttribute('aria-rowindex'))).toBeLessThan(1010);
      const spacers: HTMLElement[] = Array.from(
        grid.querySelectorAll<HTMLElement>('tbody[aria-hidden="true"] td'),
      );
      expect(spacers).toHaveLength(2);
      expect(
        spacers.reduce((sum: number, cell: HTMLElement) => sum + parseFloat(cell.style.height), 0) +
          rows.length * 36,
      ).toBe(2000 * 36);
    });

    it('keeps a rendered body cell as the tab stop after scrolling an unfocused grid', async () => {
      component.data.set(
        Array.from({ length: 2000 }, (_, index): Task => ({
          id: String(index),
          name: String(index),
          status: 'a',
          estimate: index,
        })),
      );
      component.virtual.set(true);
      await stable();
      const grid: HTMLElement = one(host, 'grid', 'Product tasks');
      const scroller: HTMLElement = required(grid.parentElement);
      Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 360 });
      Object.defineProperty(scroller, 'scrollTop', {
        configurable: true,
        writable: true,
        value: 36000,
      });
      scroller.dispatchEvent(new Event('scroll'));
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
      await stable();
      const stops: HTMLElement[] = Array.from(grid.querySelectorAll<HTMLElement>('[tabindex="0"]'));

      expect(stops).toHaveLength(1);
      expect(stops[0].getAttribute('role')).toBe('gridcell');
      expect(
        Number(stops[0].closest('[role="row"]')?.getAttribute('aria-rowindex')),
      ).toBeGreaterThan(900);
    });

    it('navigates to the last row and retains focus when scrolled away', async () => {
      component.data.set(
        Array.from({ length: 2000 }, (_, index): Task => ({
          id: String(index),
          name: String(index),
          status: 'a',
          estimate: index,
        })),
      );
      component.virtual.set(true);
      await stable();
      const scroller: HTMLElement = required(one(host, 'grid', 'Product tasks').parentElement);
      Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 360 });
      Object.defineProperty(scroller, 'scrollTop', {
        configurable: true,
        writable: true,
        value: 0,
      });
      scroller.dispatchEvent(new Event('scroll'));
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
      await stable();
      const first: HTMLElement = byRole(dataRows(host)[0], 'gridcell')[0];
      first.focus();
      key(first, { key: 'End', ctrlKey: true });
      await stable();
      expect(document.activeElement?.closest('[role="row"]')?.getAttribute('aria-rowindex')).toBe(
        '2001',
      );
      expect(scroller.scrollTop).toBeGreaterThan(0);
      const focused: Element | null = document.activeElement;
      scroller.scrollTop = 0;
      scroller.dispatchEvent(new Event('scroll'));
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
      await stable();
      expect(document.activeElement).toBe(focused);
      expect(focused?.isConnected).toBe(true);
      const spacerCells: HTMLElement[] = Array.from(
        host.querySelectorAll<HTMLElement>(
          'tr[aria-hidden="true"] td, tbody[aria-hidden="true"] td',
        ),
      );
      expect(
        spacerCells.reduce(
          (sum: number, cell: HTMLElement) => sum + parseFloat(cell.style.height),
          0,
        ) +
          dataRows(host).length * 36,
      ).toBe(2000 * 36);
    });

    it('moves and extends selection across a window edge', async () => {
      component.data.set(
        Array.from({ length: 2000 }, (_, index): Task => ({
          id: String(index),
          name: String(index),
          status: 'a',
          estimate: index,
        })),
      );
      component.virtual.set(true);
      await stable();
      const scroller: HTMLElement = required(one(host, 'grid', 'Product tasks').parentElement);
      Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 360 });
      Object.defineProperty(scroller, 'scrollTop', {
        configurable: true,
        writable: true,
        value: 0,
      });
      scroller.dispatchEvent(new Event('scroll'));
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
      await stable();
      const rows: HTMLElement[] = dataRows(host);
      const last: HTMLElement = rows[rows.length - 1];
      const index: number = Number(last.getAttribute('aria-rowindex'));
      const cell: HTMLElement = byRole(last, 'gridcell')[0];
      cell.focus();
      key(cell, { key: 'ArrowDown' });
      await stable();
      expect(document.activeElement?.closest('[role="row"]')?.getAttribute('aria-rowindex')).toBe(
        String(index + 1),
      );
      cell.focus();
      key(cell, { key: 'ArrowDown', shiftKey: true });
      await stable();
      expect(document.activeElement?.closest('[role="row"]')?.getAttribute('aria-rowindex')).toBe(
        String(index + 1),
      );
      expect(component.selection()).toEqual([String(index - 2), String(index - 1)]);
    });

    it('navigates through the selection banner as the first body tab stop', async () => {
      component.selection.set('all');
      component.virtual.set(true);
      await stable();
      const banner: HTMLElement = required(
        byRole(host, 'gridcell').find((cell) => cell.textContent.includes('All 4 tasks')),
      );
      expect(banner.tabIndex).toBe(0);
      const header: HTMLElement = byRole(host, 'columnheader')[0];
      header.focus();
      key(header, { key: 'ArrowDown' });
      await stable();
      expect(document.activeElement).toBe(banner);
      key(banner, { key: 'ArrowDown' });
      await stable();
      expect(document.activeElement?.closest('[role="row"]')).toBe(dataRows(host)[0]);
      key(required(document.activeElement), { key: 'ArrowUp' });
      await stable();
      expect(document.activeElement).toBe(banner);
      key(banner, { key: 'ArrowUp' });
      await stable();
      expect(document.activeElement).toBe(header);
    });

    it('preserves the remembered column across group headers', async () => {
      component.groupBy.set('status');
      component.virtual.set(true);
      await stable();
      const rows: HTMLElement[] = dataRows(host);
      const last: HTMLElement = byRole(rows[1], 'gridcell')[2];
      last.focus();
      key(last, { key: 'ArrowDown' });
      await stable();
      const group: HTMLElement = required(
        button(host, 'Blocked').closest<HTMLElement>('[role="gridcell"]'),
      );
      expect(document.activeElement).toBe(group);
      key(group, { key: 'ArrowDown' });
      await stable();
      expect(document.activeElement).toBe(byRole(dataRows(host)[2], 'gridcell')[2]);
      key(required(document.activeElement), { key: 'ArrowUp' });
      await stable();
      expect(document.activeElement).toBe(group);
      key(group, { key: 'ArrowDown' });
      await stable();
      expect(document.activeElement).toBe(byRole(dataRows(host)[2], 'gridcell')[2]);
    });

    it('retains the active cell after focus leaves and the window moves', async () => {
      component.data.set(
        Array.from({ length: 1000 }, (_, index): Task => ({
          id: String(index),
          name: String(index),
          status: 'a',
          estimate: index,
        })),
      );
      component.virtual.set(true);
      await stable();
      const scroller: HTMLElement = required(one(host, 'grid', 'Product tasks').parentElement);
      Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 360 });
      Object.defineProperty(scroller, 'scrollTop', {
        configurable: true,
        writable: true,
        value: 0,
      });
      const cell: HTMLElement = byRole(dataRows(host)[0], 'gridcell')[1];
      cell.focus();
      cell.blur();
      scroller.scrollTop = 18000;
      scroller.dispatchEvent(new Event('scroll'));
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
      await stable();
      expect(cell.isConnected).toBe(true);
      expect(cell.tabIndex).toBe(0);
      cell.focus();
      expect(document.activeElement).toBe(cell);
    });

    it('commits on blur and focuses the next editor after scrolling the edited row away', async () => {
      component.data.set(
        Array.from({ length: 1000 }, (_, index): Task => ({
          id: String(index),
          name: String(index),
          status: 'a',
          estimate: index,
        })),
      );
      component.virtual.set(true);
      component.commitOnBlur.set(true);
      await stable();
      const scroller: HTMLElement = required(one(host, 'grid', 'Product tasks').parentElement);
      Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 360 });
      Object.defineProperty(scroller, 'scrollTop', {
        configurable: true,
        writable: true,
        value: 0,
      });
      const cell: HTMLElement = byRole(dataRows(host)[0], 'gridcell')[1];
      cell.focus();
      key(cell, { key: 'F2' });
      await stable();
      const editor: HTMLInputElement = required(
        host.querySelector<HTMLInputElement>('input[aria-label="Task name"]'),
      );
      editor.value = 'Updated draft';
      scroller.scrollTop = 18000;
      scroller.dispatchEvent(new Event('scroll'));
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
      await stable();
      expect(editor.isConnected).toBe(true);
      key(editor, { key: 'Tab' });
      await stable();
      expect(component.edits).toEqual([
        { row: component.data()[0], key: 'name', value: 'Updated draft', previous: '0' },
      ]);
      expect(document.activeElement?.closest('[role="row"]')?.getAttribute('aria-rowindex')).toBe(
        '3',
      );
      expect(document.activeElement?.getAttribute('aria-label')).toBe('Task name');
      expect(scroller.scrollTop).toBeLessThan(100);
    });

    it('keeps separate active and editing rows with every spacer accounting for the gaps', async () => {
      component.data.set(
        Array.from({ length: 1000 }, (_, index): Task => ({
          id: String(index),
          name: String(index),
          status: 'a',
          estimate: index,
        })),
      );
      component.virtual.set(true);
      await stable();
      const scroller: HTMLElement = required(one(host, 'grid', 'Product tasks').parentElement);
      Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 360 });
      Object.defineProperty(scroller, 'scrollTop', {
        configurable: true,
        writable: true,
        value: 0,
      });
      const edited: HTMLElement = byRole(dataRows(host)[0], 'gridcell')[1];
      edited.focus();
      key(edited, { key: 'F2' });
      await stable();
      const editor: HTMLInputElement = required(
        host.querySelector<HTMLInputElement>('input[aria-label="Task name"]'),
      );
      const active: HTMLElement = byRole(dataRows(host)[10], 'gridcell')[1];
      active.focus();
      scroller.scrollTop = 18000;
      scroller.dispatchEvent(new Event('scroll'));
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
      await stable();
      expect(editor.isConnected).toBe(true);
      expect(active.isConnected).toBe(true);
      expect(document.activeElement).toBe(active);
      const spacerCells: HTMLElement[] = Array.from(
        host.querySelectorAll<HTMLElement>(
          'tr[aria-hidden="true"] td, tbody[aria-hidden="true"] td',
        ),
      );
      expect(spacerCells.length).toBeGreaterThan(3);
      expect(
        spacerCells.reduce(
          (sum: number, cell: HTMLElement) => sum + parseFloat(cell.style.height),
          0,
        ) +
          dataRows(host).length * 36,
      ).toBe(1000 * 36);
    });

    it('removes scroll listeners when virtual mode is disabled', async () => {
      component.virtual.set(true);
      await stable();
      component.virtual.set(false);
      await stable();
      const scroller: HTMLElement = required(one(host, 'grid', 'Product tasks').parentElement);
      const frame: { mockRestore: () => void } = vi.spyOn(globalThis, 'requestAnimationFrame');
      scroller.dispatchEvent(new Event('scroll'));
      expect(frame).not.toHaveBeenCalled();
      frame.mockRestore();
    });

    it('does not schedule scroll measurements while virtual mode is disabled', () => {
      const scroller: HTMLElement = required(one(host, 'grid', 'Product tasks').parentElement);
      const frame: { mockRestore: () => void } = vi.spyOn(globalThis, 'requestAnimationFrame');
      scroller.dispatchEvent(new Event('scroll'));
      expect(frame).not.toHaveBeenCalled();
      expect(dataRows(host)).toHaveLength(4);
      frame.mockRestore();
    });

    it('resets the virtual window when changing pages', async () => {
      component.data.set(
        Array.from({ length: 300 }, (_, index): Task => ({
          id: String(index),
          name: String(index),
          status: 'a',
          estimate: index,
        })),
      );
      component.page.set(1);
      component.pageSize.set(100);
      component.virtual.set(true);
      await stable();
      const scroller: HTMLElement = required(one(host, 'grid', 'Product tasks').parentElement);
      Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 360 });
      Object.defineProperty(scroller, 'scrollTop', {
        configurable: true,
        writable: true,
        value: 2000,
      });
      scroller.dispatchEvent(new Event('scroll'));
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
      await stable();
      button(host, 'Next page').click();
      await stable();
      expect(scroller.scrollTop).toBe(0);
      expect(dataRows(host)[0].getAttribute('aria-rowindex')).toBe('102');
    });

    it('disables row entry motion only in virtual mode', async () => {
      const group: HTMLElement = required(
        dataRows(host)[0].closest<HTMLElement>('[role="rowgroup"]'),
      );
      expect(group.className).toContain('animate-item-in');
      component.virtual.set(true);
      await stable();
      const virtualGroup: HTMLElement = required(
        dataRows(host)[0].closest<HTMLElement>('[role="rowgroup"]'),
      );
      expect(virtualGroup.className).not.toContain('animate-item-in');
      component.virtual.set(false);
      await stable();
      expect(
        required(dataRows(host)[0].closest<HTMLElement>('[role="rowgroup"]')).className,
      ).toContain('animate-item-in');
    });

    it('releases focus outside the grid while retaining the active row tab stop', async () => {
      component.data.set(
        Array.from({ length: 1000 }, (_, index): Task => ({
          id: String(index),
          name: String(index),
          status: 'a',
          estimate: index,
        })),
      );
      component.virtual.set(true);
      await stable();
      const scroller: HTMLElement = required(one(host, 'grid', 'Product tasks').parentElement);
      Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 360 });
      Object.defineProperty(scroller, 'scrollTop', {
        configurable: true,
        writable: true,
        value: 0,
      });
      const active: HTMLElement = byRole(dataRows(host)[0], 'gridcell')[1];
      active.focus();
      const outside: HTMLButtonElement = document.createElement('button');
      document.body.append(outside);
      outside.focus();
      scroller.scrollTop = 18000;
      scroller.dispatchEvent(new Event('scroll'));
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
      await stable();
      expect(document.activeElement).toBe(outside);
      expect(active.isConnected).toBe(true);
      expect(active.tabIndex).toBe(0);
      outside.remove();
    });

    it('measures and observes desktop rows as their projected content changes height', async () => {
      let rowHeight: number = 80;
      const heights: { mockRestore: () => void } = vi
        .spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
        .mockImplementation(function (this: HTMLElement): number {
          if (!this.hasAttribute('aria-selected')) return 0;
          return this.getAttribute('aria-rowindex') === '2' ? rowHeight : 36;
        });
      const observed: Set<Element> = new Set<Element>();
      let callback: ResizeObserverCallback | null = null;
      vi.stubGlobal(
        'ResizeObserver',
        vi.fn().mockImplementation(function (handler: ResizeObserverCallback) {
          callback = handler;
          return {
            observe: (element: Element): void => {
              observed.add(element);
            },
            unobserve: (element: Element): void => {
              observed.delete(element);
            },
            disconnect: (): void => {
              observed.clear();
            },
          };
        }),
      );
      try {
        component.data.set(
          Array.from({ length: 100 }, (_, index): Task => ({
            id: String(index),
            name: String(index),
            status: 'a',
            estimate: index,
          })),
        );
        const grid: HTMLElement = one(host, 'grid', 'Product tasks');
        const scroller: HTMLElement = required(grid.parentElement);
        Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 360 });
        component.virtual.set(true);
        await stable();
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        });
        await stable();
        const first: HTMLElement = dataRows(host)[0];
        expect(observed.has(first)).toBe(true);
        const total: () => number = (): number => {
          const spacers: HTMLElement[] = Array.from(
            grid.querySelectorAll<HTMLElement>(
              'tr[aria-hidden="true"] td, tbody[aria-hidden="true"] td',
            ),
          );
          return (
            spacers.reduce(
              (sum: number, cell: HTMLElement) => sum + parseFloat(cell.style.height),
              0,
            ) + dataRows(host).reduce((sum: number, row: HTMLElement) => sum + row.offsetHeight, 0)
          );
        };
        expect(total()).toBe(100 * 36 + 44);
        rowHeight = 120;
        required<ResizeObserverCallback>(callback)([], {} as ResizeObserver);
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        });
        await stable();
        expect(total()).toBe(100 * 36 + 84);
        Object.defineProperty(scroller, 'scrollTop', {
          configurable: true,
          writable: true,
          value: 3000,
        });
        scroller.dispatchEvent(new Event('scroll'));
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        });
        await stable();
        expect(observed.has(first)).toBe(false);
        expect(observed.has(dataRows(host)[0])).toBe(true);
        expect(
          [...observed]
            .filter((element: Element) => element.tagName === 'TR')
            .every((element: Element) => element.hasAttribute('aria-selected')),
        ).toBe(true);
        expect(total()).toBe(100 * 36 + 84);

        // New data may change rows that are not rendered: their cached heights are dropped.
        component.data.set(component.data().map((task: Task): Task => ({ ...task })));
        await stable();
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        });
        await stable();
        expect(total()).toBe(100 * 36);
      } finally {
        heights.mockRestore();
        vi.unstubAllGlobals();
      }
    });

    it('does not rebuild the desktop model when rendered rows keep their density heights', async () => {
      const heights: { mockRestore: () => void } = vi
        .spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
        .mockImplementation(function (this: HTMLElement): number {
          return this.hasAttribute('aria-selected') ? 36 : 0;
        });
      let callback: ResizeObserverCallback | null = null;
      vi.stubGlobal(
        'ResizeObserver',
        vi.fn().mockImplementation(function (handler: ResizeObserverCallback) {
          callback = handler;
          return { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() };
        }),
      );
      try {
        component.data.set(
          Array.from({ length: 100 }, (_, index): Task => ({
            id: String(index),
            name: String(index),
            status: 'a',
            estimate: index,
          })),
        );
        component.virtual.set(true);
        await stable();
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        });
        await stable();
        const lookups: { mock: { calls: unknown[][] }; mockRestore: () => void } = vi.spyOn(
          Map.prototype,
          'get',
        );
        required<ResizeObserverCallback>(callback)([], {} as ResizeObserver);
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        });
        await stable();
        const unseen: number = lookups.mock.calls.filter(
          (args: unknown[]) => args[0] === 'r:99',
        ).length;
        lookups.mockRestore();
        expect(unseen).toBe(0);
      } finally {
        heights.mockRestore();
        vi.unstubAllGlobals();
      }
    });

    it('measures mobile rows independently and anchors the viewport as heights change', async () => {
      const media: PropertyDescriptor | undefined = Object.getOwnPropertyDescriptor(
        window,
        'matchMedia',
      );
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        value: (): { matches: boolean } => ({ matches: true }),
      });
      let firstHeight: number = 40;
      let uniformHeight: boolean = false;
      const heights: { mockRestore: () => void } = vi
        .spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
        .mockImplementation(function (this: HTMLElement): number {
          if (this.getAttribute('role') !== 'row') return 0;
          if (uniformHeight) return 80;
          const index: number = Number(this.getAttribute('aria-rowindex'));
          if (index === 2) return firstHeight;
          return index >= 2 ? (index % 2 === 0 ? 40 : 60) : 0;
        });
      try {
        component.data.set(
          Array.from({ length: 1000 }, (_, index): Task => ({
            id: String(index),
            name: String(index),
            status: 'a',
            estimate: index,
          })),
        );
        const grid: HTMLElement = one(host, 'grid', 'Product tasks');
        const scroller: HTMLElement = required(grid.parentElement);
        Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 360 });
        Object.defineProperty(scroller, 'scrollTop', {
          configurable: true,
          writable: true,
          value: 0,
        });
        component.virtual.set(true);
        await stable();
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        });
        await stable();
        const total: () => number = (): number => {
          const spacers: HTMLElement[] = Array.from(
            grid.querySelectorAll<HTMLElement>(
              'tr[aria-hidden="true"] td, tbody[aria-hidden="true"] td',
            ),
          );
          return (
            spacers.reduce(
              (sum: number, cell: HTMLElement) => sum + parseFloat(cell.style.height),
              0,
            ) + dataRows(host).reduce((sum: number, row: HTMLElement) => sum + row.offsetHeight, 0)
          );
        };
        expect(total()).toBeCloseTo(1000 * ((11 * 40 + 10 * 60) / 21), 5);
        const first: HTMLElement = byRole(dataRows(host)[0], 'gridcell')[1];
        first.focus();
        scroller.scrollTop = 10000;
        scroller.dispatchEvent(new Event('scroll'));
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        });
        await stable();
        const target: HTMLElement = dataRows(host)[15];
        const position: () => number = (): number => {
          let offset: number = 0;
          for (const row of Array.from(grid.querySelectorAll<HTMLElement>('tr'))) {
            if (row === target) return offset - scroller.scrollTop;
            if (
              row.getAttribute('aria-hidden') === 'true' ||
              row.parentElement?.getAttribute('aria-hidden') === 'true'
            )
              offset += parseFloat(required(row.querySelector<HTMLElement>('td')).style.height);
            else if (row.hasAttribute('aria-selected')) offset += row.offsetHeight;
          }
          throw new Error('Anchor row missing');
        };
        const before: number = position();
        firstHeight = 80;
        scroller.dispatchEvent(new Event('scroll'));
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        });
        await stable();
        expect(position()).toBeCloseTo(before, 5);
        const beforeRows: HTMLElement[] = dataRows(host);
        let mutations: number = 0;
        const observer: MutationObserver = new MutationObserver((records) => {
          mutations += records.length;
        });
        observer.observe(grid, { childList: true, subtree: true });
        const lookups: { mock: { calls: unknown[][] }; mockRestore: () => void } = vi.spyOn(
          Map.prototype,
          'get',
        );
        scroller.dispatchEvent(new Event('scroll'));
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        });
        await stable();
        expect(observer.takeRecords()).toHaveLength(0);
        expect(mutations).toBe(0);
        expect(lookups.mock.calls.filter((args: unknown[]) => args[0] === 'r:999')).toHaveLength(0);
        lookups.mockRestore();
        expect(dataRows(host)).toEqual(beforeRows);
        observer.disconnect();
        uniformHeight = true;
        component.visibility.set({ status: false });
        await stable();
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                resolve();
              });
            });
          });
        });
        await stable();
        expect(total()).toBeCloseTo(80000, 5);
      } finally {
        heights.mockRestore();
        if (media) Object.defineProperty(window, 'matchMedia', media);
        else Reflect.deleteProperty(window, 'matchMedia');
      }
    });

    it('omits rows of collapsed groups and renders every row when disabled', async () => {
      component.data.set(
        Array.from({ length: 100 }, (_, index): Task => ({
          id: String(index),
          name: String(index),
          status: index < 50 ? 'a' : 'b',
          estimate: index,
        })),
      );
      component.groupBy.set('status');
      component.collapsed.set(['a']);
      component.virtual.set(true);
      await stable();
      expect(
        dataRows(host).every(
          (row: HTMLElement) => Number(row.textContent.trim().split(/\s+/)[0]) >= 50,
        ),
      ).toBe(true);
      expect(button(host, 'a').getAttribute('aria-expanded')).toBe('false');
      component.virtual.set(false);
      await stable();
      expect(dataRows(host)).toHaveLength(50);
      component.collapsed.set([]);
      component.groupBy.set(null);
      await stable();
      expect(dataRows(host)).toHaveLength(100);
    });
  });

  describe('sorting', () => {
    it('cycles ascending, descending, then no sort on click', async () => {
      const sortButton: () => HTMLButtonElement = (): HTMLButtonElement => button(host, 'Name');
      sortButton().click();
      await stable();
      expect(component.sort()).toEqual([{ key: 'name', dir: 'asc' }]);
      expect(
        one(host, 'columnheader', 'Name, primary sort ascending').getAttribute('aria-sort'),
      ).toBe('ascending');
      expect(names(host)[0]).toBe('Fix the CSV export');

      sortButton().click();
      await stable();
      expect(component.sort()).toEqual([{ key: 'name', dir: 'desc' }]);
      expect(names(host)[0]).toBe('Migrate the attachments');

      sortButton().click();
      await stable();
      expect(component.sort()).toEqual([]);
      expect(names(host)).toEqual(TASKS.map((task) => task.name));
    });

    it('adds a secondary criterion with Shift + click', async () => {
      button(host, 'Status').click();
      await stable();
      button(host, 'Estimate').dispatchEvent(
        new MouseEvent('click', { bubbles: true, shiftKey: true }),
      );
      await stable();
      expect(component.sort()).toEqual([
        { key: 'status', dir: 'asc' },
        { key: 'estimate', dir: 'asc' },
      ]);
      // blocked, progress (3 then 5), todo
      expect(names(host)).toEqual([
        'Migrate the attachments',
        'Fix the CSV export',
        'Lay out the Calendar view',
        'Import the spaces',
      ]);
      const estimate: HTMLElement | undefined = byRole(host, 'columnheader').find(
        (th) => th.dataset['cwCol'] === 'estimate',
      );
      expect(estimate?.hasAttribute('aria-sort')).toBe(false);
      expect(estimate?.textContent).toContain('secondary sort ascending');
    });
  });

  describe('selection', () => {
    it('ticks a row and reflects it in the header checkbox', async () => {
      one(host, 'checkbox', 'Select CAD-479').click();
      await stable();
      expect(component.selection()).toEqual(['CAD-479']);
      expect(dataRows(host)[1].getAttribute('aria-selected')).toBe('true');
      const all: HTMLElement = one(host, 'checkbox', 'Select all on this page');
      expect(all.getAttribute('aria-checked')).toBe('mixed');

      all.click();
      await stable();
      expect([...(component.selection() as string[])].sort()).toEqual(
        TASKS.map((task) => task.id).sort(),
      );
      expect(all.getAttribute('aria-checked')).toBe('true');

      all.click();
      await stable();
      expect(component.selection()).toEqual([]);
    });

    it('selects a range with Shift + click from the anchor', async () => {
      one(host, 'checkbox', 'Select CAD-482').click();
      await stable();
      one(host, 'checkbox', 'Select CAD-471').dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: true }),
      );
      await stable();
      expect(component.selection()).toEqual(['CAD-482', 'CAD-479', 'CAD-471']);
      expect(one(host, 'checkbox', 'Select CAD-471').getAttribute('aria-checked')).toBe('true');
    });
  });

  describe('grouping', () => {
    beforeEach(async () => {
      component.groupBy.set('status');
      await stable();
    });

    it('renders one group row per value with its count', () => {
      expect(button(host, 'In progress').getAttribute('aria-expanded')).toBe('true');
      expect(button(host, 'In progress').textContent).toContain('2');
      expect(button(host, 'Blocked').textContent).toContain('1');
      expect(one(host, 'grid', 'Product tasks').getAttribute('aria-rowcount')).toBe('8');
    });

    it('folds a group on click and with ArrowLeft', async () => {
      button(host, 'In progress').click();
      await stable();
      expect(component.collapsed()).toEqual(['progress']);
      expect(button(host, 'In progress').getAttribute('aria-expanded')).toBe('false');
      expect(names(host)).toEqual(['Migrate the attachments', 'Import the spaces']);

      const blockedCell: HTMLElement = required(
        button(host, 'Blocked').closest<HTMLElement>('[role="gridcell"]'),
      );
      key(blockedCell, { key: 'ArrowLeft' });
      await stable();
      expect(component.collapsed()).toEqual(['progress', 'blocked']);
    });
  });

  describe('fold motion measurements', () => {
    let boxes: MockInstance<() => DOMRect>;
    let scroller: HTMLElement;

    /**
     * Function rowReads
     *
     * @description
     * Counts the layout reads made on table rows since the last reset of the spy.
     *
     * @returns {number} Row `getBoundingClientRect` calls.
     */
    function rowReads(): number {
      return boxes.mock.contexts.filter(
        (context: unknown) => context instanceof HTMLTableRowElement,
      ).length;
    }

    /**
     * Function mountedRows
     *
     * @description
     * Counts the body rows the table currently renders.
     *
     * @returns {number} Rendered body rows.
     */
    function mountedRows(): number {
      return host.querySelectorAll('tbody tr[role="row"]').length;
    }

    /**
     * Function scrollTo
     *
     * @description
     * Scrolls the table viewport and waits for the virtual measurement frame and its render.
     *
     * @param {number} top - Scroll offset in pixels.
     * @returns {Promise<void>} Promise resolved once the table settles.
     */
    async function scrollTo(top: number): Promise<void> {
      scroller.scrollTop = top;
      scroller.dispatchEvent(new Event('scroll'));
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => {
          resolve();
        }),
      );
      await stable();
    }

    /**
     * Function nested
     *
     * @description
     * Builds a task carrying the conventional `depth` field of a flattened hierarchy.
     *
     * @param {string} id - Task identifier and name.
     * @param {number} depth - Nesting level; zero for a top-level task.
     * @returns {Task} Task with a depth field.
     */
    function nested(id: string, depth: number): Task {
      const task: Task & { readonly depth: number } = {
        id,
        name: id,
        status: 'progress',
        estimate: 1,
        depth,
      };
      return task;
    }

    /**
     * Function animateFolds
     *
     * @description
     * Lets folds animate in jsdom: rows get a 36 px box at their table position, the viewport
     * gets the fold timing tokens, and a stubbed Web Animations API keeps every effect running
     * until it is cancelled.
     *
     * @returns {() => number} Number of effects still running.
     */
    function animateFolds(): () => number {
      boxes.mockImplementation(function (this: Element): DOMRect {
        return this instanceof HTMLTableRowElement
          ? new DOMRect(0, this.rowIndex * 36, 600, 36)
          : new DOMRect();
      });
      scroller.style.setProperty('--duration-table-fold', '300ms');
      scroller.style.setProperty('--ease-snap', 'ease-out');
      let running: number = 0;
      Object.defineProperty(Element.prototype, 'animate', {
        configurable: true,
        writable: true,
        value: (): Animation => {
          running += 1;
          let cancelled: boolean = false;
          return {
            cancel: (): void => {
              if (!cancelled) running -= 1;
              cancelled = true;
            },
            finished: new Promise<Animation>(() => undefined),
          } as unknown as Animation;
        },
      });
      return (): number => running;
    }

    beforeEach(async () => {
      component.data.set(
        Array.from({ length: 200 }, (_, index): Task => ({
          id: String(index),
          name: `Task ${String(index)}`,
          status: index < 100 ? 'progress' : 'todo',
          estimate: index,
        })),
      );
      component.groupBy.set('status');
      component.virtual.set(true);
      await stable();
      scroller = required(one(host, 'grid', 'Product tasks').parentElement);
      // jsdom has no layout: give the viewport a box so fold measurements reach the rows.
      Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 360 });
      Object.defineProperty(scroller, 'scrollTop', {
        configurable: true,
        writable: true,
        value: 0,
      });
      Object.defineProperty(scroller, 'getBoundingClientRect', {
        configurable: true,
        value: (): DOMRect => new DOMRect(0, 0, 600, 360),
      });
      await scrollTo(0);
      boxes = vi.spyOn(Element.prototype, 'getBoundingClientRect');
    });

    afterEach(() => {
      boxes.mockRestore();
      Reflect.deleteProperty(Element.prototype, 'animate');
      document.documentElement.removeAttribute('data-reduced-motion');
    });

    it('reads no row geometry while the virtual window moves', async () => {
      const first: string | null = dataRows(host)[0].getAttribute('aria-rowindex');
      for (let step: number = 1; step <= 12; step += 1) await scrollTo(step * 540);
      expect(dataRows(host)[0].getAttribute('aria-rowindex')).not.toBe(first);
      expect(rowReads()).toBe(0);
    });

    it('reads each rendered row at most once before and once after a fold, then stops', async () => {
      for (const top of [540, 1080, 0]) await scrollTo(top);
      boxes.mockClear();
      const before: number = mountedRows();
      button(host, 'In progress').click();
      await stable();
      expect(component.collapsed()).toEqual(['progress']);
      expect(button(host, 'To do').getAttribute('aria-expanded')).toBe('true');
      expect(rowReads()).toBeGreaterThan(0);
      expect(rowReads()).toBeLessThanOrEqual(before + mountedRows());

      boxes.mockClear();
      for (let step: number = 1; step <= 6; step += 1) await scrollTo(step * 360);
      expect(rowReads()).toBe(0);
    });

    it('does not measure a data change that folds nothing', async () => {
      component.data.update((tasks: readonly Task[]) => [
        ...tasks,
        { id: 'new', name: 'New task', status: 'todo', estimate: 1 },
      ]);
      await stable();
      expect(rowReads()).toBe(0);
    });

    it('measures nested rows marked by row.depth appearing under a stable parent', async () => {
      component.virtual.set(false);
      component.data.set([nested('parent', 0), nested('next', 0)]);
      await stable();
      boxes.mockClear();
      component.data.set([nested('parent', 0), nested('child', 1), nested('next', 0)]);
      await stable();
      expect(rowReads()).toBeGreaterThan(0);

      boxes.mockClear();
      component.data.set([
        nested('parent', 0),
        nested('child', 1),
        nested('next', 0),
        nested('last', 0),
      ]);
      await stable();
      expect(rowReads()).toBe(0);
    });

    it('skips measurements when the application or the system asks for reduced motion', async () => {
      document.documentElement.setAttribute('data-reduced-motion', '');
      button(host, 'In progress').click();
      await stable();
      expect(component.collapsed()).toEqual(['progress']);
      expect(rowReads()).toBe(0);

      document.documentElement.removeAttribute('data-reduced-motion');
      const media: PropertyDescriptor | undefined = Object.getOwnPropertyDescriptor(
        window,
        'matchMedia',
      );
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        value: (query: string): { matches: boolean } => ({
          matches: query.includes('prefers-reduced-motion'),
        }),
      });
      try {
        button(host, 'In progress').click();
        await stable();
        expect(component.collapsed()).toEqual([]);
        expect(rowReads()).toBe(0);
      } finally {
        if (media) Object.defineProperty(window, 'matchMedia', media);
        else Reflect.deleteProperty(window, 'matchMedia');
      }
    });

    it('ends a running fold when reduced motion is requested before the next fold', async () => {
      const running: () => number = animateFolds();
      const media: PropertyDescriptor | undefined = Object.getOwnPropertyDescriptor(
        window,
        'matchMedia',
      );
      try {
        for (const prefer of [
          (): void => {
            document.documentElement.setAttribute('data-reduced-motion', '');
          },
          (): void => {
            document.documentElement.removeAttribute('data-reduced-motion');
            Object.defineProperty(window, 'matchMedia', {
              configurable: true,
              value: (query: string): { matches: boolean } => ({
                matches: query.includes('prefers-reduced-motion'),
              }),
            });
          },
        ]) {
          document.documentElement.removeAttribute('data-reduced-motion');
          if (media) Object.defineProperty(window, 'matchMedia', media);
          else Reflect.deleteProperty(window, 'matchMedia');
          button(host, 'In progress').click();
          await stable();
          expect(running()).toBeGreaterThan(0);
          expect(host.querySelector('[data-cw-fold-exit]')).not.toBeNull();

          prefer();
          boxes.mockClear();
          button(host, 'In progress').click();
          await stable();
          expect(component.collapsed()).toEqual([]);
          expect(running()).toBe(0);
          expect(host.querySelector('[data-cw-fold-exit]')).toBeNull();
          expect(rowReads()).toBe(0);
        }
      } finally {
        if (media) Object.defineProperty(window, 'matchMedia', media);
        else Reflect.deleteProperty(window, 'matchMedia');
      }
    });

    it('ends a running fold when fold motion is turned off or the table starts loading', async () => {
      const running: () => number = animateFolds();
      try {
        for (const end of [
          (): void => {
            component.foldMotion.set(false);
          },
          (): void => {
            component.loading.set(true);
          },
        ]) {
          component.foldMotion.set(true);
          component.loading.set(false);
          component.collapsed.set([]);
          await stable();
          button(host, 'In progress').click();
          await stable();
          expect(running()).toBeGreaterThan(0);
          end();
          await stable();
          expect(running()).toBe(0);
          expect(host.querySelector('[data-cw-fold-exit]')).toBeNull();
        }
      } finally {
        component.loading.set(false);
      }
    });

    it('ends a running fold when the table is destroyed', async () => {
      const running: () => number = animateFolds();
      button(host, 'In progress').click();
      await stable();
      expect(running()).toBeGreaterThan(0);
      fixture.destroy();
      expect(running()).toBe(0);
      expect(document.querySelector('[data-cw-fold-exit]')).toBeNull();
    });

    it('turns fold motion off with foldMotion set to false', async () => {
      component.foldMotion.set(false);
      await stable();
      boxes.mockClear();
      button(host, 'In progress').click();
      await stable();
      expect(component.collapsed()).toEqual(['progress']);
      expect(rowReads()).toBe(0);
    });
  });

  describe('states', () => {
    it('shows skeleton rows and aria-busy while loading', async () => {
      component.loading.set(true);
      await stable();
      expect(one(host, 'grid', 'Product tasks').getAttribute('aria-busy')).toBe('true');
      expect(dataRows(host)).toHaveLength(0);
    });

    it('shows the empty text, or the projected empty content', async () => {
      component.data.set([]);
      await stable();
      expect(one(host, 'status', 'No matching tasks')).toBeTruthy();

      component.projectEmpty.set(true);
      await stable();
      expect(host.textContent).toContain('No results for “export pdf”');
      expect(byRole(host, 'status', 'No matching tasks')).toHaveLength(0);
    });
  });

  describe('keyboard', () => {
    /**
     * Function cell
     *
     * @description
     * Finds a cell by row and column index.
     *
     * @param {number} row - Row index.
     * @param {number} column - Column index.
     * @returns {HTMLElement} Matching grid cell.
     */
    function cell(row: number, column: number): HTMLElement {
      return byRole(dataRows(host)[row], 'gridcell')[column];
    }

    it('keeps a single tab stop and moves it with the arrows', async () => {
      const tabStops: HTMLElement[] = Array.from(
        host.querySelectorAll<HTMLElement>('[tabindex="0"]'),
      );
      expect(tabStops).toHaveLength(1);
      expect(tabStops[0]).toBe(cell(0, 0));

      cell(0, 0).focus();
      key(cell(0, 0), { key: 'ArrowRight' });
      expect(document.activeElement).toBe(cell(0, 1));
      key(cell(0, 1), { key: 'ArrowDown' });
      expect(document.activeElement).toBe(cell(1, 1));
      key(cell(1, 1), { key: 'End' });
      expect(document.activeElement).toBe(cell(1, 3));
      key(cell(1, 3), { key: 'ArrowUp' });
      key(cell(0, 3), { key: 'ArrowUp' });
      expect(document.activeElement?.getAttribute('role')).toBe('columnheader');
      await stable();
      // One cell keeps the tab stop; the controls of that header cell (its resize handle) follow it with Tab.
      const cells: NodeListOf<Element> = host.querySelectorAll(
        '[role="gridcell"][tabindex="0"], [role="columnheader"][tabindex="0"]',
      );
      expect(cells).toHaveLength(1);
      expect(one(host, 'separator', 'Width of the Estimate column').tabIndex).toBe(0);
    });

    it('ticks the active row with Space and empties the selection with Escape', async () => {
      cell(2, 2).focus();
      key(cell(2, 2), { key: ' ' });
      await stable();
      expect(component.selection()).toEqual(['CAD-471']);
      key(cell(2, 2), { key: 'Escape' });
      await stable();
      expect(component.selection()).toEqual([]);
    });

    it('selects the page with Ctrl + A', async () => {
      key(cell(0, 2), { key: 'a', ctrlKey: true });
      await stable();
      expect(component.selection()).toHaveLength(4);
    });

    it('opens the row with Enter on a cell', () => {
      key(cell(1, 2), { key: 'Enter' });
      expect(component.opened()).toBe(TASKS[1]);
    });
  });

  describe('editing', () => {
    /**
     * Function nameCell
     *
     * @description
     * Finds the name cell in a row.
     *
     * @param {number} row - Row index.
     * @returns {HTMLElement} Name cell in the row.
     */
    function nameCell(row: number): HTMLElement {
      return byRole(dataRows(host)[row], 'gridcell')[1];
    }

    it('opens the editor with F2 and emits cellEdit on commit', async () => {
      key(nameCell(0), { key: 'F2' });
      await stable();
      const field: HTMLInputElement | null = host.querySelector<HTMLInputElement>(
        'input[aria-label="Task name"]',
      );
      expect(field).toBeTruthy();
      expect(nameCell(0).hasAttribute('data-editing')).toBe(true);
      expect(document.activeElement).toBe(field);

      required(field).value = 'Export to CSV';
      key(required(field), { key: 'Enter' });
      await stable();
      expect(component.edits).toEqual([
        { row: TASKS[0], key: 'name', value: 'Export to CSV', previous: TASKS[0].name },
      ]);
      expect(host.querySelector('input[aria-label="Task name"]')).toBeNull();
    });

    it('cancels with Escape', async () => {
      nameCell(1).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
      await stable();
      const field: HTMLInputElement | null = host.querySelector<HTMLInputElement>(
        'input[aria-label="Task name"]',
      );
      key(required(field), { key: 'Escape' });
      await stable();
      expect(host.querySelector('input[aria-label="Task name"]')).toBeNull();
      expect(component.edits).toEqual([]);
    });

    it('opens the editor on a single click with editOn="click" instead of opening the row', async () => {
      component.editOn.set('click');
      await stable();
      nameCell(1).dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await stable();

      expect(host.querySelector('input[aria-label="Task name"]')).toBeTruthy();
      expect(component.opened()).toBeNull();
    });

    it('opens the editor of the first cell with Enter when editOn="click"', async () => {
      component.editOn.set('click');
      await stable();
      key(nameCell(0), { key: 'Enter' });
      await stable();

      expect(host.querySelector('input[aria-label="Task name"]')).toBeTruthy();
      expect(component.opened()).toBeNull();
    });

    it('opens the row with Enter on the first cell by default', async () => {
      key(nameCell(0), { key: 'Enter' });
      await stable();

      expect(host.querySelector('input[aria-label="Task name"]')).toBeNull();
      expect(component.opened()).toBe(TASKS[0]);
    });

    it('opens the row on a single click of the first cell by default', async () => {
      nameCell(1).dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await stable();

      expect(host.querySelector('input[aria-label="Task name"]')).toBeNull();
      expect(component.opened()).toBe(TASKS[1]);
    });
  });

  describe('bulk bar', () => {
    it('appears with a selection and emits the actions', async () => {
      expect(byRole(host, 'toolbar', 'Selection actions')).toHaveLength(0);
      one(host, 'checkbox', 'Select CAD-482').click();
      one(host, 'checkbox', 'Select CAD-488').click();
      await stable();
      const bar: HTMLElement = one(host, 'toolbar', 'Selection actions');
      expect(bar.textContent).toContain('2 tasks selected');

      const status: HTMLButtonElement = button(bar, 'Status');
      expect(status.getAttribute('aria-keyshortcuts')).toBe('S');
      status.click();
      expect(component.bulk).toEqual([
        { action: 'status', ids: ['CAD-482', 'CAD-488'], trigger: status },
      ]);

      const cell: HTMLElement = byRole(dataRows(host)[0], 'gridcell')[2];
      key(cell, { key: 'Delete' });
      expect(component.bulk[1]?.action).toBe('delete');

      button(bar, 'Deselect').click();
      await stable();
      expect(component.selection()).toEqual([]);
      expect(byRole(host, 'toolbar', 'Selection actions')).toHaveLength(0);
    });

    it('leaves the focus on another control when a key queued before hydration replays', async () => {
      one(host, 'checkbox', 'Select CAD-482').click();
      await stable();
      const bar: HTMLElement = one(host, 'toolbar', 'Selection actions');
      const status: HTMLButtonElement = button(bar, 'Status');
      status.focus();
      const outside: HTMLInputElement = document.body.appendChild(document.createElement('input'));
      outside.focus();
      try {
        queued(status, 'ArrowRight', 39);
        await stable();
        expect(document.activeElement).toBe(outside);

        // While the focus is still in the group, a queued key moves it as a live one does.
        status.focus();
        queued(status, 'ArrowRight', 39);
        await stable();
        expect(document.activeElement).toBe(button(bar, 'Delete'));
      } finally {
        outside.remove();
      }
    });
  });

  describe('columns', () => {
    it('resizes a column from its handle with the arrows', async () => {
      const handle: HTMLElement = one(host, 'separator', 'Width of the Estimate column');
      expect(handle.getAttribute('aria-valuemin')).toBe('72');
      component.widths.set({ estimate: 100 });
      await stable();
      key(handle, { key: 'ArrowRight' });
      await stable();
      expect(component.widths()).toEqual({ estimate: 108 });
      key(handle, { key: 'ArrowLeft', shiftKey: true });
      await stable();
      expect(component.widths()).toEqual({ estimate: 76 });
      key(handle, { key: 'Home' });
      await stable();
      expect(component.resizes.at(-1)).toEqual({ key: 'estimate', width: 72 });
      expect(handle.getAttribute('aria-valuenow')).toBe('72');
    });

    it('moves a column with Ctrl + Shift + arrows on its header', async () => {
      const status: HTMLElement | undefined = byRole(host, 'columnheader').find(
        (th) => th.dataset['cwCol'] === 'status',
      );
      key(required(status), { key: 'ArrowRight', ctrlKey: true, shiftKey: true });
      await stable();
      expect(component.order()).toEqual(['name', 'estimate', 'status']);
    });
  });

  describe('pagination', () => {
    beforeEach(async () => {
      component.page.set(1);
      component.pageSize.set(3);
      await stable();
    });

    it('shows the page of rows, its range, and moves between pages', async () => {
      expect(dataRows(host)).toHaveLength(3);
      const nav: HTMLElement = required(
        host.querySelector<HTMLElement>('nav[aria-label="Pagination"]'),
      );
      expect(host.textContent).toContain('1–3 of 4 tasks');
      expect(host.textContent).toContain('Page 1 of 2');
      expect(button(nav, 'Previous page').disabled).toBe(true);

      button(nav, 'Next page').click();
      await stable();
      expect(component.page()).toBe(2);
      expect(names(host)).toEqual(['Import the spaces']);
      expect(host.textContent).toContain('4–4 of 4 tasks');
      expect(button(nav, 'Next page').disabled).toBe(true);
      expect(dataRows(host)[0].getAttribute('aria-rowindex')).toBe('5');
    });

    it('offers to select every matching row once the page is ticked', async () => {
      one(host, 'checkbox', 'Select all on this page').click();
      await stable();
      button(host, 'Select all 4 tasks').click();
      await stable();
      expect(component.selection()).toBe('all');
      expect(host.textContent).toContain('All 4 tasks are selected');
    });
  });
});

describe('provideCwLocale', () => {
  /**
   * Component DateTableHost
   *
   * @description
   * Supplies a date to a table column using its default cell display.
   */
  @Component({
    imports: [CwDataTable, CwDataTableColumn],
    template: `<cw-data-table ariaLabel="Due dates" [data]="rows">
      <cw-data-table-column key="due" header="Due date" />
    </cw-data-table>`,
  })
  class DateTableHost {
    // #region Properties
    /**
     * Property rows
     *
     * @description
     * Table row containing the date to format.
     *
     * @type {{ id: string; due: Date }[]}
     * @readonly
     */
    public readonly rows: { id: string; due: Date }[] = [{ id: 'a', due: new Date(2026, 10, 18) }];
    // #endregion
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideCwLocale('en-US')] });
  });

  it('formats a default date cell in English', () => {
    const fixture: ComponentFixture<DateTableHost> = TestBed.createComponent(DateTableHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(byRole(host, 'gridcell').some((cell) => cell.textContent.trim() === '11/18/2026')).toBe(
      true,
    );
  });
});

describe('provideCwDataTableTexts', () => {
  it('replaces the empty state', async () => {
    TestBed.configureTestingModule({
      providers: [provideCwDataTableTexts({ emptyText: 'No rows' })],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.componentInstance.data.set([]);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('No rows');
  });
});

describe('keyboard labels in the bulk bar', () => {
  it('uses provided keyboard names', async () => {
    TestBed.configureTestingModule({ providers: [provideCwKbdLabels({ delete: 'Delete' })] });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    one(host, 'checkbox', 'Select CAD-482').click();
    await fixture.whenStable();
    expect(one(host, 'toolbar', 'Selection actions').textContent).toContain('Delete');
  });
});

/**
 * Component ListHost
 *
 * @description
 * Hosts the list view of the mockup: declared groups, trailing add rows, a row class, a phone
 * layout and a windowed list that asks for its next page.
 */
@Component({
  imports: [CwDataTable, CwDataTableColumn, CwCellEditorDef],
  providers: [provideCwDataTableTexts({ emptyText: 'Nothing in this list' })],
  template: `
    <cw-data-table
      ariaLabel="Product list"
      [page]="null"
      [data]="data()"
      [virtual]="virtual()"
      [groupBy]="groupBy()"
      [groups]="groups()"
      [groupLabel]="groupLabel"
      [addRow]="addRow()"
      [stickyColumns]="sticky()"
      [texts]="texts()"
      [rowMotion]="rowMotion"
      [filtered]="filtered()"
      [loading]="loading()"
      [error]="error()"
      [phoneLayout]="phoneLayout()"
      [phoneColumns]="['estimate']"
      [fillHeight]="fill()"
      [(collapsed)]="collapsed"
      (rowAdd)="added.push($event)"
      (nearEnd)="nearEnds.set(nearEnds() + 1)"
    >
      <cw-data-table-column key="name" header="Name">
        <ng-template cwCellEditor><input role="textbox" aria-label="Edit name" /></ng-template>
      </cw-data-table-column>
      <cw-data-table-column key="status" header="Status">
        <ng-template cwCellEditor><input role="textbox" aria-label="Edit status" /></ng-template>
      </cw-data-table-column>
      <cw-data-table-column key="estimate" header="Estimate" align="end">
        <ng-template cwCellEditor><input role="textbox" aria-label="Edit estimate" /></ng-template>
      </cw-data-table-column>
    </cw-data-table>
  `,
})
class ListHost {
  // #region Properties
  /**
   * Property data
   *
   * @description
   * Loaded rows.
   *
   * @type {WritableSignal<readonly Task[]>}
   * @readonly
   */
  public readonly data: WritableSignal<readonly Task[]> = signal<readonly Task[]>(TASKS);

  /**
   * Property fill
   *
   * @description
   * Whether the grid stretches to its scroll area with a filler below the rows.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly fill: WritableSignal<boolean> = signal(false);

  /**
   * Property virtual
   *
   * @description
   * Enables windowed rendering.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly virtual: WritableSignal<boolean> = signal(false);

  /**
   * Property groupBy
   *
   * @description
   * Column used to group the list, or null for a flat list.
   *
   * @type {WritableSignal<string | null>}
   * @readonly
   */
  public readonly groupBy: WritableSignal<string | null> = signal<string | null>('status');

  /**
   * Property filtered
   *
   * @description
   * Whether the consumer applies a search or filter.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly filtered: WritableSignal<boolean> = signal(false);

  /**
   * Property loading
   *
   * @description
   * Whether rows are loading.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly loading: WritableSignal<boolean> = signal(false);

  /**
   * Property error
   *
   * @description
   * Error shown in place of the rows.
   *
   * @type {WritableSignal<string | null>}
   * @readonly
   */
  public readonly error: WritableSignal<string | null> = signal<string | null>(null);

  /**
   * Property groups
   *
   * @description
   * Declared groups with the counts the server knows.
   *
   * @type {WritableSignal<readonly CwGroupDef[]>}
   * @readonly
   */
  public readonly groups: WritableSignal<readonly CwGroupDef[]> = signal<readonly CwGroupDef[]>([
    { value: 'todo', label: 'To do', count: 12 },
    { value: 'progress', count: 30 },
    { value: 'review', label: 'In review' },
  ]);

  /**
   * Property addRow
   *
   * @description
   * Shows the trailing add rows.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly addRow: WritableSignal<boolean> = signal(true);

  /**
   * Property sticky
   *
   * @description
   * Number of pinned data columns.
   *
   * @type {WritableSignal<number>}
   * @readonly
   */
  public readonly sticky: WritableSignal<number> = signal(0);

  /**
   * Property texts
   *
   * @description
   * Text overrides of the table.
   *
   * @type {WritableSignal<Partial<CwDataTableTexts>>}
   * @readonly
   */
  public readonly texts: WritableSignal<Partial<CwDataTableTexts>> = signal<
    Partial<CwDataTableTexts>
  >({});

  /**
   * Property phoneLayout
   *
   * @description
   * Layout below 768 px.
   *
   * @type {WritableSignal<CwDataTablePhoneLayout>}
   * @readonly
   */
  public readonly phoneLayout: WritableSignal<CwDataTablePhoneLayout> =
    signal<CwDataTablePhoneLayout>('cards');

  /**
   * Property collapsed
   *
   * @description
   * Folded groups.
   *
   * @type {WritableSignal<readonly string[]>}
   * @readonly
   */
  public readonly collapsed: WritableSignal<readonly string[]> = signal<readonly string[]>([]);

  /**
   * Property added
   *
   * @description
   * Group values emitted by the add rows.
   *
   * @type {(string | null)[]}
   * @readonly
   */
  public readonly added: (string | null)[] = [];

  /**
   * Property nearEnds
   *
   * @description
   * Number of `nearEnd` emissions.
   *
   * @type {WritableSignal<number>}
   * @readonly
   */
  public readonly nearEnds: WritableSignal<number> = signal(0);

  /**
   * Property groupLabel
   *
   * @description
   * Labels of the undeclared status values.
   *
   * @type {(key: string) => string}
   * @readonly
   */
  public readonly groupLabel: (key: string) => string = (key: string): string =>
    ({ progress: 'In progress', blocked: 'Blocked' })[key] ?? key;

  /**
   * Property rowMotion
   *
   * @description
   * Marks the row that has just moved.
   *
   * @type {(task: Task) => 'in' | null}
   * @readonly
   */
  public readonly rowMotion: (task: Task) => 'in' | null = (task: Task): 'in' | null =>
    task.id === 'CAD-471' ? 'in' : null;
  // #endregion
}

/**
 * Function groupNames
 *
 * @description
 * Reads the group header buttons in order, label and count.
 *
 * @param {HTMLElement} root - Rendered table.
 * @returns {string[]} Group header texts.
 */
function groupNames(root: HTMLElement): string[] {
  return Array.from(
    root.querySelectorAll<HTMLElement>('[role="gridcell"] button[aria-expanded]'),
  ).map((element) =>
    Array.from(element.querySelectorAll('span'))
      .map((part) => part.textContent.trim())
      .join(' '),
  );
}

/**
 * Function addButtons
 *
 * @description
 * Finds the buttons of the trailing add rows.
 *
 * @param {HTMLElement} root - Rendered table.
 * @param {string} name - Accessible name of the buttons.
 * @returns {HTMLButtonElement[]} Add buttons in document order.
 */
function addButtons(root: HTMLElement, name: string = 'Add a task'): HTMLButtonElement[] {
  return Array.from(root.querySelectorAll('button')).filter(
    (element) => element.textContent.trim() === name,
  );
}

/**
 * Function expectSegmentLine
 *
 * @description
 * Expects a full-width cell to draw the line under the rendered row before it: its collapsed top
 * edge transparent, so that the line is not drawn twice, and a 1 px top border on its `::before`,
 * 1 px above the cell so that it lies on that edge, above the pinned cells, the cell itself not
 * clipping it.
 *
 * @param {HTMLElement} cell - Full-width cell of a virtual spacer or of the end row group.
 * @param {'' | 'md:'} prefix - Variant of the layout: none where the pinned cells stick on every width, `md:` where they stick from 768 px up.
 */
function expectSegmentLine(cell: HTMLElement, prefix: '' | 'md:'): void {
  for (const name of [
    'relative',
    'border-t',
    'border-t-transparent',
    'before:pointer-events-none',
    'before:absolute',
    'before:inset-x-0',
    'before:-top-px',
    'before:z-[2]',
    'before:border-t',
    'before:border-(--color-border)',
  ]) {
    expect(cell.classList).toContain(`${prefix}${name}`);
  }
  expect(cell.className).not.toContain('overflow-hidden');
}

describe('CwDataTable list view', () => {
  let fixture: ComponentFixture<ListHost>;
  let host: HTMLElement;
  let component: ListHost;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ListHost);
    component = fixture.componentInstance;
    host = fixture.nativeElement as HTMLElement;
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  describe('declared groups', () => {
    it('uses the same converted keys for declared values, rows and add events', async () => {
      const date: Date = new Date(2026, 10, 18);
      for (const [value, expected] of [
        [null, ''],
        [undefined, ''],
        [date, date.toLocaleDateString('en-US')],
      ] as const) {
        component.groups.set([{ value, label: 'Group' }]);
        component.data.set([
          { id: '1', name: 'Value', status: value, estimate: 1 } as unknown as Task,
        ]);
        await fixture.whenStable();
        expect(groupNames(host)).toEqual(['Group 1']);
        addButtons(host)[0].click();
        expect(component.added.at(-1)).toBe(expected);
      }
    });

    it('shows the empty state for an empty filtered grouped or flat result', async () => {
      component.data.set([]);
      component.filtered.set(true);
      await fixture.whenStable();
      expect(host.textContent).toContain('Nothing in this list');
      expect(groupNames(host)).toHaveLength(0);
      expect(addButtons(host)).toHaveLength(0);
      component.groupBy.set(null);
      await fixture.whenStable();
      expect(host.textContent).toContain('Nothing in this list');
      expect(addButtons(host)).toHaveLength(0);
    });

    it('renders the declared groups in order with their counts, empty ones included', () => {
      expect(groupNames(host)).toEqual(['To do 12', 'In progress 30', 'In review 0', 'Blocked 1']);
    });

    it('renders the declared groups instead of the empty state', async () => {
      component.data.set([]);
      await fixture.whenStable();
      expect(groupNames(host)).toEqual(['To do 12', 'In progress 30', 'In review 0']);
      expect(host.textContent).not.toContain('Nothing in this list');
    });

    it('keeps the empty state without declared groups', async () => {
      component.groups.set([]);
      component.data.set([]);
      await fixture.whenStable();
      expect(host.textContent).toContain('Nothing in this list');
    });
  });

  describe('trailing add rows', () => {
    it('creates the first row of an empty flat list', async () => {
      component.groupBy.set(null);
      component.groups.set([]);
      component.data.set([]);
      await fixture.whenStable();
      expect(addButtons(host)).toHaveLength(1);
      addButtons(host)[0].click();
      expect(component.added).toEqual([null]);
    });

    it('ends each open group with an add row, counted in the grid', async () => {
      expect(addButtons(host)).toHaveLength(4);
      // 4 rows, the header, 4 groups and 4 add rows.
      expect(one(host, 'grid', 'Product list').getAttribute('aria-rowcount')).toBe('13');
      component.collapsed.set(['review']);
      await fixture.whenStable();
      expect(addButtons(host)).toHaveLength(3);
    });

    it('emits the group value on click and on Enter or Space on its cell', () => {
      addButtons(host)[2].click();
      const cell: HTMLElement = required(
        addButtons(host)[0].closest<HTMLElement>('[role="gridcell"]'),
      );
      key(cell, { key: 'Enter' });
      key(cell, { key: ' ' });
      expect(component.added).toEqual(['review', 'todo', 'todo']);
    });

    it('draws the line under the last row of a group under a pinned column, once', async () => {
      const cellsOf: (key: string) => HTMLElement[] = (key: string): HTMLElement[] =>
        Array.from(host.querySelectorAll<HTMLElement>(`[data-cw-col="${key}"]`));
      const group: string = '[tbody[role=rowgroup]~tbody>tr>&]';
      // Without pinned columns, the add and group header cells leave the row lines to the rows,
      // and no end row group follows the last row.
      for (const cell of [...cellsOf('add'), ...cellsOf('group')]) {
        expect(cell.classList).not.toContain('before:border-t');
        expect(cell.classList).not.toContain(`${group}:before:border-t`);
      }
      expect(host.querySelector('tbody[data-cw-end]')).toBeNull();
      component.sticky.set(1);
      component.phoneLayout.set('scroll');
      await fixture.whenStable();
      // The pinned cell of a group's last row cannot draw the line under it without covering it:
      // the add row's cell draws it along its top, over a transparent edge, across every column.
      const adds: HTMLElement[] = cellsOf('add');
      expect(adds.length).toBeGreaterThan(0);
      for (const cell of adds) {
        expect(cell.classList).toContain('relative');
        expect(cell.classList).toContain('border-t-transparent');
        expect(cell.classList).toContain('before:top-0');
        expect(cell.classList).toContain('before:border-t');
      }
      // So does every group header cell after the first group.
      for (const cell of cellsOf('group')) {
        expect(cell.classList).toContain(`${group}:border-t-transparent`);
        expect(cell.classList).toContain(`${group}:before:border-t`);
      }
      // Without a footer row or filler, the line under the grid's last row is drawn by the
      // full-width cell of an end row group, hidden from assistive technologies, not by the
      // pinned cells, which keep clipping their content.
      component.addRow.set(false);
      await fixture.whenStable();
      const rows: HTMLElement[] = dataRows(host);
      for (const row of rows) {
        const name: HTMLElement = required(row.querySelector<HTMLElement>('[data-cw-col="name"]'));
        expect(name.classList).toContain('overflow-hidden');
        expect(name.classList).not.toContain('before:bottom-0');
      }
      const end: HTMLElement = required(host.querySelector<HTMLElement>('tbody[data-cw-end]'));
      expect(end.getAttribute('aria-hidden')).toBe('true');
      expect(end.querySelector('[role], [data-cw-cell], [data-cw-row]')).toBeNull();
      expect(end.previousElementSibling).toBe(required(rows.at(-1)).parentElement);
      expectSegmentLine(required(end.querySelector<HTMLElement>('td')), '');
    });
    it('takes its label from the texts', async () => {
      component.texts.set({ addRow: 'Add a member' });
      await fixture.whenStable();
      expect(addButtons(host, 'Add a member')).toHaveLength(4);
    });

    it('shows no add row unless asked', async () => {
      component.addRow.set(false);
      await fixture.whenStable();
      expect(addButtons(host)).toHaveLength(0);
    });

    it('is reached with the arrows like a single-cell row', async () => {
      const review: HTMLElement = required(
        button(host, 'In review').closest<HTMLElement>('[role="gridcell"]'),
      );
      review.focus();
      key(review, { key: 'ArrowDown' });
      await fixture.whenStable();
      const active: Element | null = document.activeElement;
      expect(active?.getAttribute('data-cw-col')).toBe('add');
      expect(active?.closest('[role="row"]')?.getAttribute('aria-rowindex')).toBe('10');
    });
  });

  describe('virtual spacers under a pinned column', () => {
    /**
     * Function scrollTo
     *
     * @description
     * Scrolls the grid's scroller, 360 px tall, and waits for the window to follow.
     *
     * @param {number} top - Scroll position, in pixels.
     */
    async function scrollTo(top: number): Promise<void> {
      const scroller: HTMLElement = required(one(host, 'grid', 'Product list').parentElement);
      Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 360 });
      Object.defineProperty(scroller, 'scrollTop', {
        configurable: true,
        writable: true,
        value: top,
      });
      scroller.dispatchEvent(new Event('scroll'));
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
      await fixture.whenStable();
    }

    beforeEach(async () => {
      component.groupBy.set(null);
      component.groups.set([]);
      component.addRow.set(false);
      component.data.set(
        Array.from({ length: 300 }, (_, index): Task => ({
          id: String(index),
          name: `Task ${String(index)}`,
          status: 'todo',
          estimate: index,
        })),
      );
      component.virtual.set(true);
      component.sticky.set(1);
      component.phoneLayout.set('scroll');
      await scrollTo(0);
    });

    it('draws the line under the rows before every spacer, and at the end of the grid', async () => {
      // The window ends before the trailing spacer, whose cell draws the line under its last row.
      const trailing: HTMLElement = required(
        Array.from(host.querySelectorAll<HTMLElement>('tbody[aria-hidden="true"]')).at(-1),
      );
      expect(trailing.style.display).toBe('');
      expect(trailing.previousElementSibling).toBe(required(dataRows(host).at(-1)).parentElement);
      expectSegmentLine(required(trailing.querySelector<HTMLElement>('td')), '');
      expect(host.querySelector('tbody[data-cw-end]')).toBeNull();

      // The last row, focused, stays rendered once the grid scrolls back to the top: the gap
      // before it draws the line under the last row of the window, and the end row group the line
      // under the retained row, the trailing spacer being empty.
      const first: HTMLElement = byRole(dataRows(host)[0], 'gridcell')[0];
      first.focus();
      key(first, { key: 'End', ctrlKey: true });
      await fixture.whenStable();
      const retained: HTMLElement = required(
        document.activeElement?.closest<HTMLElement>('[role="row"]'),
      );
      expect(retained.getAttribute('aria-rowindex')).toBe('301');
      await scrollTo(0);
      expect(retained.isConnected).toBe(true);
      const gap: HTMLElement = required(retained.previousElementSibling as HTMLElement | null);
      expect(gap.getAttribute('aria-hidden')).toBe('true');
      expect(dataRows(host).at(-2)?.nextElementSibling).toBe(gap);
      expectSegmentLine(required(gap.querySelector<HTMLElement>('td')), '');
      expect(trailing.style.display).toBe('none');
      const end: HTMLElement = required(host.querySelector<HTMLElement>('tbody[data-cw-end]'));
      expect(end.previousElementSibling).toBe(trailing);
      expectSegmentLine(required(end.querySelector<HTMLElement>('td')), '');
    });

    it('draws the spacer line from 768 px up in the card layout, none without pinned columns', async () => {
      const trailing: () => HTMLElement = (): HTMLElement =>
        required(
          required(
            Array.from(host.querySelectorAll<HTMLElement>('tbody[aria-hidden="true"]')).at(-1),
          ).querySelector<HTMLElement>('td'),
        );
      component.phoneLayout.set('cards');
      await fixture.whenStable();
      expectSegmentLine(trailing(), 'md:');
      expect(trailing().classList).not.toContain('before:-top-px');
      component.sticky.set(0);
      await fixture.whenStable();
      expect(trailing().className).not.toContain('before:');
      expect(host.querySelector('tbody[data-cw-end]')).toBeNull();
    });
  });

  it('applies the requested row entrance motion', () => {
    const moved: HTMLElement | undefined = dataRows(host).find((row) =>
      row.textContent.includes('Migrate the attachments'),
    );
    expect(moved?.classList).toContain('animate-row-in');
    expect(dataRows(host).filter((row) => row.classList.contains('animate-row-in'))).toHaveLength(
      1,
    );
  });

  describe('phone layout', () => {
    it('turns rows into cards by default', () => {
      expect(host.querySelector('thead')?.classList).toContain('max-md:hidden');
      expect(dataRows(host)[0].classList).toContain('max-md:flex');
      expect(dataRows(host)[0].parentElement?.classList).toContain('max-md:block');
    });

    it('marks the scroller flush where the fillHeight filler is hidden in phone cards or has no height left', async () => {
      const original: PropertyDescriptor | undefined = Object.getOwnPropertyDescriptor(
        window,
        'matchMedia',
      );
      let mobile: boolean = false;
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        value: () => ({ matches: mobile }),
      });
      try {
        const grid: HTMLElement = one(host, 'grid', 'Product list');
        const scroller: HTMLElement = required(grid.parentElement);
        Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 200 });
        Object.defineProperty(scroller, 'offsetHeight', { configurable: true, value: 200 });
        vi.spyOn(scroller, 'getBoundingClientRect').mockReturnValue({ top: 0 } as DOMRect);
        vi.spyOn(grid, 'getBoundingClientRect').mockReturnValue({ bottom: 200 } as DOMRect);
        component.fill.set(true);
        await fixture.whenStable();
        const filler: HTMLElement = required(
          host.querySelector<HTMLElement>('tbody[data-cw-fill]'),
        );
        let fillerHeight: number = 40;
        vi.spyOn(filler, 'getBoundingClientRect').mockImplementation(
          () => ({ height: fillerHeight }) as DOMRect,
        );
        window.dispatchEvent(new Event('resize'));
        scroller.dispatchEvent(new Event('scroll'));
        await fixture.whenStable();
        // From 768 px up the filler ends the grid without a line under it.
        expect(scroller.hasAttribute('data-cw-flush')).toBe(false);
        // Rows that fill or overflow the height leave the filler none: the last row meets the edge.
        fillerHeight = 0.5;
        scroller.dispatchEvent(new Event('scroll'));
        await fixture.whenStable();
        expect(scroller.hasAttribute('data-cw-flush')).toBe(true);
        fillerHeight = 40;
        scroller.dispatchEvent(new Event('scroll'));
        await fixture.whenStable();
        expect(scroller.hasAttribute('data-cw-flush')).toBe(false);
        // Below 768 px the cards layout hides the filler: the last card's line meets the border.
        mobile = true;
        window.dispatchEvent(new Event('resize'));
        await fixture.whenStable();
        expect(scroller.hasAttribute('data-cw-flush')).toBe(true);
        // The grid layout keeps its filler on a phone.
        component.phoneLayout.set('grid');
        await fixture.whenStable();
        expect(scroller.hasAttribute('data-cw-flush')).toBe(false);
      } finally {
        if (original) Object.defineProperty(window, 'matchMedia', original);
        else Reflect.deleteProperty(window, 'matchMedia');
      }
    });

    it('draws the pinned filler line on the last row edge without spare height, hidden only when flush', async () => {
      const grid: HTMLElement = one(host, 'grid', 'Product list');
      const scroller: HTMLElement = required(grid.parentElement);
      let offsetHeight: number = 200;
      Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 200 });
      Object.defineProperty(scroller, 'offsetHeight', {
        configurable: true,
        get: (): number => offsetHeight,
      });
      vi.spyOn(scroller, 'getBoundingClientRect').mockReturnValue({ top: 0 } as DOMRect);
      vi.spyOn(grid, 'getBoundingClientRect').mockReturnValue({ bottom: 200 } as DOMRect);
      component.addRow.set(false);
      component.sticky.set(1);
      component.phoneLayout.set('scroll');
      component.fill.set(true);
      await fixture.whenStable();
      const filler: HTMLElement = required(host.querySelector<HTMLElement>('tbody[data-cw-fill]'));
      let fillerHeight: number = 40;
      vi.spyOn(filler, 'getBoundingClientRect').mockImplementation(
        () => ({ height: fillerHeight }) as DOMRect,
      );
      const pinned: () => HTMLElement = (): HTMLElement =>
        required(filler.querySelector<HTMLElement>('td[style*="left"]'));
      const measure: () => Promise<void> = async (): Promise<void> => {
        scroller.dispatchEvent(new Event('scroll'));
        await fixture.whenStable();
      };
      // The flush mark hides the filler's line along with the rest of the last row's line.
      expect(grid.classList).toContain(
        '[[data-cw-flush]>&>tbody[data-cw-fill]>tr>td]:before:border-t-transparent',
      );
      await measure();
      // Free space under the rows: the pinned filler cell draws the line along its top.
      expect(pinned().classList).toContain('before:top-0');
      expect(pinned().classList).toContain('before:border-t');
      expect(scroller.hasAttribute('data-cw-flush')).toBe(false);
      // Rows that fill or overflow the height leave the filler none: the line moves to the edge
      // above the cell, inside the table, and the scroller is marked flush.
      fillerHeight = 0.5;
      await measure();
      expect(pinned().classList).toContain('before:-top-px');
      expect(pinned().classList).not.toContain('before:top-0');
      expect(pinned().className).not.toContain('hidden');
      expect(scroller.hasAttribute('data-cw-flush')).toBe(true);
      // A classic horizontal scrollbar keeps the last row off the border: no flush mark, and the
      // line stays under the pinned column as under the other columns.
      offsetHeight = 210;
      await measure();
      expect(scroller.hasAttribute('data-cw-flush')).toBe(false);
      expect(pinned().classList).toContain('before:-top-px');
      expect(pinned().classList).toContain('before:border-t');
      // Space again: the line is back inside the cell.
      offsetHeight = 200;
      fillerHeight = 40;
      await measure();
      expect(pinned().classList).toContain('before:top-0');
      expect(scroller.hasAttribute('data-cw-flush')).toBe(false);
      // From 768 px up in the other layouts, the line follows the same rule.
      component.phoneLayout.set('grid');
      fillerHeight = 0.5;
      await measure();
      expect(pinned().classList).toContain('md:before:-top-px');
      expect(pinned().classList).toContain('md:before:border-t');
      expect(pinned().classList).not.toContain('md:before:top-0');
    });
    for (const virtual of [false, true]) {
      it(`keeps keyboard navigation on phone-visible columns (virtual: ${String(virtual)})`, async () => {
        const original: PropertyDescriptor | undefined = Object.getOwnPropertyDescriptor(
          window,
          'matchMedia',
        );
        let mobile: boolean = false;
        Object.defineProperty(window, 'matchMedia', {
          configurable: true,
          value: () => ({ matches: mobile }),
        });
        try {
          component.virtual.set(virtual);
          component.phoneLayout.set('grid');
          window.dispatchEvent(new Event('resize'));
          await fixture.whenStable();
          const cells: HTMLElement[] = byRole(dataRows(host)[0], 'gridcell');
          cells[1].focus();
          key(cells[1], { key: 'ArrowRight' });
          await fixture.whenStable();
          expect(document.activeElement).toBe(cells[2]);
          mobile = true;
          window.dispatchEvent(new Event('resize'));
          await fixture.whenStable();
          expect(cells[2].tabIndex).toBe(-1);
          expect(document.activeElement).toBe(cells[1]);
          cells[3].focus();
          key(cells[3], { key: 'Home' });
          await fixture.whenStable();
          expect(document.activeElement).toBe(cells[0]);
          key(cells[0], { key: 'End' });
          await fixture.whenStable();
          expect(document.activeElement).toBe(cells[3]);
          key(cells[3], { key: 'ArrowLeft' });
          await fixture.whenStable();
          expect(document.activeElement).toBe(cells[1]);
          key(cells[1], { key: 'ArrowRight' });
          await fixture.whenStable();
          expect(document.activeElement).toBe(cells[3]);
          await fixture.whenStable();
          expect(cells[2].tabIndex).toBe(-1);
          expect(cells[3].tabIndex).toBe(0);
          component.phoneLayout.set('cards');
          await fixture.whenStable();
          key(cells[3], { key: 'ArrowLeft' });
          await fixture.whenStable();
          expect(document.activeElement).toBe(cells[2]);
          component.phoneLayout.set('grid');
          await fixture.whenStable();
          expect(cells[2].tabIndex).toBe(-1);
          expect(document.activeElement).toBe(cells[1]);
        } finally {
          if (original) Object.defineProperty(window, 'matchMedia', original);
          else Reflect.deleteProperty(window, 'matchMedia');
        }
      });
    }

    for (const virtual of [false, true]) {
      it(`tabs between phone-visible editors in both directions (virtual: ${String(virtual)})`, async () => {
        const original: PropertyDescriptor | undefined = Object.getOwnPropertyDescriptor(
          window,
          'matchMedia',
        );
        Object.defineProperty(window, 'matchMedia', {
          configurable: true,
          value: () => ({ matches: true }),
        });
        try {
          component.virtual.set(virtual);
          component.phoneLayout.set('grid');
          window.dispatchEvent(new Event('resize'));
          await fixture.whenStable();
          const cells: HTMLElement[] = byRole(dataRows(host)[0], 'gridcell');
          cells[1].focus();
          key(cells[1], { key: 'F2' });
          await fixture.whenStable();
          const name: HTMLElement = one(host, 'textbox', 'Edit name');
          expect(document.activeElement).toBe(name);
          key(name, { key: 'Tab' });
          await fixture.whenStable();
          const estimate: HTMLElement = one(host, 'textbox', 'Edit estimate');
          expect(document.activeElement).toBe(estimate);
          expect(byRole(host, 'textbox', 'Edit status')).toHaveLength(0);
          key(estimate, { key: 'Tab', shiftKey: true });
          await fixture.whenStable();
          expect(document.activeElement).toBe(one(host, 'textbox', 'Edit name'));
          expect(byRole(host, 'textbox', 'Edit status')).toHaveLength(0);
        } finally {
          if (original) Object.defineProperty(window, 'matchMedia', original);
          else Reflect.deleteProperty(window, 'matchMedia');
        }
      });
    }

    it('keeps a grid of the first column and the phone columns in grid mode', async () => {
      component.phoneLayout.set('grid');
      await fixture.whenStable();
      expect(host.querySelector('thead')?.classList).not.toContain('max-md:hidden');
      const [name, status, estimate]: HTMLElement[] = byRole(host, 'columnheader').slice(1);
      expect(name.classList).not.toContain('max-md:hidden');
      expect(status.classList).toContain('max-md:hidden');
      expect(estimate.classList).not.toContain('max-md:hidden');
      const row: HTMLElement = dataRows(host)[0];
      expect(row.classList).not.toContain('max-md:flex');
      expect(
        byRole(row, 'gridcell').map((cell) => cell.classList.contains('max-md:hidden')),
      ).toEqual([false, false, true, false]);
      expect(host.querySelector('table')?.classList).not.toContain('max-md:block');
    });
  });

  describe('nearEnd', () => {
    /**
     * Function scrollTo
     *
     * @description
     * Scrolls the virtual scroller and waits for its measurement frame.
     *
     * @param {number} top - Scroll offset in pixels.
     * @returns {Promise<void>} Promise resolved once the table settles.
     */
    async function scrollTo(top: number): Promise<void> {
      const scroller: HTMLElement = required(one(host, 'grid', 'Product list').parentElement);
      Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 360 });
      Object.defineProperty(scroller, 'scrollTop', {
        configurable: true,
        writable: true,
        value: top,
      });
      scroller.dispatchEvent(new Event('scroll'));
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => {
          resolve();
        }),
      );
      await fixture.whenStable();
    }

    /**
     * Function page
     *
     * @description
     * Builds loaded rows of one status.
     *
     * @param {number} length - Number of rows.
     * @returns {Task[]} Rows of the page.
     */
    function page(length: number): Task[] {
      return Array.from({ length }, (_, index): Task => ({
        id: String(index),
        name: `Task ${String(index)}`,
        status: 'todo',
        estimate: index,
      }));
    }

    beforeEach(async () => {
      component.groups.set([{ value: 'todo', label: 'To do', count: 400 }]);
      component.addRow.set(false);
      component.data.set(page(200));
      component.virtual.set(true);
      await fixture.whenStable();
    });

    it('fires once when the window nears the last loaded row, again after the next page', async () => {
      expect(component.nearEnds()).toBe(0);
      await scrollTo(200 * 36 - 600);
      expect(component.nearEnds()).toBe(1);
      await scrollTo(200 * 36 - 560);
      expect(component.nearEnds()).toBe(1);

      component.data.set(page(400));
      await fixture.whenStable();
      expect(component.nearEnds()).toBe(1);
      await scrollTo(400 * 36 - 600);
      expect(component.nearEnds()).toBe(2);
    });

    for (const state of ['loading', 'error'] as const) {
      it(`suppresses nearEnd while ${state} is active`, async () => {
        if (state === 'loading') component.loading.set(true);
        else component.error.set('Error');
        await fixture.whenStable();
        await scrollTo(200 * 36 - 600);
        expect(component.nearEnds()).toBe(0);
      });
    }

    it('stays silent outside virtual mode', async () => {
      component.virtual.set(false);
      component.data.set(page(5));
      await fixture.whenStable();
      expect(component.nearEnds()).toBe(0);
    });
  });
});

/**
 * Function sumEstimates
 *
 * @description
 * Footer aggregate of the estimate column used by the fixture.
 *
 * @param {readonly Task[]} rows - Every row of the table.
 * @returns {string} The summed estimate, as the mockup's sheet footer writes it.
 */
function sumEstimates(rows: readonly Task[]): string {
  return `Σ ${String(rows.reduce((total, row) => total + row.estimate, 0))} h`;
}

/**
 * Component FooterHost
 *
 * @description
 * Hosts a table with footer aggregates and a row context menu.
 */
@Component({
  imports: [
    CwDataTable,
    CwDataTableColumn,
    CwCellDef,
    CwFooterCellDef,
    CwMenu,
    CwMenuItem,
    CwContextMenuTriggerFor,
  ],
  template: `
    <cw-data-table
      ariaLabel="Sheet"
      [data]="data()"
      [virtual]="virtual()"
      [loading]="loading()"
      [page]="null"
      [rowContextMenu]="withMenu() ? rowMenu : null"
      [cwContextMenuTriggerFor]="backgroundMenu"
      [cwContextMenuDisabled]="!withBackground()"
      (rowOpen)="opened.set($event)"
    >
      <cw-data-table-column key="name" header="Name">
        <ng-template cwCell let-task>
          <span>{{ task.name }}</span>
          <input aria-label="Rename" />
        </ng-template>
        <ng-template cwFooterCell let-rows>{{ rows.length }} tasks</ng-template>
      </cw-data-table-column>
      <cw-data-table-column key="status" header="Status" />
      <cw-data-table-column key="estimate" header="Estimate" align="end" [footer]="sum" />
    </cw-data-table>

    <cw-menu #rowMenu ariaLabel="Row actions">
      <button cwMenuItem (triggered)="picked.set(rowMenu.data())">Open</button>
    </cw-menu>
    <cw-menu #backgroundMenu ariaLabel="Table actions">
      <button cwMenuItem>List actions</button>
    </cw-menu>
  `,
})
class FooterHost {
  // #region Properties
  /**
   * Property data
   *
   * @description
   * Rows displayed by the table.
   *
   * @type {WritableSignal<readonly Task[]>}
   * @readonly
   */
  public readonly data: WritableSignal<readonly Task[]> = signal<readonly Task[]>(TASKS);

  /**
   * Property virtual
   *
   * @description
   * Whether the table windows its rows.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly virtual: WritableSignal<boolean> = signal(false);

  /**
   * Property loading
   *
   * @description
   * Whether the table shows its loading state.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly loading: WritableSignal<boolean> = signal(false);

  /**
   * Property withMenu
   *
   * @description
   * Whether the table receives the row context menu.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly withMenu: WritableSignal<boolean> = signal(true);

  /**
   * Property withBackground
   *
   * @description
   * Enables the surrounding context menu for table background actions.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly withBackground: WritableSignal<boolean> = signal(false);

  /**
   * Property sum
   *
   * @description
   * Footer aggregate of the estimate column.
   *
   * @type {(rows: readonly Task[]) => string}
   * @readonly
   */
  public readonly sum: (rows: readonly Task[]) => string = sumEstimates;

  /**
   * Property picked
   *
   * @description
   * Row read by the menu item through the menu's data.
   *
   * @type {WritableSignal<unknown>}
   * @readonly
   */
  public readonly picked: WritableSignal<unknown> = signal<unknown>(null);

  /**
   * Property opened
   *
   * @description
   * Last row the table asked to open.
   *
   * @type {WritableSignal<Task | null>}
   * @readonly
   */
  public readonly opened: WritableSignal<Task | null> = signal<Task | null>(null);
  // #endregion
}

describe('CwDataTable footer and row context menu', () => {
  let fixture: ComponentFixture<FooterHost>;
  let host: HTMLElement;
  let component: FooterHost;

  /**
   * Function footerRow
   *
   * @description
   * Finds the footer row of the grid.
   * @returns {HTMLElement | null} The footer row, or null when it is not rendered.
   */
  function footerRow(): HTMLElement | null {
    return host.querySelector<HTMLElement>('tfoot [role="row"]');
  }

  /**
   * Function menuItem
   *
   * @description
   * Finds the row menu's item in the overlay.
   * @returns {HTMLElement | null} The menu item, or null when the menu is closed.
   */
  function menuItem(): HTMLElement | null {
    return document.querySelector<HTMLElement>('[role="menuitem"]');
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(FooterHost);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('adds a footer row with the aggregates of every row, as the last grid row', () => {
    const row: HTMLElement = required(footerRow());
    const cells: string[] = byRole(row, 'gridcell').map((cell) => cell.textContent.trim());
    // The selection column, then name, status and estimate.
    expect(cells).toEqual(['', '4 tasks', '', 'Σ 18 h']);
    const grid: HTMLElement = one(host, 'grid', 'Sheet');
    expect(row.getAttribute('aria-rowindex')).toBe(grid.getAttribute('aria-rowcount'));
    expect(grid.getAttribute('aria-rowcount')).toBe('6');
  });

  it('follows the data and hides the footer while loading or empty', async () => {
    component.data.set(TASKS.slice(0, 2));
    await fixture.whenStable();
    expect(byRole(required(footerRow()), 'gridcell')[3]?.textContent.trim()).toBe('Σ 8 h');

    component.loading.set(true);
    await fixture.whenStable();
    expect(footerRow()).toBeNull();

    component.loading.set(false);
    component.data.set([]);
    await fixture.whenStable();
    expect(footerRow()).toBeNull();
  });

  it('marks the scroller while the last row meets its bottom edge, unless a footer row ends the grid', async () => {
    const grid: HTMLElement = one(host, 'grid', 'Sheet');
    const scroller: HTMLElement = required(grid.parentElement);
    let tableBottom: number = 200;
    let scrollerHeight: number = 200;
    Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 200 });
    Object.defineProperty(scroller, 'offsetHeight', {
      configurable: true,
      get: (): number => scrollerHeight,
    });
    vi.spyOn(scroller, 'getBoundingClientRect').mockReturnValue({ top: 0 } as DOMRect);
    vi.spyOn(grid, 'getBoundingClientRect').mockImplementation(
      () => ({ bottom: tableBottom }) as DOMRect,
    );

    /**
     * Function flushAfterScroll
     *
     * @description
     * Scrolls the grid, then reads whether its scroller is marked as flush with its bottom edge.
     * @returns {Promise<boolean>} Whether the scroller carries `data-cw-flush`.
     */
    async function flushAfterScroll(): Promise<boolean> {
      scroller.dispatchEvent(new Event('scroll'));
      await fixture.whenStable();
      return scroller.hasAttribute('data-cw-flush');
    }

    // The footer row draws no line under it: nothing doubles the bottom border.
    expect(await flushAfterScroll()).toBe(false);
    component.loading.set(true);
    await fixture.whenStable();
    expect(footerRow()).toBeNull();
    expect(await flushAfterScroll()).toBe(true);
    // A collapsed table ends half a pixel into its last line.
    tableBottom = 199.5;
    expect(await flushAfterScroll()).toBe(true);
    // Free space under the rows, then scrolled away from the end.
    tableBottom = 150;
    expect(await flushAfterScroll()).toBe(false);
    tableBottom = 260;
    expect(await flushAfterScroll()).toBe(false);
    // A horizontal scrollbar lies between the rows and the bottom border.
    tableBottom = 200;
    scrollerHeight = 215;
    expect(await flushAfterScroll()).toBe(false);
    scrollerHeight = 200;
    expect(await flushAfterScroll()).toBe(true);
    component.loading.set(false);
    await fixture.whenStable();
    expect(scroller.hasAttribute('data-cw-flush')).toBe(false);
  });

  it('reaches the footer cells with the arrows', async () => {
    const last: HTMLElement = required(dataRows(host).at(-1));
    const cell: HTMLElement = required(byRole(last, 'gridcell')[3]);
    cell.focus();
    key(cell, { key: 'ArrowDown' });
    await fixture.whenStable();
    expect(document.activeElement?.textContent.trim()).toBe('Σ 18 h');
  });

  it('reaches the footer with Ctrl + End in virtual mode', async () => {
    component.virtual.set(true);
    await fixture.whenStable();
    const first: HTMLElement = required(byRole(required(dataRows(host)[0]), 'gridcell')[1]);
    first.focus();
    key(first, { key: 'End', ctrlKey: true });
    await fixture.whenStable();
    expect(document.activeElement?.closest('tfoot')).not.toBeNull();
    expect(document.activeElement?.textContent.trim()).toBe('Σ 18 h');
  });

  it('opens the row menu on a right click, with the row as its data', async () => {
    const row: HTMLElement = required(dataRows(host)[1]);
    const cell: HTMLElement = required(byRole(row, 'gridcell')[2]);
    const event: MouseEvent = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: 20,
      clientY: 20,
    });
    cell.dispatchEvent(event);
    await fixture.whenStable();

    expect(event.defaultPrevented).toBe(true);
    expect(row.dataset['contextMenu']).toBe('open');
    required(menuItem()).click();
    await fixture.whenStable();

    expect(component.picked()).toBe(TASKS[1]);
    expect(row.hasAttribute('data-context-menu')).toBe(false);
  });

  it('opens the row menu on Shift + F10 and the Menu key, on its first item', async () => {
    const cell: HTMLElement = required(byRole(required(dataRows(host)[2]), 'gridcell')[2]);
    cell.focus();
    const event: KeyboardEvent = key(cell, { key: 'F10', shiftKey: true });
    await fixture.whenStable();
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(menuItem());

    key(required(menuItem()), { key: 'Escape' });
    await fixture.whenStable();
    expect(menuItem()).toBeNull();
    expect(document.activeElement).toBe(cell);

    key(cell, { key: 'ContextMenu' });
    await fixture.whenStable();
    expect(menuItem()).not.toBeNull();
  });

  it('opens only the row menu on a long press and swallows the click that ends it', async () => {
    component.withBackground.set(true);
    await fixture.whenStable();
    const cell: HTMLElement = required(byRole(required(dataRows(host)[0]), 'gridcell')[1]);
    /**
     * Function touch
     *
     * @description
     * Dispatches a touch pointer event on the first data cell.
     *
     * @param {string} type - Pointer event type.
     */
    const touch: (type: string) => void = (type: string): void => {
      cell.dispatchEvent(
        new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'touch' }),
      );
    };

    touch('pointerdown');
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 550);
    });
    await fixture.whenStable();
    expect(byRole(document.body, 'menuitem').map((item) => item.textContent.trim())).toEqual([
      'Open',
    ]);
    touch('pointerup');
    const ending: MouseEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
    cell.dispatchEvent(ending);
    expect(ending.defaultPrevented).toBe(true);
    expect(component.opened()).toBeNull();

    // A short tap afterwards still opens the row.
    touch('pointerdown');
    touch('pointerup');
    cell.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(component.opened()).toBe(TASKS[0]);
  });

  it('cancels the touch release over the overlay and accepts the next tap', async () => {
    const cell: HTMLElement = required(byRole(required(dataRows(host)[0]), 'gridcell')[1]);
    cell.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 550);
    });
    await fixture.whenStable();
    cell.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' }));
    expect(cell.dispatchEvent(new Event('touchend', { bubbles: true, cancelable: true }))).toBe(
      false,
    );
    expect(component.picked()).toBeNull();
    required(menuItem()).click();
    expect(component.picked()).toBe(TASKS[0]);
    cell.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
    cell.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' }));
    expect(cell.dispatchEvent(new Event('touchend', { bubbles: true, cancelable: true }))).toBe(
      true,
    );
  });

  it.each(['removed', 'updated'] as const)(
    'resolves the current row after it is %s during a touch hold',
    async (change) => {
      const cell: HTMLElement = required(byRole(required(dataRows(host)[0]), 'gridcell')[1]);
      cell.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
      const updated: Task = { ...TASKS[0], name: 'Updated name' };
      component.data.set(change === 'removed' ? TASKS.slice(1) : [updated, ...TASKS.slice(1)]);
      await fixture.whenStable();
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 550);
      });
      await fixture.whenStable();
      if (change === 'removed') {
        expect(menuItem()).toBeNull();
      } else {
        required(menuItem()).click();
        expect(component.picked()).toBe(updated);
      }
    },
  );

  it('keeps the browser menu outside data rows, in an editable field and without a menu', async () => {
    const header: MouseEvent = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    required(byRole(host, 'columnheader')[1]).dispatchEvent(header);
    const footer: MouseEvent = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    required(footerRow()).dispatchEvent(footer);
    const field: MouseEvent = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    required(host.querySelector('input')).dispatchEvent(field);
    await fixture.whenStable();
    expect([header, footer, field].map((event) => event.defaultPrevented)).toEqual([
      false,
      false,
      false,
    ]);

    component.withMenu.set(false);
    await fixture.whenStable();
    const row: MouseEvent = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    required(byRole(required(dataRows(host)[0]), 'gridcell')[2]).dispatchEvent(row);
    expect(row.defaultPrevented).toBe(false);
    expect(menuItem()).toBeNull();
  });
});

/**
 * Component LateColumnHost
 *
 * @description
 * Hosts a virtual table whose columns come from a list that grows after the first rendering, each
 * with a bound `key` and a cell template, as a consumer's custom field columns do.
 */
@Component({
  imports: [CwDataTable, CwDataTableColumn, CwCellDef],
  template: `
    <cw-data-table ariaLabel="Fields" virtual [data]="data" [page]="null">
      <cw-data-table-column key="name" header="Name" headerTitle="Sort by name" />
      @for (field of fields(); track field) {
        <cw-data-table-column [key]="field" [header]="field" [headerTitle]="'Field · ' + field">
          <ng-template cwCell let-task>{{ field }}-{{ task.id }}</ng-template>
        </cw-data-table-column>
      }
    </cw-data-table>
  `,
})
class LateColumnHost {
  // #region Properties
  /**
   * Property data
   *
   * @description
   * Rows displayed by the virtual table.
   *
   * @type {readonly Task[]}
   * @readonly
   */
  public readonly data: readonly Task[] = Array.from({ length: 60 }, (_, index): Task => ({
    id: String(index),
    name: String(index),
    status: 'a',
    estimate: index,
  }));

  /**
   * Property fields
   *
   * @description
   * Keys of the columns declared after the name column.
   *
   * @type {WritableSignal<readonly string[]>}
   * @readonly
   */
  public readonly fields: WritableSignal<readonly string[]> = signal<readonly string[]>([]);
  // #endregion
}

describe('CwDataTable columns declared later', () => {
  it('renders a column added to a virtual table with a bound key, without reading it early', async () => {
    const fixture: ComponentFixture<LateColumnHost> = TestBed.createComponent(LateColumnHost);
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    fixture.autoDetectChanges();
    await fixture.whenStable();

    fixture.componentInstance.fields.set(['points', 'budget']);
    await fixture.whenStable();

    expect(byRole(host, 'columnheader').map((th) => th.textContent.trim())).toEqual([
      '',
      'Name',
      'points',
      'budget',
    ]);
    expect(byRole(required(dataRows(host)[0]), 'gridcell')[2].textContent.trim()).toBe('points-0');
  });

  it('gives each header its title', async () => {
    const fixture: ComponentFixture<LateColumnHost> = TestBed.createComponent(LateColumnHost);
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    fixture.componentInstance.fields.set(['points']);
    fixture.autoDetectChanges();
    await fixture.whenStable();

    expect(byRole(host, 'columnheader').map((th) => th.getAttribute('title'))).toEqual([
      null,
      'Sort by name',
      'Field · points',
    ]);
  });
});

/**
 * Component SheetHost
 *
 * @description
 * Hosts a table with the sheet options: cell borders, pinned columns, the scrolling phone layout
 * and header label templates.
 */
@Component({
  imports: [CwDataTable, CwDataTableColumn, CwFooterCellDef, CwHeaderCellDef],
  template: `
    <cw-data-table
      ariaLabel="Sheet"
      [data]="data"
      [page]="null"
      [cellBorders]="borders()"
      [fillHeight]="fill()"
      [bulkActions]="actions"
      [stickyColumns]="sticky()"
      [phoneLayout]="phoneLayout()"
      [selectable]="selectable()"
      [(sort)]="sort"
    >
      <cw-data-table-column key="name" header="Name" sortable [width]="240">
        <ng-template cwFooterCell let-rows>{{ rows.length }} tasks</ng-template>
      </cw-data-table-column>
      <cw-data-table-column key="status" header="Status" [width]="120" />
      <cw-data-table-column key="estimate" header="Points" sortable align="end" [width]="96">
        <ng-template cwHeaderCell let-header let-sort="sort">
          <svg aria-hidden="true" data-field-icon width="12" height="12"></svg>
          <span>{{ header }}</span>
          <span data-sort-state hidden>{{ sort ?? 'none' }}</span>
        </ng-template>
      </cw-data-table-column>
      <cw-data-table-column key="id" header="Reference" headerHidden>
        <ng-template cwHeaderCell let-header>#{{ header }}</ng-template>
      </cw-data-table-column>
    </cw-data-table>
  `,
})
class SheetHost {
  // #region Properties
  /**
   * Property data
   *
   * @description
   * Rows displayed by the table.
   *
   * @type {readonly Task[]}
   * @readonly
   */
  public readonly data: readonly Task[] = TASKS;

  /**
   * Property borders
   *
   * @description
   * Whether every cell draws its right line.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly borders: WritableSignal<boolean> = signal(false);

  /**
   * Property fill
   *
   * @description
   * Whether the grid stretches to its scroll area with a filler below the rows.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly fill: WritableSignal<boolean> = signal(false);

  /**
   * Property actions
   *
   * @description
   * Bulk actions shown while rows are selected.
   *
   * @type {readonly CwBulkAction[]}
   * @readonly
   */
  public readonly actions: readonly CwBulkAction[] = ACTIONS;

  /**
   * Property sticky
   *
   * @description
   * Number of pinned leading data columns.
   *
   * @type {WritableSignal<number>}
   * @readonly
   */
  public readonly sticky: WritableSignal<number> = signal(0);

  /**
   * Property phoneLayout
   *
   * @description
   * Layout of the table below 768 px.
   *
   * @type {WritableSignal<CwDataTablePhoneLayout>}
   * @readonly
   */
  public readonly phoneLayout: WritableSignal<CwDataTablePhoneLayout> =
    signal<CwDataTablePhoneLayout>('cards');

  /**
   * Property selectable
   *
   * @description
   * Whether the table shows its selection column.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly selectable: WritableSignal<boolean> = signal(true);

  /**
   * Property sort
   *
   * @description
   * Sort criteria bound to the table.
   *
   * @type {WritableSignal<readonly CwSort[]>}
   * @readonly
   */
  public readonly sort: WritableSignal<readonly CwSort[]> = signal<readonly CwSort[]>([]);
  // #endregion
}

describe('CwDataTable sheet options', () => {
  let fixture: ComponentFixture<SheetHost>;
  let host: HTMLElement;
  let component: SheetHost;

  /**
   * Function cellsOf
   *
   * @description
   * Reads the header, first body and footer cells of the grid, row by row.
   * @returns {HTMLElement[][]} The cells of the header row, the first data row and the footer row.
   */
  function cellsOf(): HTMLElement[][] {
    const rows: HTMLElement[] = byRole(host, 'row');
    const header: HTMLElement = required(rows.find((row) => row.closest('thead')));
    const body: HTMLElement = required(rows.find((row) => row.closest('tbody')));
    const footer: HTMLElement = required(rows.find((row) => row.closest('tfoot')));
    return [byRole(header, 'columnheader'), byRole(body, 'gridcell'), byRole(footer, 'gridcell')];
  }

  /**
   * Function rightLine
   *
   * @description
   * Reads whether a pinned cell draws its own right line (a 1 px border on its `::after` from
   * 768 px up).
   *
   * @param {HTMLElement} cell - Pinned cell to inspect.
   * @returns {boolean} Whether the cell carries a right line.
   */
  function rightLine(cell: HTMLElement): boolean {
    return cell.classList.contains('md:after:border-r');
  }

  /**
   * Function shadowLine
   *
   * @description
   * Reads whether a cell draws a line with a box shadow, which spreads over two device pixels at a
   * fractional device pixel ratio and reads thicker than the table's borders.
   *
   * @param {HTMLElement} cell - Cell to inspect.
   * @returns {boolean} Whether a class of the cell draws a shadow.
   */
  function shadowLine(cell: HTMLElement): boolean {
    return Array.from(cell.classList).some((name) => /(^|:)shadow-/.test(name));
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(SheetHost);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('keeps the default grid without lines, pinned cells or least width', async () => {
    await fixture.whenStable();
    for (const cell of cellsOf().flat()) {
      expect(cell.classList).not.toContain('border-r');
      expect(cell.classList).not.toContain('sticky');
      expect(cell.classList).not.toContain('md:sticky');
      expect(cell.style.left).toBe('');
      expect(cell.style.scrollMarginLeft).toBe('');
    }
    const table: HTMLElement = one(host, 'grid', 'Sheet');
    expect(table.style.getPropertyValue('--cw-data-table-min-width')).toBe('');
  });

  it('draws a right line on every header, body and footer cell with cellBorders', async () => {
    component.borders.set(true);
    await fixture.whenStable();
    const cells: HTMLElement[] = cellsOf().flat();
    expect(cells).toHaveLength(15);
    // The `cards` phone layout keeps its cards without lines.
    for (const cell of cells) {
      expect(cell.classList).toContain('md:border-r');
      expect(cell.classList).toContain('md:last:border-r-0');
    }
    component.phoneLayout.set('scroll');
    await fixture.whenStable();
    for (const cell of cellsOf().flat()) {
      expect(cell.classList).toContain('border-r');
      expect(cell.classList).toContain('last:border-r-0');
    }
  });

  it('pins the selection column and the leading columns in the header, body and footer', async () => {
    component.sticky.set(1);
    await fixture.whenStable();
    for (const row of cellsOf()) {
      const [select, name, status]: HTMLElement[] = row;
      expect(select.classList).toContain('md:sticky');
      expect(select.style.left).toBe('0px');
      expect(name.classList).toContain('md:sticky');
      expect(name.style.left).toBe('40px');
      // The last pinned column ends with a line, even without cellBorders, drawn by the cell
      // itself so that it moves with it.
      expect(rightLine(name)).toBe(true);
      expect(rightLine(select)).toBe(false);
      expect(status.classList).not.toContain('md:sticky');
      expect(status.style.left).toBe('');
      // A scrolled cell keeps clear of the 280 px of pinned columns when it takes focus.
      expect(status.style.scrollMarginLeft).toBe('280px');
      expect(name.style.scrollMarginLeft).toBe('');
    }
    expect(cellsOf()[1][1].classList).toContain('group-hover/row:from-hover');
    const [header, body, footer]: HTMLElement[][] = cellsOf();
    expect(header[1].classList).toContain('md:before:border-b');
    expect(body[1].classList).toContain('md:[tr:not(:first-child)>&]:before:border-t');
    expect(body[1].classList).toContain('md:[tr:not(:first-child)>&]:before:top-0');
    // The cells stay scroll containers, so a focused control overflowing its column scrolls into view.
    expect(body[1].classList).toContain('overflow-hidden');
    expect(body[2].classList).toContain('overflow-hidden');
    expect(footer[1].classList).toContain('md:before:border-t');
    // The footer row draws the line above it, so no end row group follows the last row.
    expect(host.querySelector('tbody[data-cw-end]')).toBeNull();
    expect(one(host, 'grid', 'Sheet').classList).not.toContain('md:border-separate');
    // 40 + 240 + 120 + 96 + 64 (the minimum width of the column without one).
    expect(one(host, 'grid', 'Sheet').style.getPropertyValue('--cw-data-table-min-width')).toBe(
      '560px',
    );
  });

  it('offsets each pinned column by the widths before it, without the selection column', async () => {
    component.selectable.set(false);
    component.sticky.set(2);
    await fixture.whenStable();
    const [name, status, estimate]: HTMLElement[] = cellsOf()[1];
    expect(name.style.left).toBe('0px');
    expect(status.style.left).toBe('240px');
    expect(rightLine(status)).toBe(true);
    expect(rightLine(name)).toBe(false);
    expect(estimate.style.left).toBe('');
    expect(estimate.style.scrollMarginLeft).toBe('360px');
  });

  it('draws a pinned column without a width at its minWidth, the width its offsets use', async () => {
    const cols: () => string[] = (): string[] =>
      Array.from(host.querySelectorAll('col')).map((col) => col.style.width);
    expect(cols()[4]).toBe('');
    component.sticky.set(4);
    await fixture.whenStable();
    expect(cols()).toEqual(['', '240px', '120px', '96px', '64px']);
    expect(cellsOf()[1][4].style.left).toBe('496px');
  });
  it('keeps native cell borders across pinned and scrolling columns', async () => {
    component.borders.set(true);
    component.sticky.set(1);
    await fixture.whenStable();
    expect(one(host, 'grid', 'Sheet').classList).toContain('md:border-separate');
    const [header, body, footer]: HTMLElement[][] = cellsOf();
    for (const cell of [header[0], body[0], footer[0], header[1], body[1], footer[1]]) {
      expect(cell.classList).toContain('md:border-r');
      expect(rightLine(cell)).toBe(false);
      expect(shadowLine(cell)).toBe(false);
    }
    expect(body[2].classList).toContain('md:border-r');
    component.phoneLayout.set('scroll');
    await fixture.whenStable();
    expect(one(host, 'grid', 'Sheet').classList).toContain('border-separate');
    for (const cell of cellsOf().flatMap((row) => row.slice(0, 2))) {
      expect(cell.classList).toContain('border-r');
      expect(cell.classList).not.toContain('after:border-r');
      expect(shadowLine(cell)).toBe(false);
    }
    expect(required(host.querySelector('tfoot')).classList).toContain('before:border-t');
  });
  it('keeps the whole grid on a phone with phoneLayout="scroll", pinned there too', async () => {
    const original: PropertyDescriptor | undefined = Object.getOwnPropertyDescriptor(
      window,
      'matchMedia',
    );
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: () => ({ matches: true }),
    });
    try {
      component.phoneLayout.set('scroll');
      component.sticky.set(1);
      window.dispatchEvent(new Event('resize'));
      await fixture.whenStable();
      expect(host.querySelector('thead')?.classList).not.toContain('max-md:hidden');
      const table: HTMLElement = one(host, 'grid', 'Sheet');
      expect(table.classList).not.toContain('max-md:block');
      expect(table.classList).toContain('min-w-(--cw-data-table-min-width)');
      const [header, body]: HTMLElement[][] = cellsOf();
      for (const cell of [...header, ...body])
        expect(cell.classList).not.toContain('max-md:hidden');
      expect(body[1].classList).toContain('sticky');
      expect(body[1].classList).not.toContain('md:sticky');
      // The pinned name is held to 176 px on a phone so the scrolled columns stay in view.
      expect(required(host.querySelectorAll('col')[1]).style.width).toBe('176px');
      expect(body[2].style.scrollMarginLeft).toBe('216px');
      expect(table.style.getPropertyValue('--cw-data-table-min-width')).toBe('496px');
      // Every column stays reachable with the arrows, unlike the grid layout.
      body[1].focus();
      key(body[1], { key: 'ArrowRight' });
      await fixture.whenStable();
      expect(document.activeElement).toBe(body[2]);
      key(body[2], { key: 'End' });
      await fixture.whenStable();
      expect(document.activeElement).toBe(body[4]);
    } finally {
      if (original) Object.defineProperty(window, 'matchMedia', original);
      else Reflect.deleteProperty(window, 'matchMedia');
    }
  });

  it('renders a header template inside the sort button, keeping aria-sort and the sort', async () => {
    await fixture.whenStable();
    const header: HTMLElement = required(
      byRole(host, 'columnheader').find((cell) => cell.textContent.includes('Points')),
    );
    const sortButton: HTMLButtonElement = required(header.querySelector('button'));
    expect(sortButton.querySelector('[data-field-icon]')).not.toBeNull();
    expect(sortButton.textContent).toContain('Points');
    expect(header.getAttribute('aria-sort')).toBe('none');
    expect(header.querySelector('[data-sort-state]')?.textContent).toBe('none');

    sortButton.click();
    await fixture.whenStable();
    expect(component.sort()).toEqual([{ key: 'estimate', dir: 'asc' }]);
    expect(header.getAttribute('aria-sort')).toBe('ascending');
    expect(header.querySelector('[data-sort-state]')?.textContent).toBe('asc');
  });

  it('keeps a hidden header template for assistive technologies only', async () => {
    await fixture.whenStable();
    const header: HTMLElement = required(byRole(host, 'columnheader').at(-1));
    const label: HTMLElement = required(header.querySelector<HTMLElement>('.sr-only'));
    expect(label.textContent.trim()).toBe('#Reference');
  });

  it('draws no filler without fillHeight', async () => {
    await fixture.whenStable();
    expect(host.querySelector('tbody[aria-hidden="true"]')).toBeNull();
    expect(one(host, 'grid', 'Sheet').classList).not.toContain('md:h-full');
  });

  it('stretches the grid with fillHeight, its filler hidden from assistive technologies', async () => {
    await fixture.whenStable();
    const table: HTMLElement = one(host, 'grid', 'Sheet');
    const rowCount: string | null = table.getAttribute('aria-rowcount');
    const rows: number = byRole(host, 'row').length;
    component.fill.set(true);
    component.borders.set(true);
    await fixture.whenStable();

    // In the `cards` layout the table only stretches from 768 px up.
    expect(table.classList).toContain('md:h-full');
    const filler: HTMLElement = required(
      host.querySelector<HTMLElement>('tbody[aria-hidden="true"]'),
    );
    expect(filler.classList).toContain('h-full');
    expect(filler.classList).toContain('max-md:hidden');
    // The filler sits between the last rows and the footer, outside the grid's rows and count.
    expect(filler.nextElementSibling?.tagName).toBe('TFOOT');
    expect(filler.querySelector('[role], [data-cw-cell], [data-cw-row]')).toBeNull();
    expect(byRole(host, 'row')).toHaveLength(rows);
    expect(table.getAttribute('aria-rowcount')).toBe(rowCount);
    // One empty cell per column, the selection column included, carrying its column line.
    const cells: HTMLElement[] = Array.from(filler.querySelectorAll<HTMLElement>('td'));
    expect(cells).toHaveLength(5);
    for (const cell of cells) {
      expect(cell.textContent).toBe('');
      expect(cell.classList).toContain('md:border-r');
    }

    component.phoneLayout.set('scroll');
    await fixture.whenStable();
    expect(table.classList).toContain('h-full');
    expect(filler.classList).not.toContain('max-md:hidden');
  });

  it('pins the filler cells of pinned columns, with their right line and the last row line', async () => {
    component.fill.set(true);
    component.sticky.set(1);
    await fixture.whenStable();
    const filler: HTMLElement = required(
      host.querySelector<HTMLElement>('tbody[aria-hidden="true"]'),
    );
    // Free space under the rows (see the bottom edge specs for a filler without any).
    vi.spyOn(filler, 'getBoundingClientRect').mockReturnValue({ height: 40 } as DOMRect);
    required(one(host, 'grid', 'Sheet').parentElement).dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    const [select, name, status]: HTMLElement[] = Array.from(
      filler.querySelectorAll<HTMLElement>('td'),
    );
    expect(select.classList).toContain('md:sticky');
    expect(select.style.left).toBe('0px');
    expect(rightLine(select)).toBe(false);
    expect(name.classList).toContain('md:sticky');
    expect(name.style.left).toBe('40px');
    expect(rightLine(name)).toBe(true);
    expect(shadowLine(name)).toBe(false);
    // The pinned filler cell draws the line along the last row itself, over a transparent edge.
    for (const cell of [select, name]) {
      expect(cell.classList).toContain('md:border-t-transparent');
      expect(cell.classList).toContain('md:before:top-0');
      expect(cell.classList).toContain('md:before:border-t');
    }
    expect(status.classList).not.toContain('md:before:border-t');
    expect(status.classList).not.toContain('md:sticky');
  });

  it('leaves the bulk bar spacer out of the stretched height while rows are selected', async () => {
    component.fill.set(true);
    component.phoneLayout.set('scroll');
    await fixture.whenStable();
    const table: HTMLElement = one(host, 'grid', 'Sheet');
    expect(table.classList).toContain('h-full');
    required(byRole(required(dataRows(host)[0]), 'checkbox')[0]).click();
    await fixture.whenStable();
    expect(table.classList).toContain('h-[calc(100%-3.5rem)]');
    expect(table.classList).not.toContain('h-full');
  });
});
