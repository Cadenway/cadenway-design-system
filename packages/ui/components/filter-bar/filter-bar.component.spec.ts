import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { provideCwFilterBarLabels } from './filter-bar.providers';
import { CwFilterBar } from './filter-bar.component';
import type { CwFilter, CwFilterField, CwSavedFilter } from './filter-bar.types';
import { CwFilterValueDef } from './filter-value/filter-value.directive';

/* The mockup's fields (`App.dc.html`), given as data: the bar knows none of them. */
/**
 * Constant FIELDS
 *
 * @description
 * Filter fields supplied to the test fixture.
 *
 * @type {CwFilterField[]}
 */
const FIELDS: CwFilterField[] = [
  {
    key: 'status',
    label: 'Status',
    type: 'status',
    operators: [
      { value: 'is', label: 'is' },
      { value: 'not', label: 'is not' },
    ],
    options: [
      { value: 'todo', label: 'To do' },
      { value: 'progress', label: 'In progress' },
      { value: 'blocked', label: 'Blocked' },
      { value: 'done', label: 'Done' },
    ],
  },
  {
    key: 'priority',
    label: 'Priority',
    type: 'select',
    operators: [{ value: 'is', label: 'is' }],
    options: [
      { value: 'urgent', label: 'Urgent' },
      { value: 'high', label: 'High' },
    ],
  },
  {
    key: 'people',
    label: 'Assignee',
    type: 'person',
    operators: [{ value: 'is', label: 'is' }],
    options: [
      { value: 'CM', label: 'Me' },
      { value: 'LM', label: 'Léa Martin' },
      { value: 'KB', label: 'Karim Benali' },
    ],
    manyLabel: (count) => `${String(count)} people`,
  },
  {
    key: 'due',
    label: 'Due date',
    type: 'date',
    operators: [
      { value: 'before', label: 'before' },
      { value: 'after', label: 'after' },
    ],
  },
  {
    key: 'labels',
    label: 'Label',
    type: 'select',
    operators: [
      { value: 'is', label: 'is' },
      { value: 'empty', label: 'is empty', valueless: true },
    ],
    options: [{ value: 'bug', label: 'bug' }],
  },
  {
    key: 'title',
    label: 'Title',
    type: 'text',
    operators: [{ value: 'contains', label: 'contains' }],
  },
];

/**
 * Constant SAVED
 *
 * @description
 * Saved filters available to the test fixture.
 *
 * @type {CwSavedFilter[]}
 */
const SAVED: CwSavedFilter[] = [
  {
    id: 'late',
    label: 'My overdue tasks',
    filters: [{ field: 'people', operator: 'is', value: ['CM'] }],
  },
  { id: 'review', label: 'Sprint review', filters: [] },
];

/**
 * Component Host
 *
 * @description
 * Hosts filter controls and records emitted changes for the fixture.
 */
@Component({
  imports: [CwFilterBar, CwFilterValueDef],
  template: `
    <cw-filter-bar
      [fields]="fields"
      [(filters)]="filters"
      [savedFilters]="saved()"
      [dirty]="dirty()"
      [total]="64"
      (filtersChange)="changes.push($event)"
      (saveView)="events.push('saveView')"
      (applySaved)="events.push('applySaved:' + $event.id)"
      (saveFilter)="events.push('saveFilter')"
      (manageSaved)="events.push('manageSaved')"
    >
      <ng-template cwFilterValue="title" let-filter>{{
        filter.value ? '“' + filter.value + '”' : '…'
      }}</ng-template>
    </cw-filter-bar>
  `,
})
class Host {
  // #region Properties
  /**
   * Property fields
   *
   * @description
   * Fields available to the filter bar.
   *
   * @type {CwFilterField[]}
   * @readonly
   */
  public readonly fields: CwFilterField[] = FIELDS;

  /**
   * Property filters
   *
   * @description
   * Filters currently selected in the fixture.
   *
   * @type {WritableSignal<readonly CwFilter[]>}
   * @readonly
   */
  public readonly filters: WritableSignal<readonly CwFilter[]> = signal<readonly CwFilter[]>([]);

  /**
   * Property saved
   *
   * @description
   * Saved filters currently available.
   *
   * @type {WritableSignal<readonly CwSavedFilter[]>}
   * @readonly
   */
  public readonly saved: WritableSignal<readonly CwSavedFilter[]> = signal<
    readonly CwSavedFilter[]
  >([]);

  /**
   * Property dirty
   *
   * @description
   * Whether the saved view has unsaved changes.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly dirty: WritableSignal<boolean> = signal(false);

  /**
   * Property changes
   *
   * @description
   * Filter changes emitted by the bar.
   *
   * @type {(readonly CwFilter[])[]}
   * @readonly
   */
  public readonly changes: (readonly CwFilter[])[] = [];

  /**
   * Property events
   *
   * @description
   * Actions emitted by the bar.
   *
   * @type {string[]}
   * @readonly
   */
  public readonly events: string[] = [];
  // #endregion
}

/**
 * Function key
 *
 * @description
 * Dispatches a keyboard event to a target.
 *
 * @param {Element} target - Element receiving the event.
 * @param {string} value - Keyboard key to dispatch.
 * @returns {KeyboardEvent} Dispatched keyboard event.
 */
function key(target: Element, value: string): KeyboardEvent {
  const event: KeyboardEvent = new KeyboardEvent('keydown', {
    key: value,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
}

/**
 * Function named
 *
 * @description
 * Finds an element with the given accessible name.
 *
 * @param {ParentNode} container - Parent searched for the element.
 * @param {string} selector - Selector identifying candidate elements.
 * @param {string} name - Accessible name to find.
 * @returns {HTMLElement} Matching element.
 */
function named(container: ParentNode, selector: string, name: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    container.querySelectorAll<HTMLElement>(selector),
  ).find((element) => (element.getAttribute('aria-label') ?? element.textContent.trim()) === name);
  if (!found) throw new Error(`No ${selector} named ${name}`);
  return found;
}

/**
 * Function menuNamed
 *
 * @description
 * Finds an open menu by its accessible name.
 *
 * @param {string} name - Accessible name to find.
 * @returns {HTMLElement} Matching open menu.
 */
function menuNamed(name: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    document.querySelectorAll<HTMLElement>('[role="menu"]'),
  ).find((menu) => menu.getAttribute('aria-label') === name);
  if (!found) throw new Error(`No open menu named ${name}`);
  return found;
}

describe('CwFilterBar', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;
  let component: Host;
  let announced: string[];

  beforeEach(async () => {
    announced = [];
    TestBed.configureTestingModule({
      providers: [
        {
          provide: LiveAnnouncer,
          useValue: {
            announce: (message: string) => {
              announced.push(message);
              return Promise.resolve();
            },
          },
        },
      ],
    });
    fixture = TestBed.createComponent(Host);
    component = fixture.componentInstance;
    host = fixture.nativeElement as HTMLElement;
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    fixture.destroy();
  });

  /**
   * Function withFilters
   *
   * @description
   * Sets the current filters and waits for the fixture.
   *
   * @param {readonly CwFilter[]} filters - Filters to apply to the fixture.
   * @returns {Promise<void>} Promise resolved after the fixture updates.
   */
  async function withFilters(filters: readonly CwFilter[]): Promise<void> {
    component.filters.set(filters);
    await fixture.whenStable();
  }

  /**
   * Function region
   *
   * @description
   * Finds the filter bar region.
   * @returns {HTMLElement} Filter bar region.
   */
  function region(): HTMLElement {
    const found: HTMLElement | null = host.querySelector<HTMLElement>('[role="region"]');
    if (!found) throw new Error('No region');
    return found;
  }

  it('shrinks to “Add a filter” and the total without filters', () => {
    expect(region().getAttribute('aria-label')).toBe('Active filters');
    expect(region().hasAttribute('data-empty')).toBe(true);
    expect(named(host, 'button', 'Add a filter')).toBeTruthy();
    expect(host.textContent).toContain('No filters · 64 results');
    expect(host.querySelector('[role="group"]')).toBeNull();
    expect(() => named(host, 'button', 'Clear all')).toThrow();
  });

  it('renders each filter as a segmented chip', async () => {
    await withFilters([
      { field: 'status', operator: 'is', value: ['progress', 'blocked'] },
      { field: 'people', operator: 'is', value: ['CM', 'LM', 'KB'] },
      { field: 'due', operator: 'before', value: '2026-11-30' },
      { field: 'labels', operator: 'empty', value: null },
      { field: 'title', operator: 'contains', value: 'export' },
    ]);

    const status: HTMLElement = named(host, '[role="group"]', 'Status filter');
    expect(status.textContent).toContain('Status');
    expect(named(status, 'button', 'Operator: is').getAttribute('aria-haspopup')).toBe('menu');
    expect(named(status, 'button', 'In progress, Blocked')).toBeTruthy();
    expect(named(status, 'button', 'Remove Status filter')).toBeTruthy();

    const people: HTMLElement = named(host, '[role="group"]', 'Assignee filter');
    expect(named(people, 'button', '3 people')).toBeTruthy();
    const due: HTMLElement = named(host, '[role="group"]', 'Due date filter');
    expect(named(due, 'button', 'Nov 30').getAttribute('aria-haspopup')).toBe('dialog');
    // “is empty” needs no value: operator and remove only.
    const labels: HTMLElement = named(host, '[role="group"]', 'Label filter');
    expect(labels.querySelectorAll('button')).toHaveLength(2);
    const title: HTMLElement = named(host, '[role="group"]', 'Title filter');
    expect(named(title, 'button', '“export”')).toBeTruthy();

    expect(region().hasAttribute('data-empty')).toBe(false);
    expect(named(host, 'button', 'Filter')).toBeTruthy();
  });

  it('changes the operator from its menu, dropping the value for a valueless one', async () => {
    await withFilters([{ field: 'labels', operator: 'is', value: ['bug'] }]);
    const chip: HTMLElement = named(host, '[role="group"]', 'Label filter');
    named(chip, 'button', 'Operator: is').click();
    await fixture.whenStable();

    const menu: Element | null = document.querySelector('[role="menu"]');
    const empty: HTMLElement = named(menu ?? document, '[role="menuitem"]', 'is empty');
    expect(named(menu ?? document, '[role="menuitem"]', 'is').getAttribute('aria-current')).toBe(
      'true',
    );
    empty.click();
    await fixture.whenStable();

    expect(component.filters()).toEqual([{ field: 'labels', operator: 'empty', value: null }]);
    expect(component.changes).toHaveLength(1);
    expect(named(chip, 'button', 'Operator: is empty')).toBeTruthy();
    expect(chip.querySelectorAll('button')).toHaveLength(2);
  });

  it('ticks values in a menu that stays open, in the order of the field', async () => {
    await withFilters([{ field: 'status', operator: 'is', value: ['blocked'] }]);
    const chip: HTMLElement = named(host, '[role="group"]', 'Status filter');
    const value: HTMLElement = named(chip, 'button', 'Blocked');
    value.click();
    await fixture.whenStable();

    const menu: HTMLElement = menuNamed('Status filter values');
    const progress: HTMLElement = named(menu, '[role="menuitemcheckbox"]', 'In progress');
    expect(named(menu, '[role="menuitemcheckbox"]', 'Blocked').getAttribute('aria-checked')).toBe(
      'true',
    );
    progress.click();
    await fixture.whenStable();

    expect(component.filters()[0].value).toEqual(['progress', 'blocked']);
    expect(progress.getAttribute('aria-checked')).toBe('true');
    expect(value.getAttribute('aria-expanded')).toBe('true');
    expect(value.textContent.trim()).toBe('In progress, Blocked');
  });

  it('applies a typed text on Enter', async () => {
    await withFilters([{ field: 'title', operator: 'contains', value: null }]);
    const chip: HTMLElement = named(host, '[role="group"]', 'Title filter');
    const value: HTMLElement = named(chip, 'button', '…');
    value.click();
    await fixture.whenStable();

    const field: HTMLInputElement | null = document.querySelector<HTMLInputElement>(
      'input[aria-label="Title filter values"]',
    );
    if (!field) throw new Error('No text field');
    field.value = '  export ';
    key(field, 'Enter');
    await fixture.whenStable();

    expect(component.filters()[0].value).toBe('export');
    expect(value.getAttribute('aria-expanded')).toBe('false');
  });

  it('removes a filter and moves the focus to the next chip', async () => {
    await withFilters([
      { field: 'status', operator: 'is', value: ['progress'] },
      { field: 'people', operator: 'is', value: ['CM'] },
    ]);
    const remove: HTMLElement = named(host, 'button', 'Remove Status filter');
    remove.focus();
    expect(key(remove, 'Backspace').defaultPrevented).toBe(true);
    await fixture.whenStable();

    expect(component.filters()).toEqual([{ field: 'people', operator: 'is', value: ['CM'] }]);
    expect(announced).toContain('Status filter removed');
    const people: HTMLElement = named(host, '[role="group"]', 'Assignee filter');
    expect(document.activeElement).toBe(named(people, 'button', 'Operator: is'));

    named(host, 'button', 'Remove Assignee filter').click();
    await fixture.whenStable();
    expect(component.filters()).toEqual([]);
    expect(document.activeElement).toBe(named(host, 'button', 'Add a filter'));
  });

  it('adds a filter from the menu of the fields and opens its values', async () => {
    named(host, 'button', 'Add a filter').click();
    await fixture.whenStable();

    const fields: HTMLElement = menuNamed('Fields');
    named(fields, '[role="menuitem"]', 'Priority').click();
    await fixture.whenStable();

    expect(component.filters()).toEqual([{ field: 'priority', operator: 'is', value: null }]);
    expect(announced).toContain('Priority filter added');
    const chip: HTMLElement = named(host, '[role="group"]', 'Priority filter');
    expect(named(chip, 'button', 'Choose…').getAttribute('aria-expanded')).toBe('true');
    expect(menuNamed('Priority filter values')).toBeTruthy();
  });

  it('clears every filter and saves the modified view', async () => {
    await withFilters([{ field: 'status', operator: 'is', value: ['progress'] }]);
    expect(() => named(host, 'button', 'Save view')).toThrow();
    component.dirty.set(true);
    await fixture.whenStable();
    expect(region().hasAttribute('data-dirty')).toBe(true);

    named(host, 'button', 'Save view').click();
    expect(component.events).toEqual(['saveView']);

    named(host, 'button', 'Clear all').click();
    await fixture.whenStable();
    expect(component.filters()).toEqual([]);
    expect(announced).toContain('Filters cleared');
  });

  it('lists the saved filters, checks the applied one and applies another', async () => {
    component.saved.set(SAVED);
    await withFilters([{ field: 'people', operator: 'is', value: ['CM'] }]);

    const button: HTMLElement = named(host, 'button', 'My overdue tasks');
    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    button.click();
    await fixture.whenStable();

    const menu: HTMLElement = menuNamed('Saved filters');
    expect(menu.textContent).toContain('My filters');
    expect(named(menu, '[role="menuitem"]', 'My overdue tasks').getAttribute('aria-current')).toBe(
      'true',
    );
    named(menu, '[role="menuitem"]', 'Sprint review').click();
    await fixture.whenStable();

    expect(component.filters()).toEqual([]);
    expect(component.events).toEqual(['applySaved:review']);
    expect(named(host, 'button', 'Sprint review')).toBeTruthy();

    named(host, 'button', 'Sprint review').click();
    await fixture.whenStable();
    named(menuNamed('Saved filters'), '[role="menuitem"]', 'Manage filters').click();
    expect(component.events).toEqual(['applySaved:review', 'manageSaved']);
  });
});

describe('provideCwFilterBarLabels', () => {
  it('renders the provided text', async () => {
    TestBed.configureTestingModule({
      providers: [provideCwFilterBarLabels({ region: 'Active filters' })],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[role="region"]')?.getAttribute('aria-label')).toBe(
      'Active filters',
    );
  });
});
