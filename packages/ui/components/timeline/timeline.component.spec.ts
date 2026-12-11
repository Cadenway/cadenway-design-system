import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Component, signal, viewChild, type Signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideCwLocale } from '@cadenway/ui/core';

import { provideCwTimelineLabels } from './timeline.providers';
import { CwTimeline } from './timeline.component';
import { CwTimelineBarLabelDef } from './timeline-bar-label/timeline-bar-label.directive';
import { CwTimelineNameDef } from './timeline-name/timeline-name.directive';
import type {
  CwDependency,
  CwMilestone,
  CwTimelineConflict,
  CwTimelineGroup,
  CwTimelineItem,
  CwTimelineItemChange,
  CwTimelineRange,
  CwTimelineScale,
  CwTimelineSchedule,
} from './timeline.types';

/**
 * Function day
 *
 * @description
 * Creates a local November 2026 date for the fixture.
 *
 * @param {number} date - Day of November 2026.
 *
 * @returns {Date} Local fixture date.
 */
function day(date: number): Date {
  return new Date(2026, 10, date);
}

/**
 * Constant GROUPS
 *
 * @description
 * Groups used in the timeline fixture.
 *
 * @type {CwTimelineGroup[]}
 */
const GROUPS: CwTimelineGroup[] = [{ id: 's14', label: 'Sprint 14' }];

/**
 * Constant ITEMS
 *
 * @description
 * Dated and undated timeline fixture items.
 *
 * @type {CwTimelineItem[]}
 */
const ITEMS: CwTimelineItem[] = [
  {
    id: 'csv',
    name: 'Fix the CSV export',
    status: 'progress',
    progress: 40,
    start: day(10),
    end: day(13),
    group: 's14',
  },
  {
    id: 's3',
    name: 'Migrate to S3',
    status: 'blocked',
    progress: 30,
    start: day(9),
    end: day(11),
    group: 's14',
  },
  {
    id: 'import',
    name: 'Import spaces',
    status: 'todo',
    progress: 0,
    start: day(16),
    end: day(18),
    group: 's14',
  },
  { id: 'shortcuts', name: 'List shortcuts', status: 'todo', group: 's14' },
];

/**
 * Constant DEPENDENCIES
 *
 * @description
 * Finish-to-start links used in the fixture.
 *
 * @type {CwDependency[]}
 */
const DEPENDENCIES: CwDependency[] = [{ from: 'csv', to: 'import' }];

/**
 * Constant MILESTONES
 *
 * @description
 * Milestones used in the fixture.
 *
 * @type {CwMilestone[]}
 */
const MILESTONES: CwMilestone[] = [
  { id: 'review', label: 'Sprint review', date: day(20), group: 's14' },
];

/**
 * Class Host
 *
 * @description
 * Hosts a controlled timeline and records emitted changes.
 */
@Component({
  imports: [CwTimeline],
  template: `
    <cw-timeline
      ariaLabel="Product timeline"
      [items]="items()"
      [groups]="groups()"
      [dependencies]="dependencies()"
      [milestones]="milestones"
      [today]="today"
      [(scale)]="scale"
      [(zoom)]="zoom"
      [(range)]="range"
      [(selection)]="selection"
      [(collapsedGroups)]="collapsed"
      (itemChange)="apply($event)"
      (schedule)="scheduled.push($event)"
      (conflict)="conflicts.push($event)"
      (open)="opened.push($event.id)"
    />
  `,
})
class Host {
  // #region Properties
  /**
   * Property items
   * @readonly
   *
   * @description
   * Items displayed and updated by the fixture.
   *
   * @type {WritableSignal<readonly CwTimelineItem[]>}
   */
  public readonly items: WritableSignal<readonly CwTimelineItem[]> =
    signal<readonly CwTimelineItem[]>(ITEMS);

  /**
   * Property groups
   * @readonly
   *
   * @description
   * Groups displayed by the timeline.
   *
   * @type {WritableSignal<readonly CwTimelineGroup[]>}
   */
  public readonly groups: WritableSignal<readonly CwTimelineGroup[]> =
    signal<readonly CwTimelineGroup[]>(GROUPS);

  /**
   * Property dependencies
   * @readonly
   *
   * @description
   * Dependencies displayed by the timeline.
   *
   * @type {WritableSignal<readonly CwDependency[]>}
   */
  public readonly dependencies: WritableSignal<readonly CwDependency[]> =
    signal<readonly CwDependency[]>(DEPENDENCIES);

  /**
   * Property milestones
   * @readonly
   *
   * @description
   * Milestones displayed by the timeline.
   *
   * @type {CwMilestone[]}
   */
  public readonly milestones: CwMilestone[] = MILESTONES;

  /**
   * Property today
   * @readonly
   *
   * @description
   * Current day used by the fixture.
   *
   * @type {Date}
   */
  public readonly today: Date = day(12);

  /**
   * Property scale
   * @readonly
   *
   * @description
   * Selected axis scale.
   *
   * @type {WritableSignal<CwTimelineScale>}
   */
  public readonly scale: WritableSignal<CwTimelineScale> = signal<CwTimelineScale>('day');

  /**
   * Property zoom
   * @readonly
   *
   * @description
   * Selected axis zoom.
   *
   * @type {WritableSignal<number>}
   */
  public readonly zoom: WritableSignal<number> = signal(1);

  /**
   * Property range
   * @readonly
   *
   * @description
   * Visible date range.
   *
   * @type {WritableSignal<CwTimelineRange | null>}
   */
  public readonly range: WritableSignal<CwTimelineRange | null> = signal<CwTimelineRange | null>({
    start: day(9),
    end: day(29),
  });

  /**
   * Property selection
   * @readonly
   *
   * @description
   * Selected item identifiers.
   *
   * @type {WritableSignal<readonly string[]>}
   */
  public readonly selection: WritableSignal<readonly string[]> = signal<readonly string[]>([]);

  /**
   * Property collapsed
   * @readonly
   *
   * @description
   * Collapsed group identifiers.
   *
   * @type {WritableSignal<readonly string[]>}
   */
  public readonly collapsed: WritableSignal<readonly string[]> = signal<readonly string[]>([]);

  /**
   * Property changes
   * @readonly
   *
   * @description
   * Recorded item changes.
   *
   * @type {CwTimelineItemChange[]}
   */
  public readonly changes: CwTimelineItemChange[] = [];

  /**
   * Property scheduled
   * @readonly
   *
   * @description
   * Recorded scheduling requests.
   *
   * @type {CwTimelineSchedule[]}
   */
  public readonly scheduled: CwTimelineSchedule[] = [];

  /**
   * Property conflicts
   * @readonly
   *
   * @description
   * Recorded dependency conflicts.
   *
   * @type {CwTimelineConflict[]}
   */
  public readonly conflicts: CwTimelineConflict[] = [];

  /**
   * Property opened
   * @readonly
   *
   * @description
   * Identifiers of opened items.
   *
   * @type {string[]}
   */
  public readonly opened: string[] = [];
  // #endregion

  // #region Methods
  /**
   * Method apply
   * @method apply
   *
   * @description
   * Records a change and writes the new dates back to the controlled items.
   *
   * @param {CwTimelineItemChange} change - Date change to apply to controlled fixture items.
   */
  public apply(change: CwTimelineItemChange): void {
    this.changes.push(change);
    this.items.update((items) =>
      items.map((item) =>
        item.id === change.item.id ? { ...item, start: change.start, end: change.end } : item,
      ),
    );
  }
  // #endregion
}

/**
 * Function key
 *
 * @description
 * Dispatches a keyboard event to a fixture element.
 *
 * @param {Element} element - Element receiving the event.
 * @param {string} name - Keyboard key to dispatch.
 * @param {KeyboardEventInit} [init] - Additional keyboard event options.
 */
function key(element: Element, name: string, init: KeyboardEventInit = {}): void {
  element.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init }),
  );
}

/**
 * Function pointer
 *
 * @description
 * Dispatches a pointer-like mouse event at the given horizontal position.
 *
 * @param {Element} element - Element receiving the event.
 * @param {string} type - Mouse event type.
 * @param {number} clientX - Horizontal pointer position in pixels.
 */
function pointer(element: Element, type: string, clientX: number): void {
  element.dispatchEvent(
    new MouseEvent(type, { bubbles: true, cancelable: true, clientX, button: 0 }),
  );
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

describe('CwTimeline', () => {
  let host: HTMLElement;
  let component: Host;
  let fixture: ComponentFixture<Host>;
  let announce: ReturnType<typeof vi.fn>;

  /**
   * Function bar
   *
   * @description
   * Finds a bar by its accessible name.
   *
   * @param {string} name - Accessible name of the bar.
   *
   * @returns {HTMLElement} Matching timeline bar.
   */
  function bar(name: string): HTMLElement {
    const found: HTMLElement | undefined = Array.from(
      host.querySelectorAll<HTMLElement>('[role="button"]'),
    ).find((element) => element.getAttribute('aria-label')?.startsWith(name));
    if (!found) throw new Error(`No bar named ${name}`);
    return found;
  }

  /**
   * Function row
   *
   * @description
   * Finds a row by the text of its first cell.
   *
   * @param {string} name - Text of the first row cell.
   *
   * @returns {HTMLElement} Matching timeline row.
   */
  function row(name: string): HTMLElement {
    const found: HTMLElement | undefined = Array.from(
      host.querySelectorAll<HTMLElement>('[role="row"]'),
    ).find((element) => element.querySelector('[role="gridcell"]')?.textContent.includes(name));
    if (!found) throw new Error(`No row named ${name}`);
    return found;
  }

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

  it('is a named tree grid whose bars carry their status, progress, dates, delay and conflicts', () => {
    expect(host.querySelector('[role="treegrid"]')?.getAttribute('aria-label')).toBe(
      'Product timeline',
    );
    expect(bar('Fix the CSV export').getAttribute('aria-label')).toBe(
      'Fix the CSV export, 40%, In progress, Nov 10 to Nov 13',
    );
    expect(bar('Migrate to S3').getAttribute('aria-label')).toBe(
      'Migrate to S3, 30%, Blocked, Nov 9 to Nov 11, 1 day late',
    );
    expect(bar('Migrate to S3').dataset['late']).toBe('');
    expect(
      host.querySelector('[role="img"][aria-label="Milestone Sprint review, Nov 20"]'),
    ).not.toBeNull();
    expect(host.querySelector('[aria-current="date"]')?.textContent).toContain('12');
  });

  it('keeps one tab stop and moves between rows with the arrows', async () => {
    const group: HTMLElement = row('Sprint 14');
    expect(group.tabIndex).toBe(0);
    expect(bar('Fix the CSV export').tabIndex).toBe(-1);

    group.focus();
    key(group, 'ArrowDown');
    await fixture.whenStable();

    expect(document.activeElement).toBe(bar('Fix the CSV export'));
    expect(bar('Fix the CSV export').tabIndex).toBe(0);
  });

  it('leaves the focus on another control when a key queued before hydration replays', async () => {
    const group: HTMLElement = row('Sprint 14');
    group.focus();
    const outside: HTMLInputElement = document.body.appendChild(document.createElement('input'));
    outside.focus();
    try {
      queued(group, 'ArrowDown', 40);
      await fixture.whenStable();
      expect(document.activeElement).toBe(outside);

      // While the focus is still in the group, a queued key moves it as a live one does.
      group.focus();
      queued(group, 'ArrowDown', 40);
      await fixture.whenStable();
      expect(document.activeElement).toBe(bar('Fix the CSV export'));
    } finally {
      outside.remove();
    }
  });

  it('collapses and expands a group with the arrows', async () => {
    const group: HTMLElement = row('Sprint 14');
    key(group, 'ArrowLeft');
    await fixture.whenStable();

    expect(component.collapsed()).toEqual(['s14']);
    expect(group.getAttribute('aria-expanded')).toBe('false');

    key(group, 'ArrowRight');
    await fixture.whenStable();
    expect(component.collapsed()).toEqual([]);
  });

  it('shows a decorative icon only when the group supplies a status', async () => {
    component.groups.set([...GROUPS, { id: 'todo', label: 'To do', status: 'todo' }]);
    await fixture.whenStable();

    const statusButton: HTMLButtonElement | null = row('To do').querySelector('button');
    expect(statusButton?.textContent.trim()).toBe('To do');
    expect(
      statusButton
        ?.querySelector('cw-status-icon[data-status="todo"] svg')
        ?.getAttribute('aria-hidden'),
    ).toBe('true');
    expect(row('Sprint 14').querySelector('cw-status-icon')).toBeNull();
  });

  it('moves a bar by one day, changes its end with Shift and its start with Alt', async () => {
    const csv: HTMLElement = bar('Fix the CSV export');

    key(csv, 'ArrowRight');
    await fixture.whenStable();
    key(csv, 'ArrowRight', { shiftKey: true });
    await fixture.whenStable();
    key(csv, 'ArrowLeft', { altKey: true });
    await fixture.whenStable();

    expect(
      component.changes.map((change) => [change.start.getDate(), change.end.getDate()]),
    ).toEqual([
      [11, 14],
      [11, 15],
      [10, 15],
    ]);
    expect(component.changes[0].previous.start.getDate()).toBe(10);
  });

  it('keeps a milestone anchored to its due date when moving it with a resize shortcut', async () => {
    component.items.set([
      {
        id: 'release',
        name: 'Release',
        status: 'done',
        start: day(10),
        end: day(13),
        milestone: true,
      },
      { id: 'task', name: 'Ordinary task', status: 'done', end: day(13) },
    ]);
    await fixture.whenStable();
    const marker: HTMLElement = bar('Release');
    expect(marker.querySelector('cw-status-icon .cw-ms')).not.toBeNull();
    expect(marker.querySelector('[data-edge]')).toBeNull();
    expect(bar('Ordinary task').querySelector('.cw-ms')).toBeNull();
    key(marker, 'ArrowRight', { shiftKey: true });
    await fixture.whenStable();
    expect(component.changes[0]).toMatchObject({
      start: day(14),
      end: day(14),
      previous: { start: day(13), end: day(13) },
    });
    key(marker, 'Enter');
    expect(component.opened).toEqual(['release']);
    for (const scale of ['day', 'week', 'month'] as const) {
      component.scale.set(scale);
      await fixture.whenStable();
      expect(marker.style.width).toBe('16px');
    }
  });

  it.each([undefined, true, false])(
    'uses the overlap setting %s for a visible link',
    async (checkOverlap) => {
      const dependency: CwDependency =
        checkOverlap === undefined ? DEPENDENCIES[0] : { ...DEPENDENCIES[0], checkOverlap };
      component.dependencies.set([dependency]);
      await fixture.whenStable();
      const csv: HTMLElement = bar('Fix the CSV export');

      for (let step: number = 0; step < 3; step++) {
        key(csv, 'ArrowRight', { shiftKey: true });
        await fixture.whenStable();
      }

      expect(component.changes).toHaveLength(3);
      const connector: Element | null = host.querySelector('[data-dependency="csv>import"]');
      const arrow: Element | null | undefined = connector?.nextElementSibling;
      const successor: HTMLElement = bar('Import spaces');
      const checksOverlap: boolean = checkOverlap !== false;
      const stroke: string = checksOverlap ? 'stroke-destructive' : 'stroke-muted-foreground';
      expect(connector?.classList.contains(stroke)).toBe(true);
      expect(arrow?.classList.contains(stroke)).toBe(true);
      expect(successor.hasAttribute('data-conflict')).toBe(checksOverlap);
      expect(successor.getAttribute('aria-label')?.includes('starts before')).toBe(checksOverlap);
      expect(component.conflicts).toEqual(checksOverlap ? [{ dependency, overlapDays: 1 }] : []);
      expect(announce).toHaveBeenCalledTimes(3);
      expect(announce).toHaveBeenLastCalledWith(
        checksOverlap
          ? expect.stringContaining('Conflict')
          : expect.not.stringContaining('Conflict'),
        'polite',
      );
    },
  );

  it('moves a bar by whole days under the pointer', async () => {
    const csv: HTMLElement = bar('Fix the CSV export');

    pointer(csv, 'pointerdown', 100);
    pointer(csv, 'pointermove', 172);
    await fixture.whenStable();
    expect(csv.dataset['dragging']).toBe('');
    pointer(csv, 'pointerup', 172);

    expect(component.changes).toHaveLength(1);
    expect(component.changes[0].start.getDate()).toBe(12);
    expect(component.changes[0].end.getDate()).toBe(15);
  });

  it('selects with Space or a click, opens with Enter and clears with Escape', async () => {
    const csv: HTMLElement = bar('Fix the CSV export');

    key(csv, ' ');
    await fixture.whenStable();
    expect(component.selection()).toEqual(['csv']);
    expect(csv.getAttribute('aria-pressed')).toBe('true');

    key(bar('Migrate to S3'), ' ', { ctrlKey: true });
    expect(component.selection()).toEqual(['csv', 's3']);

    key(csv, 'Enter');
    expect(component.opened).toEqual(['csv']);

    key(csv, 'Escape');
    expect(component.selection()).toEqual([]);

    pointer(csv, 'pointerdown', 100);
    pointer(csv, 'pointerup', 100);
    expect(component.selection()).toEqual(['csv']);
  });

  it('schedules an undated item for today on Enter', () => {
    const undated: HTMLElement = row('List shortcuts');
    expect(undated.textContent).toContain('No date');

    key(undated, 'Enter');

    expect(component.scheduled).toHaveLength(1);
    expect(component.scheduled[0].start.getDate()).toBe(12);
    expect(component.scheduled[0].end.getDate()).toBe(12);
  });

  it('changes the scale with J, S and M and the period with Page Down', () => {
    const grid: HTMLElement = row('Sprint 14');

    key(grid, 'm');
    expect(component.scale()).toBe('month');
    key(grid, 's');
    expect(component.scale()).toBe('week');
    key(grid, 'j');
    expect(component.scale()).toBe('day');

    const before: number = component.range()?.start.getTime() ?? 0;
    key(grid, 'PageDown');
    expect((component.range()?.start.getTime() ?? 0) - before).toBe(7 * 86_400_000);
  });

  it('walks the zoom steps with Ctrl + wheel and Ctrl + / −', () => {
    const grid: Element | null = host.querySelector('[role="treegrid"]');
    if (!grid) throw new Error('No grid');

    grid.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, ctrlKey: true, cancelable: true }));
    expect(component.scale()).toBe('week');
    expect(component.zoom()).toBe(1.5);

    key(row('Sprint 14'), '+', { ctrlKey: true });
    expect(component.scale()).toBe('day');
    expect(component.zoom()).toBe(1);

    key(row('Sprint 14'), '+', { ctrlKey: true });
    expect(component.zoom()).toBe(1.5);
  });
});

describe('provideCwLocale', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideCwLocale('en-GB')] });
  });

  it('names milestones and bar dates in the provided locale', () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(
      host.querySelector('[role="img"][aria-label="Milestone Sprint review, 20 Nov"]'),
    ).not.toBeNull();
    const bar: HTMLElement | undefined = Array.from(
      host.querySelectorAll<HTMLElement>('[role="button"]'),
    ).find(
      (element) =>
        element.getAttribute('aria-label') === 'Fix the CSV export, 40%, In progress, 10 to 13 Nov',
    );
    expect(bar).toBeDefined();
  });
});

describe('provideCwTimelineLabels', () => {
  it('renders the provided text', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideCwTimelineLabels({ nameHeader: 'Work item', range: () => 'custom range' }),
      ],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Work item');
    expect(element.querySelector('[aria-label*="custom range"]')).toBeTruthy();
  });
});

/**
 * Class PlanningHost
 *
 * @description
 * Hosts a Gantt-like timeline: durations, a name-cell template, milestone lines, off-window chips,
 * the loading and empty states, and `fit()`.
 */
@Component({
  imports: [CwTimeline, CwTimelineNameDef],
  template: `
    <cw-timeline
      #timeline
      ariaLabel="Gantt chart"
      showDuration
      showOffWindow
      milestoneDisplay="lines"
      [items]="items()"
      [milestones]="milestones"
      [today]="today"
      [loading]="loading()"
      [(scale)]="scale"
      [(range)]="range"
    >
      <ng-template cwTimelineName let-item let-dates="dates">
        <span class="truncate">{{ item.name }}</span>
        <span>{{ item.id }}</span>
        @if (!dates) {
          <span>—</span>
        }
      </ng-template>
    </cw-timeline>
  `,
})
class PlanningHost {
  // #region Properties
  /**
   * Property timeline
   * @readonly
   *
   * @description
   * The timeline under test.
   *
   * @type {Signal<CwTimeline>}
   */
  public readonly timeline: Signal<CwTimeline> = viewChild.required(CwTimeline);

  /**
   * Property items
   * @readonly
   *
   * @description
   * Items of the fixture, one of them after the window.
   *
   * @type {WritableSignal<readonly CwTimelineItem[]>}
   */
  public readonly items: WritableSignal<readonly CwTimelineItem[]> = signal<
    readonly CwTimelineItem[]
  >([
    ...ITEMS.slice(0, 2),
    { id: 'later', name: 'Prepare the release', status: 'todo', start: day(30), end: day(30) },
    ITEMS[3],
  ]);

  /**
   * Property milestones
   * @readonly
   *
   * @description
   * Milestones drawn as lines.
   *
   * @type {CwMilestone[]}
   */
  public readonly milestones: CwMilestone[] = MILESTONES;

  /**
   * Property today
   * @readonly
   *
   * @description
   * Current day of the fixture.
   *
   * @type {Date}
   */
  public readonly today: Date = day(12);

  /**
   * Property loading
   * @readonly
   *
   * @description
   * Whether the timeline shows its skeleton.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly loading: WritableSignal<boolean> = signal(false);

  /**
   * Property scale
   * @readonly
   *
   * @description
   * Selected axis scale.
   *
   * @type {WritableSignal<CwTimelineScale>}
   */
  public readonly scale: WritableSignal<CwTimelineScale> = signal<CwTimelineScale>('day');

  /**
   * Property range
   * @readonly
   *
   * @description
   * Visible window: 9 to 22 November.
   *
   * @type {WritableSignal<CwTimelineRange | null>}
   */
  public readonly range: WritableSignal<CwTimelineRange | null> = signal<CwTimelineRange | null>({
    start: day(9),
    end: day(22),
  });
  // #endregion
}

describe('CwTimeline planning', () => {
  let host: HTMLElement;
  let component: PlanningHost;
  let fixture: ComponentFixture<PlanningHost>;
  let announce: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    announce = vi.fn(() => Promise.resolve());
    TestBed.configureTestingModule({
      providers: [{ provide: LiveAnnouncer, useValue: { announce } }],
    });
    fixture = TestBed.createComponent(PlanningHost);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  /**
   * Function nameCell
   *
   * @description
   * Finds the name cell of the row whose cell text contains a name.
   *
   * @param {string} name - Item name.
   *
   * @returns {HTMLElement} Matching name cell.
   */
  function nameCell(name: string): HTMLElement {
    const found: HTMLElement | undefined = Array.from(
      host.querySelectorAll<HTMLElement>('[role="row"] > [role="gridcell"]:first-child'),
    ).find((element) => element.textContent.includes(name));
    if (!found) throw new Error(`No name cell ${name}`);
    return found;
  }

  it('draws the name template and the duration column', () => {
    expect(host.querySelector('[role="columnheader"]')?.textContent).toContain('Duration');
    const csv: HTMLElement = nameCell('Fix the CSV export');
    expect(csv.textContent).toContain('csv');
    expect(csv.textContent).toContain('4 d');
    expect(nameCell('List shortcuts').textContent).toContain('—');
  });

  it('draws milestones as lines with a named marker in the ruler, not as rows', () => {
    expect(
      host.querySelector('[role="img"][aria-label="Milestone Sprint review, Nov 20"]'),
    ).not.toBeNull();
    expect(host.querySelector('svg line[stroke-dasharray]')).not.toBeNull();
    expect(
      Array.from(host.querySelectorAll('[role="row"]')).some((row) =>
        row.textContent.includes('Sprint review'),
      ),
    ).toBe(false);
  });

  it('marks a bar outside the window with a chip that brings it into view', async () => {
    const chip: HTMLButtonElement | null = host.querySelector<HTMLButtonElement>(
      'button[aria-label^="Show Prepare the release"]',
    );
    expect(chip?.textContent).toContain('Nov 30');

    chip?.click();
    await fixture.whenStable();

    expect(component.range()).toEqual({ start: day(19), end: day(32) });
    expect(host.querySelector('button[aria-label^="Show Prepare the release"]')).toBeNull();
  });

  it('reveals an off-window bar with Enter on its row', async () => {
    const row: HTMLElement | undefined = Array.from(
      host.querySelectorAll<HTMLElement>('[role="row"][data-focus-key]'),
    ).find((element) => element.textContent.includes('Prepare the release'));
    if (!row) throw new Error('Row missing');
    row.focus();
    row.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();

    expect(component.range()?.start).toEqual(day(19));
  });

  it('fits the window to the dated items and announces it', async () => {
    expect(component.timeline().fit()).toBe(true);
    await fixture.whenStable();

    expect(component.scale()).toBe('week');
    expect(component.range()?.start).toEqual(day(2));
    expect(announce).toHaveBeenLastCalledWith('View fitted to 3 dated tasks', 'polite');
  });

  it('does not fit without a dated item', () => {
    component.items.set([ITEMS[3]]);
    fixture.detectChanges();

    expect(component.timeline().fit()).toBe(false);
    expect(component.range()).toEqual({ start: day(9), end: day(22) });
  });

  it('draws a named busy skeleton while loading, and the empty state without rows', async () => {
    component.loading.set(true);
    await fixture.whenStable();
    const status: HTMLElement | null = host.querySelector('[role="status"]');
    expect(status?.getAttribute('aria-label')).toBe('Loading Gantt chart');
    expect(status?.getAttribute('aria-busy')).toBe('true');
    expect(host.querySelector('[role="treegrid"]')).toBeNull();

    component.loading.set(false);
    component.items.set([]);
    await fixture.whenStable();
    const grid: HTMLElement | null = host.querySelector('[role="treegrid"]');
    expect(host.querySelector('[role="status"]')?.textContent.trim()).toBe(
      'No tasks match the search or filters.',
    );
    expect(grid?.tabIndex).toBe(0);

    component.items.set(ITEMS.slice(0, 1));
    await fixture.whenStable();
    expect(host.querySelector('[role="status"]')).toBeNull();
  });
});

/**
 * Class EmptyHost
 *
 * @description
 * Hosts a timeline without rows and an `emptyTemplate` with its way out.
 */
@Component({
  imports: [CwTimeline],
  template: `
    <cw-timeline ariaLabel="Gantt chart" [items]="[]" [today]="today" [emptyTemplate]="empty" />
    <ng-template #empty>
      <div role="status">
        <p>No scheduled tasks</p>
        <button type="button" (click)="cleared.set(true)">Clear filters</button>
      </div>
    </ng-template>
  `,
})
class EmptyHost {
  // #region Properties
  /**
   * Property today
   * @readonly
   *
   * @description
   * Current day of the fixture.
   *
   * @type {Date}
   */
  public readonly today: Date = day(12);

  /**
   * Property cleared
   * @readonly
   *
   * @description
   * Whether the projected way out was used.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly cleared: WritableSignal<boolean> = signal(false);
  // #endregion
}

describe('CwTimeline emptyTemplate', () => {
  it('draws the template instead of the default title, and keeps its action', async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: LiveAnnouncer, useValue: { announce: vi.fn(() => Promise.resolve()) } },
      ],
    });
    const fixture: ComponentFixture<EmptyHost> = TestBed.createComponent(EmptyHost);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    const statuses: NodeListOf<HTMLElement> = host.querySelectorAll('[role="status"]');
    expect(statuses).toHaveLength(1);
    expect(statuses[0].textContent).toContain('No scheduled tasks');
    expect(host.textContent).not.toContain('No tasks match');

    const button: HTMLButtonElement | null = host.querySelector('button');
    button?.click();
    expect(fixture.componentInstance.cleared()).toBe(true);
  });
});

/**
 * Class SubtaskHost
 *
 * @description
 * Hosts a Gantt with a milestone task, an undated task, a subtask one level down and the assignees'
 * initials beside the bars.
 */
@Component({
  imports: [CwTimeline, CwTimelineBarLabelDef],
  template: `
    <cw-timeline
      ariaLabel="Gantt chart"
      showDuration
      [items]="items"
      [today]="today"
      [range]="{ start: start, end: end }"
    >
      <ng-template cwTimelineBarLabel let-item let-dates="dates">
        <span>{{ item.id }}-{{ dates.end.getDate() }}</span>
      </ng-template>
    </cw-timeline>
  `,
})
class SubtaskHost {
  // #region Properties
  /**
   * Property items
   * @readonly
   *
   * @description
   * A parent, its subtask, a milestone and an undated task.
   *
   * @type {CwTimelineItem[]}
   */
  public readonly items: CwTimelineItem[] = [
    { id: 'csv', name: 'Fix the CSV export', start: day(10), end: day(13) },
    { id: 'csv-tests', name: 'Write the tests', start: day(11), end: day(12), depth: 1 },
    { id: 'release', name: 'Production rollout', end: day(16), milestone: true },
    { id: 'shortcuts', name: 'List shortcuts' },
  ];

  /**
   * Property today
   * @readonly
   *
   * @description
   * Current day of the fixture.
   *
   * @type {Date}
   */
  public readonly today: Date = day(12);

  /**
   * Property start
   * @readonly
   *
   * @description
   * First day of the window.
   *
   * @type {Date}
   */
  public readonly start: Date = day(9);

  /**
   * Property end
   * @readonly
   *
   * @description
   * Last day of the window.
   *
   * @type {Date}
   */
  public readonly end: Date = day(22);
  // #endregion
}

describe('CwTimeline subtasks, milestones and bar labels', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: LiveAnnouncer, useValue: { announce: vi.fn(() => Promise.resolve()) } },
      ],
    });
    const fixture: ComponentFixture<SubtaskHost> = TestBed.createComponent(SubtaskHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    host = fixture.nativeElement as HTMLElement;
  });

  /**
   * Function rowOf
   *
   * @description
   * Finds the row whose name cell holds a name.
   *
   * @param {string} name - Item name.
   *
   * @returns {HTMLElement} Matching row.
   */
  function rowOf(name: string): HTMLElement {
    const found: HTMLElement | undefined = Array.from(
      host.querySelectorAll<HTMLElement>('[role="row"]'),
    ).find((row) => row.querySelector('[role="gridcell"]')?.textContent.includes(name));
    if (!found) throw new Error(`No row ${name}`);
    return found;
  }

  it('calls a milestone a milestone and marks an undated item in the duration column', () => {
    expect(rowOf('Fix the CSV export').textContent).toContain('4 d');
    expect(rowOf('Production rollout').textContent).toContain('Milestone');
    expect(rowOf('Production rollout').textContent).not.toContain('1 d');
    expect(rowOf('List shortcuts').textContent).toContain('—');
  });

  it('nests a subtask one level down and indents its name', () => {
    const parent: HTMLElement = rowOf('Fix the CSV export');
    const subtask: HTMLElement = rowOf('Write the tests');
    expect(parent.getAttribute('aria-level')).toBe('1');
    expect(subtask.getAttribute('aria-level')).toBe('2');
    expect(subtask.querySelector<HTMLElement>('[role="gridcell"]')?.style.paddingLeft).toBe('32px');
    expect(parent.querySelector<HTMLElement>('[role="gridcell"]')?.style.paddingLeft).toBe('');
  });

  it('draws the label beside each bar, hidden from assistive technologies', () => {
    const bar: HTMLElement | null = rowOf('Fix the CSV export').querySelector('[role="button"]');
    const label: HTMLElement | null = rowOf('Fix the CSV export').querySelector('[data-bar-label]');
    expect(label?.textContent.trim()).toBe('csv-13');
    expect(label?.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(bar?.contains(label ?? null)).toBe(false);
    expect(rowOf('List shortcuts').querySelector('[data-bar-label]')).toBeNull();
  });
});

/**
 * Class FillHost
 *
 * @description
 * Hosts a short window, two weeks on the week scale by default, filling the width or not.
 */
@Component({
  imports: [CwTimeline],
  template: `
    <cw-timeline
      ariaLabel="Gantt chart"
      [scale]="scale()"
      [showWeekends]="weekends()"
      [nameColumnWidth]="288"
      [fillWidth]="fill()"
      [items]="items"
      [today]="today"
      [range]="range()"
    />
  `,
})
class FillHost {
  // #region Properties
  /**
   * Property fill
   * @readonly
   *
   * @description
   * Value given to `fillWidth`.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly fill: WritableSignal<boolean> = signal(false);

  /**
   * Property scale
   * @readonly
   *
   * @description
   * Scale of the axis.
   *
   * @type {WritableSignal<CwTimelineScale>}
   */
  public readonly scale: WritableSignal<CwTimelineScale> = signal<CwTimelineScale>('week');

  /**
   * Property weekends
   * @readonly
   *
   * @description
   * Value given to `showWeekends`.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly weekends: WritableSignal<boolean> = signal(true);

  /**
   * Property items
   * @readonly
   *
   * @description
   * One dated item inside the window.
   *
   * @type {CwTimelineItem[]}
   */
  public readonly items: CwTimelineItem[] = [
    { id: 'release', name: 'Prepare the release', status: 'todo', start: day(17), end: day(19) },
  ];

  /**
   * Property today
   * @readonly
   *
   * @description
   * Current day of the fixture.
   *
   * @type {Date}
   */
  public readonly today: Date = day(12);

  /**
   * Property range
   * @readonly
   *
   * @description
   * Window shown, two weeks by default: 16 to 29 November.
   *
   * @type {WritableSignal<CwTimelineRange>}
   */
  public readonly range: WritableSignal<CwTimelineRange> = signal<CwTimelineRange>({
    start: day(16),
    end: day(29),
  });
  // #endregion
}

/**
 * Class FakeResizeObserver
 *
 * @description
 * Stands in for `ResizeObserver`, which jsdom lacks: records the observed elements and reports a
 * resize of one element to the observers watching it.
 */
class FakeResizeObserver {
  // #region Properties
  /**
   * Property instances
   * @readonly
   *
   * @description
   * Every observer created by the fixture.
   *
   * @type {FakeResizeObserver[]}
   */
  public static readonly instances: FakeResizeObserver[] = [];

  /**
   * Property observed
   * @readonly
   *
   * @description
   * Elements this observer watches.
   *
   * @type {Set<Element>}
   */
  public readonly observed: Set<Element> = new Set<Element>();

  /**
   * Property callback
   * @readonly
   *
   * @description
   * Callback given by the timeline.
   *
   * @type {() => void}
   */
  private readonly callback: () => void;
  // #endregion

  // #region Constructor
  /**
   * Constructor
   * @constructor
   *
   * @description
   * Keeps the callback and registers the observer.
   *
   * @param {() => void} callback - Callback given by the timeline.
   */
  public constructor(callback: () => void) {
    this.callback = callback;
    FakeResizeObserver.instances.push(this);
  }
  // #endregion

  // #region Methods
  /**
   * Method resize
   * @method resize
   *
   * @description
   * Reports a size change of an element to the observers watching it.
   *
   * @param {Element} element - Element whose size changed.
   */
  public static resize(element: Element): void {
    for (const observer of FakeResizeObserver.instances) {
      if (observer.observed.has(element)) observer.callback();
    }
  }

  /**
   * Method observe
   * @method observe
   *
   * @description
   * Starts watching an element.
   *
   * @param {Element} element - Element to watch.
   */
  public observe(element: Element): void {
    this.observed.add(element);
  }

  /**
   * Method unobserve
   * @method unobserve
   *
   * @description
   * Stops watching an element.
   *
   * @param {Element} element - Element to stop watching.
   */
  public unobserve(element: Element): void {
    this.observed.delete(element);
  }

  /**
   * Method disconnect
   * @method disconnect
   *
   * @description
   * Stops watching every element.
   */
  public disconnect(): void {
    this.observed.clear();
  }
  // #endregion
}

describe('CwTimeline fillWidth', () => {
  let host: HTMLElement;
  let component: FillHost;
  let fixture: ComponentFixture<FillHost>;

  /**
   * Function ruler
   *
   * @description
   * Finds the time ruler, the header cell right of the name column.
   *
   * @returns {HTMLElement} The ruler header cell.
   */
  function ruler(): HTMLElement {
    const found: HTMLElement | undefined = Array.from(
      host.querySelectorAll<HTMLElement>('[role="columnheader"]'),
    ).at(1);
    if (!found) throw new Error('No ruler');
    return found;
  }

  let width: ReturnType<typeof vi.fn<() => number>>;

  beforeEach(() => {
    FakeResizeObserver.instances.length = 0;
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    // jsdom has no layout: the grid is 1 000 px wide, 712 px of it right of the name column.
    width = vi.fn<() => number>(() => 1000);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => width());
    fixture = TestBed.createComponent(FillHost);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('keeps the window as given without fillWidth', async () => {
    await fixture.whenStable();
    expect(ruler().style.width).toBe('152px');
    expect(ruler().textContent).not.toContain('Dec');
  });

  it('adds weeks after the window up to the right edge, the bars kept in place', async () => {
    await fixture.whenStable();
    const bar: HTMLElement | null = host.querySelector<HTMLElement>('[role="button"]');
    const left: string | undefined = bar?.style.left;

    component.fill.set(true);
    await fixture.whenStable();

    // Ten weeks of 76 px cover the 712 px: 16 November to 24 January.
    expect(ruler().style.width).toBe('760px');
    expect(ruler().textContent).toContain('Jan');
    expect(ruler().textContent).toContain('W3');
    expect(host.querySelector<HTMLElement>('[role="button"]')?.style.left).toBe(left);
  });

  it('counts working days on the day scale with hidden weekends, from a Saturday', async () => {
    // 21 working days of 36 px cover a 756 px track, from Saturday 21 November.
    width.mockReturnValue(288 + 756);
    component.scale.set('day');
    component.weekends.set(false);
    component.range.set({ start: day(21), end: day(21) });
    component.fill.set(true);
    await fixture.whenStable();

    expect(ruler().style.width).toBe('756px');
  });

  it('keeps the viewed middle of the filled axis in view when the scale changes', async () => {
    component.fill.set(true);
    await fixture.whenStable();
    const grid: HTMLElement | null = host.querySelector<HTMLElement>('[role="treegrid"]');
    if (!grid) throw new Error('No grid');
    // jsdom does not scroll: the grid keeps the offset it is given.
    let offset: number = 40;
    Object.defineProperty(grid, 'scrollLeft', {
      configurable: true,
      get: () => offset,
      set: (value: number) => {
        offset = value;
      },
    });

    // 16 November to 24 January is filled; scrolled by 40 px, 22 December is in the middle.
    const bar: HTMLElement | null = host.querySelector<HTMLElement>('[role="button"]');
    if (!bar) throw new Error('No bar');
    key(bar, 'j');
    await fixture.whenStable();

    expect(ruler().textContent).toContain('Week 52');
    expect(ruler().textContent).not.toContain('Week 47');
    expect(grid.scrollLeft).toBe(0);
  });

  /**
   * Function scrollable
   *
   * @description
   * Gives the grid a scroll offset and a scroll width that jsdom lacks: the name column plus the
   * ruler, as laid out.
   *
   * @param {number} start - Initial horizontal scroll offset, in pixels.
   *
   * @returns {HTMLElement} The grid.
   */
  function scrollable(start: number): HTMLElement {
    const grid: HTMLElement | null = host.querySelector<HTMLElement>('[role="treegrid"]');
    if (!grid) throw new Error('No grid');
    let offset: number = start;
    Object.defineProperty(grid, 'scrollLeft', {
      configurable: true,
      get: () => offset,
      set: (value: number) => {
        offset = value;
      },
    });
    Object.defineProperty(grid, 'scrollWidth', {
      configurable: true,
      get: () => 288 + parseFloat(ruler().style.width),
    });
    return grid;
  }

  it('centres the viewed day on a narrow track, from the week to the day scale', async () => {
    // A 100 px track: scrolled by 20 px on the week scale, Sunday 22 November is in the middle.
    width.mockReturnValue(388);
    component.fill.set(true);
    await fixture.whenStable();
    const grid: HTMLElement = scrollable(20);

    key(grid, 'j');
    await fixture.whenStable();

    // Day scale from Monday 16 November: Sunday's column is 216 to 252 px, its middle 234 px.
    expect(grid.scrollLeft).toBe(234 - 50);
  });

  it('centres the viewed day on a narrow track, from the day to the week scale', async () => {
    width.mockReturnValue(388);
    component.scale.set('day');
    component.fill.set(true);
    await fixture.whenStable();
    // Scrolled by 200 px on the day scale, Sunday 22 November is in the middle.
    const grid: HTMLElement = scrollable(200);

    key(grid, 's');
    await fixture.whenStable();

    // Week scale from Monday 2 November: 22 November lies 20 days of 76 / 7 px in, plus half a day.
    expect(grid.scrollLeft).toBeCloseTo((20.5 * 76) / 7 - 50, 5);
  });

  it('centres the viewed end of February, from the month to the day scale', async () => {
    width.mockReturnValue(388);
    component.scale.set('month');
    component.range.set({ start: new Date(2027, 0, 1), end: new Date(2027, 2, 31) });
    component.fill.set(true);
    await fixture.whenStable();
    // February is 114 to 228 px; scrolled by 172 px, 222 px is in its 27th of 28 days.
    const grid: HTMLElement = scrollable(172);

    key(grid, 'j');
    await fixture.whenStable();

    // Day scale from Monday 22 February: Saturday 27 February is 180 to 216 px, its middle 198 px.
    expect(grid.scrollLeft).toBe(198 - 50);
  });

  it('centres the viewed day of a scrolled multi-year month axis, on the week scale', async () => {
    width.mockReturnValue(388);
    component.scale.set('month');
    component.range.set({ start: new Date(2025, 0, 1), end: new Date(2026, 11, 31) });
    component.fill.set(true);
    await fixture.whenStable();
    // March 2026 is the fifteenth month, from 1 596 px; 1 598 px is still on its first day.
    const grid: HTMLElement = scrollable(1548);

    key(grid, 's');
    await fixture.whenStable();

    // Week scale from Monday 9 February: 1 March lies 20 days of 76 / 7 px in, plus half a day.
    expect(grid.scrollLeft).toBeCloseTo((20.5 * 76) / 7 - 50, 5);
  });

  it('centres the viewed day on a wide track, from the week to the day scale', async () => {
    // A 1 200 px track: scrolled by 10 px on the week scale, Monday 11 January is in the middle.
    width.mockReturnValue(288 + 1200);
    component.fill.set(true);
    await fixture.whenStable();
    const grid: HTMLElement = scrollable(10);

    key(grid, 'j');
    await fixture.whenStable();

    // Seventeen days before it, from Monday 21 December: 11 January is 756 to 792 px.
    expect(grid.scrollLeft).toBe(774 - 600);
  });

  it('follows the width of the grid itself, as when its vertical scrollbar goes', async () => {
    component.fill.set(true);
    await fixture.whenStable();
    expect(ruler().style.width).toBe('760px');

    // Same host size, a grid 100 px wider: eleven weeks for 812 px.
    width.mockReturnValue(1100);
    const grid: Element | null = host.querySelector('[role="treegrid"]');
    if (!grid) throw new Error('No grid');
    FakeResizeObserver.resize(grid);
    await fixture.whenStable();

    expect(ruler().style.width).toBe('836px');
  });
});
