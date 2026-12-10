import { CwButton } from '@cadenway/ui/components/button';
import { CwCheckbox } from '@cadenway/ui/components/checkbox';
import {
  CwEmpty,
  CwEmptyContent,
  CwEmptyDescription,
  CwEmptyHeader,
  CwEmptyMedia,
  CwEmptyTitle,
} from '@cadenway/ui/components/empty';
import { CwMenu, CwMenuItem, CwMenuSeparator } from '@cadenway/ui/components/menu';
import { CwPopover, CwPopoverTrigger } from '@cadenway/ui/components/popover';
import { CwPriorityIcon } from '@cadenway/ui/components/priority-icon';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorDotsThreeBold,
  phosphorFunnelSimpleBold,
  phosphorHashBold,
  phosphorTextTBold,
} from '@ng-icons/phosphor-icons/bold';
import { phosphorWarningCircleFill } from '@ng-icons/phosphor-icons/fill';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwCellDef } from './cell/cell.directive';
import { CwCellEditorDef } from './cell-editor/cell-editor.directive';
import { CwDataTableColumn } from './data-table-column/data-table-column.component';
import { CwDataTableEmpty } from './data-table-empty/data-table-empty.directive';
import { CwDataTableGroup } from './data-table-group/data-table-group.directive';
import { CwDataTableGroupSelection } from './data-table-group-selection/data-table-group-selection.directive';
import { CwDataTable } from './data-table.component';
import { CwFooterCellDef } from './footer-cell/footer-cell.directive';
import { CwHeaderCellDef } from './header-cell/header-cell.directive';
import type { CwBulkAction, CwSort } from './data-table.types';

/**
 * Constant meta
 *
 * @description
 * Data table examples in both themes using mockup task data.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/DataTable',
  decorators: [
    moduleMetadata({
      imports: [
        CwButton,
        CwCheckbox,
        CwCellDef,
        CwCellEditorDef,
        CwDataTable,
        CwDataTableColumn,
        CwDataTableEmpty,
        CwDataTableGroup,
        CwDataTableGroupSelection,
        CwEmpty,
        CwEmptyContent,
        CwEmptyDescription,
        CwEmptyHeader,
        CwEmptyMedia,
        CwEmptyTitle,
        CwFooterCellDef,
        CwHeaderCellDef,
        CwMenu,
        CwMenuItem,
        CwMenuSeparator,
        CwPriorityIcon,
        CwStatusIcon,
        NgIcon,
      ],
    }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorDotsThreeBold,
          phosphorFunnelSimpleBold,
          phosphorHashBold,
          phosphorTextTBold,
          phosphorWarningCircleFill,
        }),
      ],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration for data table examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Function light
 *
 * @description
 * Finds the light theme section of the story canvas.
 *
 * @param {HTMLElement} canvasElement - Canvas containing the themed examples.
 * @returns {HTMLElement} Light theme section.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

/**
 * Constant TASKS
 *
 * @description
 * Sample task rows displayed by the table.
 *
 * @type {{ id: string; name: string; status: string; priority: string; due: string; dueLabel: string; late: boolean; estimate: number; }[]}
 */
const TASKS: {
  id: string;
  name: string;
  status: string;
  priority: string;
  due: string;
  dueLabel: string;
  late: boolean;
  estimate: number;
}[] = [
  {
    id: 'CAD-482',
    name: 'Fix the CSV export of tasks',
    status: 'progress',
    priority: 'haute',
    due: '2026-11-13',
    dueLabel: 'Today',
    late: false,
    estimate: 3,
  },
  {
    id: 'CAD-479',
    name: 'Lay out the Calendar view',
    status: 'progress',
    priority: 'moyenne',
    due: '2026-11-18',
    dueLabel: 'Nov 18',
    late: false,
    estimate: 5,
  },
  {
    id: 'CAD-471',
    name: 'Migrate the attachments to S3-compatible storage',
    status: 'blocked',
    priority: 'urgente',
    due: '2026-11-09',
    dueLabel: 'Nov 9',
    late: true,
    estimate: 8,
  },
  {
    id: 'CAD-488',
    name: 'Import the spaces from a JSON export',
    status: 'todo',
    priority: 'moyenne',
    due: '2026-11-26',
    dueLabel: 'Nov 26',
    late: false,
    estimate: 2,
  },
  {
    id: 'CAD-491',
    name: 'Public read-only sharing of a view',
    status: 'todo',
    priority: 'basse',
    due: '2026-11-20',
    dueLabel: 'Nov 20',
    late: false,
    estimate: 3,
  },
];

/**
 * Constant STATUS_LABELS
 *
 * @description
 * Displayed labels for task statuses.
 *
 * @type {Record<string, string>}
 */
const STATUS_LABELS: Record<string, string> = {
  progress: 'In progress',
  blocked: 'Blocked',
  todo: 'To do',
};

/**
 * Constant PRIORITY_LABELS
 *
 * @description
 * Accessible labels for task priorities.
 *
 * @type {Record<string, string>}
 */
const PRIORITY_LABELS: Record<string, string> = {
  urgente: 'Urgent priority',
  haute: 'High priority',
  moyenne: 'Medium priority',
  basse: 'Low priority',
};

/* The sheet's default actions become the story's data: the brick has none. */
/**
 * Constant BULK_ACTIONS
 *
 * @description
 * Sample actions available for selected rows.
 *
 * @type {readonly CwBulkAction[]}
 */
const BULK_ACTIONS: readonly CwBulkAction[] = [
  { id: 'status', label: 'Status', shortcut: 'S' },
  { id: 'assign', label: 'Assign', shortcut: 'A' },
  { id: 'due', label: 'Due date', shortcut: 'D' },
  { id: 'move', label: 'Move', shortcut: 'M' },
  { id: 'delete', label: 'Delete', shortcut: 'Delete', variant: 'destructive' },
];

/**
 * Constant PROPS
 *
 * @description
 * Shared table data and formatting functions.
 *
 * @type {{ tasks: typeof TASKS; statusLabel: (key: string) => string; priorityLabels: Record<string, string>; statusLabels: Record<string, string>; rowLabel: (task: { id: string }) => string; }}
 */
const PROPS: {
  tasks: typeof TASKS;
  statusLabel: (key: string) => string;
  priorityLabels: Record<string, string>;
  statusLabels: Record<string, string>;
  rowLabel: (task: { id: string }) => string;
} = {
  tasks: TASKS,
  statusLabel: (key: string): string => STATUS_LABELS[key] ?? key,
  priorityLabels: PRIORITY_LABELS,
  statusLabels: STATUS_LABELS,
  rowLabel: (task: { id: string }): string => task.id,
};

/* The columns of the list view (mockup `App.dc.html`): Name, Status, Priority, Due date,
   Estimate, then the row actions. */
/**
 * Constant COLUMNS
 *
 * @description
 * Projected column definitions and cell templates.
 *
 * @type {string}
 */
const COLUMNS: string = `
  <cw-data-table-column key="name" header="Name" sortable [minWidth]="200" [maxWidth]="640">
    <ng-template cwCell let-t>
      <span class="flex min-w-0 items-center gap-2">
        <span class="truncate font-medium" [attr.title]="t.name">{{ t.name }}</span>
        <span class="shrink-0 font-mono text-xs text-muted-foreground">{{ t.id }}</span>
      </span>
    </ng-template>
  </cw-data-table-column>
  <cw-data-table-column key="status" header="Status" headerHidden [width]="48" [resizable]="false">
    <ng-template cwCell let-t>
      <span class="flex"><cw-status-icon [status]="t.status" /><span class="sr-only">{{ statusLabels[t.status] }}</span></span>
    </ng-template>
  </cw-data-table-column>
  <cw-data-table-column key="priority" header="Priority" sortable [width]="96">
    <ng-template cwCell let-t>
      <span class="flex"><cw-priority-icon [priority]="t.priority" /><span class="sr-only">{{ priorityLabels[t.priority] }}</span></span>
    </ng-template>
  </cw-data-table-column>
  <cw-data-table-column key="due" header="Due date" sortable [width]="112">
    <ng-template cwCell let-t>
      @if (t.late) {
        <span class="flex items-center gap-1 text-xs font-medium text-grenat-text">
          <ng-icon name="phosphorWarningCircleFill" aria-hidden="true" />{{ t.dueLabel }}<span class="sr-only"> (overdue)</span>
        </span>
      } @else {
        <span class="text-xs font-medium text-muted-foreground">{{ t.dueLabel }}</span>
      }
    </ng-template>
  </cw-data-table-column>
  <cw-data-table-column key="estimate" header="Estimate" align="end" sortable [width]="104">
    <ng-template cwCell let-t>
      <span class="tabular-nums">{{ t.estimate }}</span> <span class="text-muted-foreground">pts</span>
    </ng-template>
  </cw-data-table-column>
  <cw-data-table-column key="actions" header="Actions" headerHidden [width]="48" [resizable]="false">
    <ng-template cwCell let-t>
      <button cwButton variant="ghost" size="icon-xs" class="opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100"
              [attr.aria-label]="'Actions for ' + t.id">
        <ng-icon name="phosphorDotsThreeBold" aria-hidden="true" />
      </button>
    </ng-template>
  </cw-data-table-column>`;

/**
 * Constant GROUP
 *
 * @description
 * Projected group header template.
 *
 * @type {string}
 */
const GROUP: string = `
  <ng-template cwDataTableGroup let-key let-label="label">
    <cw-status-icon [status]="key" /><span class="font-medium">{{ label }}</span>
  </ng-template>`;

/** The list view: grouped by status, sorted by due date then priority, one row ticked, “To do” folded. */
export const Grouped: Story = {
  render: () => ({
    props: {
      ...PROPS,
      sort: [
        { key: 'due', dir: 'asc' },
        { key: 'priority', dir: 'desc' },
      ] satisfies CwSort[],
      selection: ['CAD-482'],
      collapsed: ['todo'],
    },
    template: `
      <cw-data-table class="w-full" ariaLabel="Product tasks" [data]="tasks" groupBy="status"
                     [groupLabel]="statusLabel" [groupOrder]="['progress', 'blocked', 'todo']" [page]="null"
                     [rowLabel]="rowLabel" [(sort)]="sort" [(selection)]="selection" [(collapsed)]="collapsed">
        ${GROUP}
        ${COLUMNS}
      </cw-data-table>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      queryByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement | null;
      getByText: (text: string) => HTMLElement;
    } = within(light(canvasElement));
    const todo: HTMLElement = scope.getByRole('button', { name: /To do/ });
    await expect(todo).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(todo);
    await expect(todo).toHaveAttribute('aria-expanded', 'true');
    await expect(scope.getByRole('checkbox', { name: 'Select CAD-488' })).toBeInTheDocument();
  },
};

/** A projected group checkbox remains independent of the disclosure button. */
export const GroupSelection: Story = {
  render: () => ({
    props: { ...PROPS, groupChecks: {} as Record<string, boolean> },
    template: `
      <cw-data-table class="w-full" ariaLabel="Grouped tasks" [data]="tasks" groupBy="status"
                     selectable [groupLabel]="statusLabel" [page]="null" [rowLabel]="rowLabel">
        <ng-template cwDataTableGroupSelection let-key let-label="label">
          <cw-checkbox [ariaLabel]="'Select group ' + label" [checked]="groupChecks[key] ?? false"
                       (checkedChange)="groupChecks[key] = $event" />
        </ng-template>
        ${GROUP}
        ${COLUMNS}
      </cw-data-table>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const theme of ['light', 'dark']) {
      const section: HTMLElement | null = canvasElement.querySelector(`[data-theme="${theme}"]`);
      if (!section) throw new Error('Theme scope missing');
      const scope: {
        getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      } = within(section);
      const checkbox: HTMLElement = scope.getByRole('checkbox', {
        name: 'Select group In progress',
      });
      const disclosure: HTMLElement = scope.getByRole('button', { name: /In progress/ });
      await expect(checkbox).toHaveAttribute('aria-checked', 'false');
      await expect(disclosure).toHaveAttribute('aria-expanded', 'true');
      const cell: HTMLElement | null = disclosure.closest('[role="gridcell"]');
      if (!cell) throw new Error('Group grid cell missing');
      cell.focus();
      await userEvent.tab();
      await expect(checkbox).toHaveFocus();
      await userEvent.keyboard(' ');
      await expect(checkbox).toHaveAttribute('aria-checked', 'true');
      await expect(disclosure).toHaveAttribute('aria-expanded', 'true');
      await userEvent.tab();
      await expect(disclosure).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await expect(disclosure).toHaveAttribute('aria-expanded', 'false');
      await expect(checkbox).toHaveAttribute('aria-checked', 'true');
      await userEvent.tab({ shift: true });
      await userEvent.keyboard(' ');
      await expect(checkbox).toHaveAttribute('aria-checked', 'false');
    }
  },
};

/** Long group names yield to their checkbox, disclosure arrow and count at narrow widths. */
export const NarrowGroupHeaders: Story = {
  render: () => ({
    props: {
      tasks: TASKS,
      groupLabel: (): string => 'DeliveryAndMaintainabilityCertificationForEverySpace',
    },
    template: `
      <div class="w-52 max-w-full">
        @for (project of [false, true]; track project) {
          <cw-data-table class="w-full" ariaLabel="Grouped tasks" [data]="tasks" groupBy="status" [groupLabel]="groupLabel" [page]="null">
            <ng-template cwDataTableGroupSelection let-label="label">
              <cw-checkbox [ariaLabel]="'Select group ' + label" />
            </ng-template>
            @if (project) {
              ${GROUP}
            }
            <cw-data-table-column key="id" header="ID" />
          </cw-data-table>
        }
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const section: HTMLElement = light(canvasElement);
    const grids: HTMLElement[] = within(section).getAllByRole('grid');
    for (const zoom of ['2', '1']) {
      section.style.zoom = zoom;
      for (const [index, grid] of grids.entries()) {
        const disclosure: HTMLElement = within(grid).getAllByRole('button', {
          name: /DeliveryAndMaintainability/,
        })[0];
        const count: Element | null = disclosure.lastElementChild;
        const arrow: Element | null = disclosure.firstElementChild;
        if (!count || !arrow) throw new Error('Missing group controls');
        await expect(Boolean(disclosure.querySelector('cw-status-icon'))).toBe(index === 1);
        const bounds: DOMRect = disclosure.getBoundingClientRect();
        await expect(count.getBoundingClientRect().right).toBeLessThanOrEqual(bounds.right);
        await expect(count.getBoundingClientRect().width).toBeGreaterThan(0);
        await expect(arrow.getBoundingClientRect().width).toBeGreaterThan(0);
      }
    }
  },
};

/** A nonvirtual group revealed by scrolling animates its visible outgoing rows. */
export const ScrolledGroupFold: Story = {
  render: () => ({
    props: {
      rows: Array.from({ length: 60 }, (_, index) => ({
        id: index.toString(),
        name: `Task ${String(index)}`,
        status: `Batch ${String(Math.floor(index / 4))}`,
      })),
    },
    template: `
      <div class="flex h-52 w-full flex-col">
        <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Grouped tasks"
                       [data]="rows" groupBy="status" [page]="null">
          <cw-data-table-column key="name" header="Name" />
        </cw-data-table>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const section: HTMLElement = light(canvasElement);
    const grid: HTMLElement = within(section).getByRole('grid');
    const group: HTMLElement = within(grid).getByRole('button', { name: /^Batch 8 / });
    const scroller: HTMLElement | null = grid.parentElement;
    if (!scroller) throw new Error('Missing table viewport');
    scroller.scrollTop =
      group.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 48;
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          resolve();
        }),
      ),
    );
    await expect(scroller.scrollTop).toBeGreaterThan(scroller.clientHeight);
    await userEvent.click(group);
    await expect(group).toHaveAttribute('aria-expanded', 'false');
    await expect(section.querySelector('[data-cw-fold-exit]')).toHaveTextContent('Task 32');
  },
};

/** A windowed group folds immediately while its rendered rows animate. */
export const VirtualGroupFold: Story = {
  render: () => ({
    props: { ...PROPS },
    template: `
      <div class="flex h-96 w-full flex-col">
        <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Grouped tasks"
                       [data]="tasks" groupBy="status" [groupLabel]="statusLabel"
                       [groupOrder]="['progress', 'blocked', 'todo']" [page]="null" virtual>
          <cw-data-table-column key="name" header="Name" />
        </cw-data-table>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
    } = within(light(canvasElement));
    const grid: HTMLElement = scope.getByRole('grid', { name: 'Grouped tasks' });
    const group: HTMLElement = scope.getByRole('button', { name: /In progress/ });
    const row: HTMLElement = scope.getByRole('gridcell', {
      name: 'Fix the CSV export of tasks',
    });
    const headerRow: HTMLTableRowElement | null = grid.querySelector('thead tr');
    const groupRow: HTMLTableRowElement | null = group.closest('tr');
    if (!headerRow || !groupRow) throw new Error('Header or group row missing');
    await expect(groupRow.getBoundingClientRect().top).toBeCloseTo(
      headerRow.getBoundingClientRect().bottom,
      1,
    );
    await expect(group).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(group);
    await expect(group).toHaveAttribute('aria-expanded', 'false');
    await expect(row).not.toBeInTheDocument();
    const following: HTMLElement | null = scope
      .getByRole('gridcell', { name: 'Migrate the attachments to S3-compatible storage' })
      .closest<HTMLElement>('tr');
    if (!following) throw new Error('Following row missing');
    await waitFor(() => expect(following.getAnimations().length).toBeGreaterThan(0));
    const exit: HTMLElement | null = light(canvasElement).querySelector('[data-cw-fold-exit]');
    await expect(exit).toHaveAttribute('aria-hidden', 'true');
    await userEvent.click(group);
    await expect(group).toHaveAttribute('aria-expanded', 'true');
    await expect(
      scope.getByRole('gridcell', { name: 'Fix the CSV export of tasks' }),
    ).toBeInTheDocument();

    const cell: HTMLElement | null = group.closest<HTMLElement>('[role="gridcell"]');
    if (!cell) throw new Error('Group grid cell missing');
    cell.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(group).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{ArrowRight}');
    await expect(group).toHaveAttribute('aria-expanded', 'true');
    await expect(grid).toHaveAttribute('aria-rowcount', '9');
    await waitFor(() =>
      expect(light(canvasElement).querySelector('[data-cw-fold-exit]')).toBeNull(),
    );
  },
};

/**
 * Interface FoldStoryRow
 *
 * @description
 * A parent or child in the nested-row motion example.
 */
interface FoldStoryRow {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable row identity.
   *
   * @type {string}
   */
  id: string;

  /**
   * Property name
   *
   * @description
   * Visible row name.
   *
   * @type {string}
   */
  name: string;

  /**
   * Property depth
   *
   * @description
   * Nesting depth below a parent row.
   *
   * @type {number}
   */
  depth: number;

  /**
   * Property group
   *
   * @description
   * Group containing the row.
   *
   * @type {string}
   */
  group: string;
  // #endregion
}

/**
 * Function nestedFoldExample
 *
 * @description
 * A consumer-controlled hierarchy whose child can arrive after the parent opens.
 *
 * @param {boolean} customDepth - Whether to provide the depth accessor explicitly.
 * @returns {object} Storybook props and template.
 */
function nestedFoldExample(customDepth: boolean = false): {
  props: {
    rows: FoldStoryRow[];
    topRows: FoldStoryRow[];
    loadedRows: FoldStoryRow[];
    open: boolean;
    loaded: boolean;
    rowDepth: ((row: FoldStoryRow) => number) | null;
  };
  template: string;
} {
  const topRows: FoldStoryRow[] = [
    { id: 'parent', name: 'Main task', depth: 0, group: 'In progress' },
    { id: 'next', name: 'Next task', depth: 0, group: 'In progress' },
  ];
  const loadedRows: FoldStoryRow[] = [
    topRows[0],
    { id: 'child', name: 'Loaded subtask', depth: 1, group: 'In progress' },
    { id: 'grandchild', name: 'Nested subtask', depth: 2, group: 'In progress' },
    topRows[1],
  ];
  return {
    props: {
      rows: topRows,
      topRows,
      loadedRows,
      open: false,
      loaded: false,
      rowDepth: customDepth ? (row: FoldStoryRow): number => row.depth : null,
    },
    template: `
      <div class="flex h-96 w-full flex-col gap-2">
        <button cwButton type="button" (click)="loaded = true; rows = loadedRows" [disabled]="!open">
          Load the subtask
        </button>
        <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Nested tasks"
                       [data]="rows" groupBy="group" [rowDepth]="rowDepth" [page]="null" [selectable]="false" virtual>
          <cw-data-table-column key="name" header="Name">
            <ng-template cwCell let-row>
              @if (row.id === 'parent') {
                <button type="button" [attr.aria-expanded]="open" aria-label="Subtasks"
                        (click)="open = !open; rows = !open ? topRows : loaded ? loadedRows : rows">
                  Subtasks
                </button>
              }
              <span>{{ row.name }}</span>
            </ng-template>
          </cw-data-table-column>
        </cw-data-table>
      </div>`,
  };
}

/** Nested rows arrive after the parent opens and leave immediately on collapse. */
export const VirtualNestedFold: Story = {
  render: () => nestedFoldExample(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      getByText: (text: string) => HTMLElement;
      queryByText: (text: string) => HTMLElement | null;
    } = within(light(canvasElement));
    const grid: HTMLElement = scope.getByRole('grid', { name: 'Nested tasks' });
    const gridScope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      getAllByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement[];
      queryByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement | null;
    } = within(grid);
    const toggle: HTMLElement = scope.getByRole('button', { name: 'Subtasks' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(gridScope.queryByRole('gridcell', { name: 'Loaded subtask' })).toBeNull();
    await userEvent.click(scope.getByRole('button', { name: 'Load the subtask' }));
    await expect(gridScope.getByRole('gridcell', { name: 'Loaded subtask' })).toBeInTheDocument();
    await expect(gridScope.getByRole('gridcell', { name: 'Nested subtask' })).toBeInTheDocument();
    const child: HTMLElement | null = gridScope
      .getByRole('gridcell', { name: 'Loaded subtask' })
      .closest('tr');
    if (!child) throw new Error('Child row missing');
    await waitFor(() => expect(child.getAnimations().length).toBeGreaterThan(0));
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(gridScope.queryByRole('gridcell', { name: 'Loaded subtask' })).toBeNull();
    await expect(gridScope.queryByRole('gridcell', { name: 'Nested subtask' })).toBeNull();
    const exit: HTMLElement | null = light(canvasElement).querySelector('[data-cw-fold-exit]');
    await expect(exit).toHaveAttribute('aria-hidden', 'true');
    await expect(exit?.getAnimations({ subtree: true }).length ?? 0).toBeGreaterThan(0);
    await userEvent.click(toggle);
    await expect(gridScope.getAllByRole('gridcell', { name: 'Loaded subtask' })).toHaveLength(1);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  },
};

/** A consumer's reduced-motion preference keeps group and nested changes immediate. */
export const VirtualFoldReducedMotion: Story = {
  render: () => nestedFoldExample(true),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const root: HTMLElement = document.documentElement;
    const before: string | null = root.getAttribute('data-reduced-motion');
    root.setAttribute('data-reduced-motion', '');
    try {
      const scope: {
        getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
        getByText: (text: string) => HTMLElement;
        queryByText: (text: string) => HTMLElement | null;
      } = within(light(canvasElement));
      const toggle: HTMLElement = scope.getByRole('button', { name: 'Subtasks' });
      await userEvent.click(toggle);
      await userEvent.click(scope.getByRole('button', { name: 'Load the subtask' }));
      await expect(scope.getByText('Loaded subtask')).toBeInTheDocument();
      const child: HTMLElement | null = scope.getByText('Loaded subtask').closest('tr');
      if (!child) throw new Error('Child row missing');
      await expect(child.getAnimations()).toHaveLength(0);
      await userEvent.click(toggle);
      await expect(scope.queryByText('Loaded subtask')).toBeNull();
      const group: HTMLElement = scope.getByRole('button', { name: /In progress/ });
      await userEvent.click(group);
      await expect(group).toHaveAttribute('aria-expanded', 'false');
      await expect(light(canvasElement).querySelector('[data-cw-fold-exit]')).toBeNull();
    } finally {
      if (before === null) root.removeAttribute('data-reduced-motion');
      else root.setAttribute('data-reduced-motion', before);
    }
  },
};

/**
 * Function countRowReads
 *
 * @description
 * Counts `getBoundingClientRect` calls on the rows of one grid until the returned callback
 * restores the browser method. Fold motion is the only data table code that reads row boxes.
 *
 * @param {HTMLElement} grid - Grid whose rows are watched.
 * @returns {{ count: () => number; restore: () => void }} Current count and restore callback.
 */
function countRowReads(grid: HTMLElement): { count: () => number; restore: () => void } {
  const original: PropertyDescriptor | undefined = Object.getOwnPropertyDescriptor(
    Element.prototype,
    'getBoundingClientRect',
  );
  if (!original) throw new Error('getBoundingClientRect missing');
  let reads: number = 0;
  Object.defineProperty(Element.prototype, 'getBoundingClientRect', {
    ...original,
    value: function (this: Element): DOMRect {
      if (this instanceof HTMLTableRowElement && grid.contains(this)) reads += 1;
      return Reflect.apply(original.value as () => DOMRect, this, []);
    },
  });
  return {
    count: (): number => reads,
    restore: (): void => {
      Object.defineProperty(Element.prototype, 'getBoundingClientRect', original);
    },
  };
}

/**
 * Function nextFrames
 *
 * @description
 * Resolves after two animation frames, once the virtual window and its render have settled.
 *
 * @returns {Promise<void>} Settled frame.
 */
function nextFrames(): Promise<void> {
  return new Promise<void>((resolve) =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        resolve();
      }),
    ),
  );
}

/** A long grouped window scrolls without reading row boxes; a fold reads each mounted row at most twice. */
export const VirtualGroupedScroll: Story = {
  render: () => ({
    props: {
      rows: Array.from({ length: 600 }, (_, index: number) => ({
        id: String(index),
        name: `Task ${String(index)}`,
        status: `Batch ${String(Math.floor(index / 100))}`,
      })),
    },
    template: `
      <div class="flex h-96 w-full flex-col">
        <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Task batches"
                       [data]="rows" groupBy="status" [page]="null" virtual>
          <cw-data-table-column key="name" header="Name" />
        </cw-data-table>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const grid: HTMLElement = within(light(canvasElement)).getByRole('grid', {
      name: 'Task batches',
    });
    const scroller: HTMLElement | null = grid.parentElement;
    if (!scroller) throw new Error('Missing table viewport');
    await nextFrames();
    const reads: { count: () => number; restore: () => void } = countRowReads(grid);
    try {
      for (let step: number = 0; step < 30; step += 1) {
        scroller.scrollTop += 120;
        await nextFrames();
      }
      await expect(within(grid).queryByRole('gridcell', { name: 'Task 0' })).toBeNull();
      await expect(grid.querySelectorAll('tr[data-cw-row]').length).toBeLessThan(100);
      scroller.scrollTop = 0;
      await nextFrames();
      await expect(reads.count()).toBe(0);

      const mounted: number = grid.querySelectorAll('tr[data-cw-row]').length;
      const group: HTMLElement = within(grid).getByRole('button', { name: /^Batch 0 / });
      await userEvent.click(group);
      await expect(group).toHaveAttribute('aria-expanded', 'false');
      await nextFrames();
      await nextFrames();
      await expect(reads.count()).toBeGreaterThan(0);
      await expect(reads.count()).toBeLessThanOrEqual(
        mounted + grid.querySelectorAll('tr[data-cw-row]').length,
      );
    } finally {
      reads.restore();
    }
  },
};

/** `[foldMotion]="false"` turns the default fold motion off: groups fold immediately, with no exit layer. */
export const GroupFoldWithoutMotion: Story = {
  render: () => ({
    props: { ...PROPS },
    template: `
      <div class="flex h-96 w-full flex-col">
        <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Grouped tasks"
                       [data]="tasks" groupBy="status" [groupLabel]="statusLabel"
                       [groupOrder]="['progress', 'blocked', 'todo']" [page]="null" virtual
                       [foldMotion]="false">
          <cw-data-table-column key="name" header="Name" />
        </cw-data-table>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const section: HTMLElement = light(canvasElement);
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
    } = within(section);
    const group: HTMLElement = scope.getByRole('button', { name: /In progress/ });
    const following: HTMLElement | null = scope
      .getByRole('gridcell', { name: 'Migrate the attachments to S3-compatible storage' })
      .closest<HTMLElement>('tr');
    if (!following) throw new Error('Following row missing');
    await userEvent.click(group);
    await expect(group).toHaveAttribute('aria-expanded', 'false');
    await nextFrames();
    await expect(following.getAnimations()).toHaveLength(0);
    await expect(section.querySelector('[data-cw-fold-exit]')).toBeNull();
  },
};

/** A long list with windowed rows and keyboard navigation; its fixed-height parent bounds the scroller. */
export const Virtual: Story = {
  render: () => ({
    props: {
      tasks: Array.from({ length: 2000 }, (_, index: number) => ({
        id: `CAD-${String(index + 1)}`,
        name: `Prepare task ${String(index + 1)}`,
        status: 'In progress',
      })),
    },
    template: `
      <div class="flex h-96 flex-col">
        <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="All tasks" [data]="tasks" [page]="null" virtual>
          <cw-data-table-column key="name" header="Name" />
          <cw-data-table-column key="status" header="Status" />
        </cw-data-table>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
    } = within(light(canvasElement));
    const grid: HTMLElement = scope.getByRole('grid', { name: 'All tasks' });
    const first: HTMLElement | null = grid.querySelector(
      '[role="row"][aria-rowindex="2"] [role="gridcell"]',
    );
    if (!first) throw new Error('First body cell missing');
    first.focus();
    await userEvent.keyboard('{Control>}{End}{/Control}');
    await waitFor(async () => {
      await expect(
        document.activeElement?.closest('[role="row"]')?.getAttribute('aria-rowindex'),
      ).toBe(grid.getAttribute('aria-rowcount'));
    });
    await expect(grid.querySelectorAll('tr[role="row"]').length).toBeLessThan(100);
  },
};

/** Flat, sorted by name descending, compact density (32 px rows). */
export const FlatCompact: Story = {
  render: () => ({
    props: { ...PROPS, sort: [{ key: 'name', dir: 'desc' }] satisfies CwSort[] },
    template: `
      <cw-data-table class="w-full" ariaLabel="Sprint tasks" [data]="tasks" density="compact"
                     [page]="null" [rowLabel]="rowLabel" [(sort)]="sort">
        ${COLUMNS}
      </cw-data-table>`,
  }),
};

/** Comfortable density (44 px rows), for touch screens. */
export const Comfortable: Story = {
  render: () => ({
    props: PROPS,
    template: `
      <cw-data-table class="w-full" ariaLabel="Sprint tasks" [data]="tasks" density="comfortable"
                     [page]="null" [rowLabel]="rowLabel">
        ${COLUMNS}
      </cw-data-table>`,
  }),
};

/** Loading: eight shimmer rows at the geometry of the columns, `aria-busy` on the grid. */
export const Loading: Story = {
  render: () => ({
    props: PROPS,
    template: `
      <cw-data-table class="w-full" ariaLabel="Product tasks" [data]="[]" loading [page]="null">
        ${COLUMNS}
      </cw-data-table>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const grid: HTMLElement = within(light(canvasElement)).getByRole('grid', {
      name: 'Product tasks',
    });
    await expect(grid).toHaveAttribute('aria-busy', 'true');
  },
};

/** No row matches the filters: the projected Empty, with its way out. */
export const Empty: Story = {
  render: () => ({
    props: PROPS,
    template: `
      <cw-data-table class="w-full" ariaLabel="Product tasks" [data]="[]" [page]="null">
        ${COLUMNS}
        <cw-empty cwDataTableEmpty size="sm" role="status">
          <cw-empty-header>
            <cw-empty-media><ng-icon name="phosphorFunnelSimpleBold" aria-hidden="true" /></cw-empty-media>
            <cw-empty-title>No tasks match the filters</cw-empty-title>
            <cw-empty-description>3 active filters · 128 tasks in the list</cw-empty-description>
          </cw-empty-header>
          <cw-empty-content>
            <button cwButton variant="outline" size="sm">Clear all</button>
          </cw-empty-content>
        </cw-empty>
      </cw-data-table>`,
  }),
};

/** Loading failed: a destructive Alert in the body with “Retry”. */
export const LoadError: Story = {
  render: () => ({
    props: PROPS,
    template: `
      <cw-data-table class="w-full" ariaLabel="Product tasks" [data]="[]" [page]="null"
                     error="Could not load the tasks">
        ${COLUMNS}
      </cw-data-table>`,
  }),
};

/** Paged (advanced search, administration): “1–2 of 5 tasks”, page size and page controls. */
export const Paginated: Story = {
  render: () => ({
    props: { ...PROPS, page: 1, pageSize: 2 },
    template: `
      <cw-data-table class="w-full" ariaLabel="Search results" [data]="tasks" [pageSizes]="[2, 5]"
                     [rowLabel]="rowLabel" [(page)]="page" [(pageSize)]="pageSize"
                     [texts]="{ pagination: 'Pagination ' + cwTheme }">
        ${COLUMNS}
      </cw-data-table>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      queryByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement | null;
      getByText: (text: string) => HTMLElement;
    } = within(light(canvasElement));
    await expect(scope.getByText('1–2 of 5 tasks')).toBeVisible();
    const nav: HTMLElement = scope.getByRole('navigation', { name: 'Pagination light' });
    await userEvent.click(within(nav).getByRole('button', { name: 'Next page' }));
    await expect(scope.getByText('3–4 of 5 tasks')).toBeVisible();
  },
};

/** A selection: the floating bar with the consumer's actions and their shortcuts. */
export const BulkActions: Story = {
  render: () => ({
    props: { ...PROPS, actions: BULK_ACTIONS, selection: ['CAD-482', 'CAD-479', 'CAD-471'] },
    template: `
      <cw-data-table class="w-full" ariaLabel="Sprint 14 tasks" [data]="tasks" [page]="null"
                     [rowLabel]="rowLabel" [bulkActions]="actions" [(selection)]="selection">
        ${COLUMNS}
      </cw-data-table>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      queryByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement | null;
      getByText: (text: string) => HTMLElement;
    } = within(light(canvasElement));
    const bar: HTMLElement = scope.getByRole('toolbar', { name: 'Selection actions' });
    await expect(bar).toHaveTextContent('3 tasks selected');
    await expect(scope.getByRole('checkbox', { name: 'Select all on this page' })).toHaveAttribute(
      'aria-checked',
      'mixed',
    );
    await expect(within(bar).getByRole('button', { name: /Status/ })).toHaveAttribute(
      'aria-keyshortcuts',
      'S',
    );
  },
};

/** Inline edit: F2 opens the editor, Tab commits and moves in both directions, Escape cancels. */
export const InlineEdit: Story = {
  render: () => ({
    props: {
      ...PROPS,
      rows: [
        ...TASKS,
        ...Array.from({ length: 60 }, (_, index) => ({
          ...TASKS[0],
          id: 'TEST-' + String(index),
          name: 'Task ' + String(index),
        })),
      ],
      edited: '',
    },
    template: `
      <div class="flex h-96 w-full flex-col">
        <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Product tasks" [data]="rows" [page]="null" virtual
                       [rowLabel]="rowLabel" (cellEdit)="edited = $event.value">
          <cw-data-table-column key="name" header="Name" sortable>
            <ng-template cwCell let-t><span class="truncate font-medium">{{ t.name }}</span></ng-template>
            <ng-template cwCellEditor let-t let-commit="commit">
              <input [attr.aria-label]="'Name of ' + t.id" [value]="t.name"
                     class="-mx-1.5 h-7 w-[calc(100%+12px)] rounded-md border border-input bg-background px-[5px] text-sm font-medium outline-hidden focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
                     (keydown.enter)="commit($any($event.target).value)" (blur)="commit($any($event.target).value)" />
            </ng-template>
          </cw-data-table-column>
          <cw-data-table-column key="estimate" header="Estimate" align="end" [width]="104" />
        </cw-data-table>
      </div>
      <p class="text-sm text-muted-foreground">Last value: {{ edited || '—' }}</p>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      queryByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement | null;
      getByText: (text: string) => HTMLElement;
    } = within(light(canvasElement));
    const grid: HTMLElement = scope.getByRole('grid', { name: 'Product tasks' });
    const scroller: HTMLElement | null = grid.parentElement;
    if (!scroller) throw new Error('Missing grid scroller');
    const cell: HTMLElement = scope.getByRole('gridcell', {
      name: 'Fix the CSV export of tasks',
    });
    cell.focus();
    await userEvent.keyboard('{F2}');
    const field: HTMLElement = scope.getByRole('textbox', { name: 'Name of CAD-482' });
    await expect(field).toHaveFocus();
    await userEvent.clear(field);
    await userEvent.type(field, 'Export fixed');
    scroller.scrollTop = scroller.scrollHeight;
    await waitFor(() => expect(scope.getByRole('gridcell', { name: 'Task 59' })).toBeVisible());
    await expect(field).toHaveFocus();
    await userEvent.tab();
    const next: HTMLElement = scope.getByRole('textbox', { name: 'Name of CAD-479' });
    await expect(next).toHaveFocus();
    await expect(scope.getByText('Last value: Export fixed')).toBeVisible();

    await userEvent.clear(next);
    await userEvent.type(next, 'Calendar ready');
    scroller.scrollTop = scroller.scrollHeight;
    await waitFor(() => expect(scope.getByRole('gridcell', { name: 'Task 59' })).toBeVisible());
    await expect(next).toHaveFocus();
    await userEvent.tab({ shift: true });
    const previous: HTMLElement = scope.getByRole('textbox', { name: 'Name of CAD-482' });
    await expect(previous).toHaveFocus();
    await expect(scope.getByText('Last value: Calendar ready')).toBeVisible();

    await userEvent.keyboard('{Escape}');
    await expect(scope.queryByRole('textbox', { name: 'Name of CAD-482' })).toBeNull();
    await expect(
      scope.getByRole('gridcell', { name: 'Fix the CSV export of tasks' }),
    ).toHaveFocus();
  },
};

/** Edit on a single click (`editOn="click"`, mockup `App.dc.html`, the sheet view: “Click a cell
 *  to edit it”); the selection column is 40 px wide. */
export const EditOnClick: Story = {
  render: () => ({
    props: { ...PROPS },
    template: `
      <cw-data-table class="w-full" ariaLabel="Product sheet" editOn="click" [data]="tasks" [page]="null"
                     [rowLabel]="rowLabel">
        <cw-data-table-column key="name" header="Name">
          <ng-template cwCell let-t><span class="truncate font-medium">{{ t.name }}</span></ng-template>
          <ng-template cwCellEditor let-t let-commit="commit">
            <input [attr.aria-label]="'Name of ' + t.id" [value]="t.name"
                   class="-mx-1.5 h-7 w-[calc(100%+12px)] rounded-md border border-input bg-background px-[5px] text-sm font-medium outline-hidden focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
                   (keydown.enter)="commit($any($event.target).value)" (blur)="commit($any($event.target).value)" />
          </ng-template>
        </cw-data-table-column>
        <cw-data-table-column key="estimate" header="Estimate" align="end" [width]="104" />
      </cw-data-table>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
    } = within(light(canvasElement));
    const cell: HTMLElement = scope.getByRole('gridcell', {
      name: 'Fix the CSV export of tasks',
    });
    await userEvent.click(cell);
    await expect(scope.getByRole('textbox', { name: 'Name of CAD-482' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
  },
};

/** An overlay opened from an editor (a popover of suggestions here) keeps its own keys: Tab moves
 *  between its buttons instead of committing the cell and opening the next editor. */
export const OverlayInEditor: Story = {
  decorators: [moduleMetadata({ imports: [CwPopover, CwPopoverTrigger] })],
  render: () => ({
    props: { ...PROPS, edited: '' },
    template: `
      <cw-data-table class="w-full" ariaLabel="Product sheet" [data]="tasks" [page]="null"
                     [rowLabel]="rowLabel" (cellEdit)="edited = $event.value">
        <cw-data-table-column key="name" header="Name">
          <ng-template cwCell let-t><span class="truncate font-medium">{{ t.name }}</span></ng-template>
          <ng-template cwCellEditor let-t let-commit="commit">
            <button cwButton size="sm" variant="outline" [cwPopoverTrigger]="names">Suggestions for {{ t.id }}</button>
            <cw-popover #names ariaLabel="Suggested names">
              <div class="flex flex-col gap-1">
                <button cwButton variant="ghost" (click)="commit('Export fixed')">Export fixed</button>
                <button cwButton variant="ghost" (click)="commit('Export approved')">Export approved</button>
              </div>
            </cw-popover>
          </ng-template>
        </cw-data-table-column>
        <cw-data-table-column key="estimate" header="Estimate" align="end" [width]="104" />
      </cw-data-table>
      <p class="text-sm text-muted-foreground">Last value: {{ edited || '—' }}</p>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      findByRole: (role: string, options?: { name?: string | RegExp }) => Promise<HTMLElement>;
      getByText: (text: string) => HTMLElement;
    } = within(light(canvasElement));
    const cell: HTMLElement = scope.getByRole('gridcell', {
      name: 'Fix the CSV export of tasks',
    });
    cell.focus();
    await userEvent.keyboard('{F2}');
    await userEvent.click(scope.getByRole('button', { name: 'Suggestions for CAD-482' }));
    const panel: HTMLElement = await within(document.body).findByRole('dialog', {
      name: 'Suggested names',
    });
    // The popover renders next to its trigger, inside the cell: its keys bubble through the grid.
    await expect(cell.contains(panel)).toBe(true);
    const first: HTMLElement = within(panel).getByRole('button', { name: 'Export fixed' });
    await waitFor(() => expect(first).toHaveFocus());
    await userEvent.tab();
    await expect(within(panel).getByRole('button', { name: 'Export approved' })).toHaveFocus();
    await expect(cell).toHaveAttribute('data-editing');
    await userEvent.click(within(panel).getByRole('button', { name: 'Export approved' }));
    await expect(scope.getByText('Last value: Export approved')).toBeVisible();
  },
};

/** Keyboard: one tab stop, arrows between cells, Space ticks the row, Escape empties the selection. */
export const Keyboard: Story = {
  render: () => ({
    props: { ...PROPS, selection: [] },
    template: `
      <cw-data-table class="w-full" ariaLabel="Product tasks" [data]="tasks" [page]="null"
                     [rowLabel]="rowLabel" [(selection)]="selection">
        ${COLUMNS}
      </cw-data-table>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      queryByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement | null;
      getByText: (text: string) => HTMLElement;
    } = within(light(canvasElement));
    const tick: HTMLElement = scope.getByRole('checkbox', { name: 'Select CAD-482' });
    const first: HTMLElement | null = tick.closest<HTMLElement>('[role="gridcell"]');
    first?.focus();
    await expect(first).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(scope.getByRole('gridcell', { name: /Fix the CSV export/ })).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(tick).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{Escape}');
    await expect(tick).toHaveAttribute('aria-checked', 'false');
  },
};

/** Sorting: a click sorts ascending, then descending; Shift + click adds a secondary criterion. */
export const Sorting: Story = {
  render: () => ({
    props: { ...PROPS, sort: [] },
    template: `
      <cw-data-table class="w-full" ariaLabel="Product tasks" [data]="tasks" [page]="null"
                     [rowLabel]="rowLabel" [(sort)]="sort">
        ${COLUMNS}
      </cw-data-table>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      queryByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement | null;
      getByText: (text: string) => HTMLElement;
    } = within(light(canvasElement));
    await userEvent.click(scope.getByRole('button', { name: /^Priority/ }));
    await expect(scope.getByRole('columnheader', { name: /Priority/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    // One user session, so the held Shift key reaches the click.
    const user: {
      keyboard: (keys: string) => Promise<void>;
      click: (element: Element) => Promise<void>;
    } = userEvent.setup();
    await user.keyboard('{Shift>}');
    await user.click(scope.getByRole('button', { name: /^Estimate/ }));
    await user.keyboard('{/Shift}');
    await expect(scope.getByRole('button', { name: /^Estimate/ })).toHaveAccessibleName(
      /Estimate.*secondary sort ascending/,
    );
  },
};

/** Columns: resize handles (← → by 8 px, Shift by 32 px), drag a header to reorder. */
export const ResizableColumns: Story = {
  render: () => ({
    props: { ...PROPS, widths: { due: 112 } },
    template: `
      <cw-data-table class="w-full" ariaLabel="Product tasks" [data]="tasks" [page]="null"
                     [rowLabel]="rowLabel" [(columnWidths)]="widths">
        ${COLUMNS}
      </cw-data-table>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      queryByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement | null;
      getByText: (text: string) => HTMLElement;
    } = within(light(canvasElement));
    const handle: HTMLElement = scope.getByRole('separator', {
      name: 'Width of the Due date column',
    });
    handle.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(handle).toHaveAttribute('aria-valuenow', '120');
    await userEvent.keyboard('{Shift>}{ArrowLeft}{/Shift}');
    await expect(handle).toHaveAttribute('aria-valuenow', '88');
  },
};

/** Read only (guests, closed sprint): no checkbox column, no editor. */
export const ReadOnly: Story = {
  render: () => ({
    props: PROPS,
    template: `
      <cw-data-table class="w-full" ariaLabel="Sprint 13 tasks" [data]="tasks" [page]="null"
                     [selectable]="false" [editable]="false" [resizableColumns]="false" [reorderableColumns]="false">
        ${COLUMNS}
      </cw-data-table>`,
  }),
};

/**
 * The list view with its default groups declared (mockup `App.dc.html`): each header reads the
 * count the server knows, “In review” renders without a loaded row, every open group ends with
 * “Add a task”, and the row that has just moved plays `animate-row-in`.
 */
export const DeclaredGroups: Story = {
  render: () => ({
    props: {
      ...PROPS,
      groups: [
        { value: 'progress', count: 14 },
        { value: 'review', label: 'In review' },
        { value: 'blocked', count: 1 },
        { value: 'todo', count: 23 },
      ],
      added: '',
      moved: (task: { id: string }): 'in' | null => (task.id === 'CAD-471' ? 'in' : null),
    },
    template: `
      <div class="grid w-full gap-2">
        <cw-data-table class="w-full" ariaLabel="Product tasks" [data]="tasks" groupBy="status"
                       [groups]="groups" [groupLabel]="statusLabel" [page]="null" [rowLabel]="rowLabel"
                       [rowMotion]="moved" addRow (rowAdd)="added = $event">
          ${GROUP}
          ${COLUMNS}
        </cw-data-table>
        <p class="text-sm text-muted-foreground" role="status">{{ added ? 'New task in ' + added : '' }}</p>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      getAllByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement[];
    } = within(light(canvasElement));
    await expect(scope.getByRole('button', { name: /In progress.*14/ })).toBeInTheDocument();
    await expect(scope.getByRole('button', { name: /In review.*0/ })).toBeInTheDocument();
    const adds: HTMLElement[] = scope.getAllByRole('button', { name: 'Add a task' });
    await expect(adds).toHaveLength(4);
    await userEvent.click(adds[1]);
    await expect(scope.getByRole('status')).toHaveTextContent('New task in review');
  },
};

/**
 * Infinite loading: the windowed list emits `nearEnd` as it nears its last loaded row and the
 * consumer appends the next page, without listening to scroll events.
 */
export const LoadsNextPage: Story = {
  render: () => {
    const page: (from: number) => { id: string; name: string; status: string }[] = (from: number) =>
      Array.from({ length: 100 }, (_, index: number) => ({
        id: `CAD-${String(from + index + 1)}`,
        name: `Prepare task ${String(from + index + 1)}`,
        status: 'todo',
      }));
    return {
      props: {
        tasks: page(0),
        statusLabel: PROPS.statusLabel,
        groups: [{ value: 'todo', count: 300 }],
        more() {
          const story: { tasks: { id: string; name: string; status: string }[] } = this as {
            tasks: { id: string; name: string; status: string }[];
          };
          if (story.tasks.length < 300) story.tasks = [...story.tasks, ...page(story.tasks.length)];
        },
      },
      template: `
        <div class="flex h-96 flex-col">
          <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Tasks to do" [data]="tasks"
                         groupBy="status" [groups]="groups" [groupLabel]="statusLabel" [page]="null"
                         virtual (nearEnd)="more()">
            <cw-data-table-column key="name" header="Name" />
            <cw-data-table-column key="status" header="Status" />
          </cw-data-table>
        </div>`,
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const grid: HTMLElement = within(light(canvasElement)).getByRole('grid', {
      name: 'Tasks to do',
    });
    await expect(grid).toHaveAttribute('aria-rowcount', '102');
    const scroller: HTMLElement | null = grid.parentElement;
    if (!scroller) throw new Error('Scroller missing');
    scroller.scrollTop = scroller.scrollHeight;
    await waitFor(() => expect(grid).toHaveAttribute('aria-rowcount', '202'));
  },
};

/**
 * On a phone, `phoneLayout="grid"` keeps the three-column list of the mockup (`App.dc.html`): the
 * checkbox, the name and the due date under their header, instead of cards.
 */
export const PhoneGrid: Story = {
  parameters: { themes: false },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  render: () => ({
    props: PROPS,
    template: `
      <div data-theme="light" class="bg-background p-4 text-foreground">
        <cw-data-table class="w-full" ariaLabel="Product tasks" [data]="tasks" groupBy="status"
                       [groupLabel]="statusLabel" [page]="null" [rowLabel]="rowLabel"
                       phoneLayout="grid" [phoneColumns]="['due']" addRow>
          ${GROUP}
          ${COLUMNS}
        </cw-data-table>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      queryByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement | null;
    } = within(canvasElement);
    await expect(scope.getByRole('columnheader', { name: /Due date/ })).toBeVisible();
    await expect(scope.getByRole('columnheader', { name: /Name/ })).toBeVisible();
    await expect(scope.queryByRole('columnheader', { name: /Priority/ })).toBeNull();
    // The first column gives up its desktop width: the three columns fit the phone.
    const scroller: HTMLElement | null = scope.getByRole('grid', {
      name: 'Product tasks',
    }).parentElement;
    await expect(scroller?.scrollWidth).toBeLessThanOrEqual(scroller?.clientWidth ?? 0);
    const row: HTMLElement | null = scroller?.querySelector('tr[data-cw-row^="r:"]') ?? null;
    if (!row) throw new Error('Data row missing');
    const name: HTMLElement | null = row.querySelector('[data-cw-col="name"]');
    const due: HTMLElement | null = row.querySelector('[data-cw-col="due"]');
    if (!name || !due) throw new Error('Phone grid cells missing');
    await expect(
      Math.abs(due.getBoundingClientRect().right - row.getBoundingClientRect().right),
    ).toBeLessThan(2);
    name.focus();
    await userEvent.keyboard('{End}');
    await expect(due).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(name).toHaveFocus();
  },
};

/* The sheet view of the mockup (`App.dc.html`, “Sheet”): a sticky footer row with the count of
   tasks, the count of done tasks and the sum of the estimates. */
/**
 * Constant SHEET_COLUMNS
 *
 * @description
 * Columns of the sheet example, with their footer aggregates.
 *
 * @type {string}
 */
const SHEET_COLUMNS: string = `
  <cw-data-table-column key="name" header="Name" [minWidth]="200">
    <ng-template cwCell let-t><span class="truncate font-medium">{{ t.name }}</span></ng-template>
    <ng-template cwFooterCell let-rows>{{ rows.length }} {{ rows.length > 1 ? 'tasks' : 'task' }}</ng-template>
  </cw-data-table-column>
  <cw-data-table-column key="status" header="Status" [width]="120" [footer]="doneCount">
    <ng-template cwCell let-t>
      <span class="flex items-center gap-1.5"><cw-status-icon [status]="t.status" />{{ statusLabels[t.status] }}</span>
    </ng-template>
  </cw-data-table-column>
  <cw-data-table-column key="estimate" header="Estimate" align="end" [width]="112" [footer]="estimateSum" />`;

/** The sheet's footer row: counts and sums of every row, sticky at the bottom of the grid, reached with the arrows. */
export const FooterAggregates: Story = {
  render: () => ({
    props: {
      ...PROPS,
      doneCount: (rows: readonly { status: string }[]): string => {
        const done: number = rows.filter((row) => row.status === 'done').length;
        return `${String(done)} ${done > 1 ? 'done' : 'done'}`;
      },
      estimateSum: (rows: readonly { estimate: number }[]): string =>
        `Σ ${String(rows.reduce((total, row) => total + row.estimate, 0))} pts`,
    },
    template: `
      <cw-data-table class="h-80 w-full" ariaLabel="Product task sheet" [data]="tasks"
                     [page]="null" [rowLabel]="rowLabel" [selectable]="false">
        ${SHEET_COLUMNS}
      </cw-data-table>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const grid: HTMLElement = within(light(canvasElement)).getByRole('grid', {
      name: 'Product task sheet',
    });
    const footer: HTMLElement | null = grid.querySelector('tfoot tr');
    if (!footer) throw new Error('Footer row missing');
    await expect(footer).toHaveAttribute('aria-rowindex', grid.getAttribute('aria-rowcount'));
    const cells: HTMLElement[] = within(footer).getAllByRole('gridcell');
    await expect(cells[0]).toHaveTextContent(`${String(TASKS.length)} tasks`);
    await userEvent.tab();
    await userEvent.keyboard('{Control>}{End}{/Control}');
    await expect(cells[cells.length - 1]).toHaveFocus();
  },
};

/** A right click, Shift + F10 or the Menu key on a row opens its menu, the same actions as its `…` button. */
export const RowContextMenu: Story = {
  render: () => ({
    props: { ...PROPS, picked: '' },
    template: `
      <div class="grid gap-2">
        <cw-data-table class="w-full" ariaLabel="Sprint tasks" [data]="tasks" [page]="null"
                       [rowLabel]="rowLabel" [rowContextMenu]="rowMenu">
          ${COLUMNS}
        </cw-data-table>
        <cw-menu #rowMenu ariaLabel="Task actions">
          <button cwMenuItem (triggered)="picked = rowMenu.data()?.id">Open</button>
          <button cwMenuItem (triggered)="picked = rowMenu.data()?.id">Copy link</button>
          <cw-menu-separator />
          <button cwMenuItem variant="destructive">Delete</button>
        </cw-menu>
        <span class="text-sm text-muted-foreground" role="status">Choisie : {{ picked || '—' }}</span>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const grid: HTMLElement = within(scope).getByRole('grid', { name: 'Sprint tasks' });
    const row: HTMLElement | null = grid.querySelector('tr[data-cw-row^="r:"]');
    const cell: HTMLElement | null = row?.querySelector('[data-cw-col="priority"]') ?? null;
    if (!row || !cell) throw new Error('Data row missing');
    cell.focus();
    await userEvent.keyboard('{Shift>}{F10}{/Shift}');
    const open: HTMLElement = await within(document.body).findByRole('menuitem', {
      name: 'Open',
    });
    await expect(open).toHaveFocus();
    await expect(row).toHaveAttribute('data-context-menu', 'open');
    await userEvent.keyboard('{Enter}');
    await expect(within(scope).getByRole('status')).toHaveTextContent(`Choisie : ${TASKS[0].id}`);
    await expect(cell).toHaveFocus();
  },
};

/**
 * The sheet of the mockup: header titles (`headerTitle`, “Sort by Status”, “Custom field
 * · Points”) and custom field columns added to a virtual table after it rendered, each with a bound
 * `key`.
 */
export const HeaderTitlesAndLateColumns: Story = {
  render: () => ({
    props: {
      fields: [] as string[],
      tasks: Array.from({ length: 200 }, (_, index: number) => ({
        id: `CAD-${String(index + 1)}`,
        name: `Prepare task ${String(index + 1)}`,
        status: 'In progress',
        points: (index % 5) + 1,
      })),
    },
    template: `
      <div class="flex h-96 flex-col gap-2">
        <button cwButton variant="outline" class="self-start" (click)="fields = fields.length ? [] : ['points']">
          {{ fields.length ? 'Remove the fields' : 'Add the Points field' }}
        </button>
        <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Sheet" [data]="tasks" [page]="null" virtual>
          <cw-data-table-column key="name" header="Name" sortable headerTitle="Sort by Name" />
          <cw-data-table-column key="status" header="Status" sortable headerTitle="Sort by Status" />
          @for (field of fields; track field) {
            <cw-data-table-column [key]="field" header="Points" align="end" [headerTitle]="'Custom field · Points'">
              <ng-template cwCell let-task>{{ task.points }}</ng-template>
            </cw-data-table-column>
          }
        </cw-data-table>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
    } = within(light(canvasElement));
    await expect(scope.getByRole('columnheader', { name: /Status/ })).toHaveAttribute(
      'title',
      'Sort by Status',
    );
    await userEvent.click(scope.getByRole('button', { name: 'Add the Points field' }));
    await expect(
      await within(light(canvasElement)).findByRole('columnheader', { name: /^Points/ }),
    ).toHaveAttribute('title', 'Custom field · Points');
  },
};

/**
 * Constant SHEET_VIEWPORTS
 *
 * @description
 * The two widths the sheet is reviewed at: the mockup's 1440 px desktop artboard and a 375 px
 * phone.
 *
 * @type {Record<string, { name: string; styles: { width: string; height: string }; type: 'desktop' | 'mobile' }>}
 */
const SHEET_VIEWPORTS: Record<
  string,
  { name: string; styles: { width: string; height: string }; type: 'desktop' | 'mobile' }
> = {
  desktop1440: {
    name: 'Desktop 1440',
    styles: { width: '1440px', height: '900px' },
    type: 'desktop',
  },
  phone375: { name: 'Phone 375', styles: { width: '375px', height: '812px' }, type: 'mobile' },
};

/**
 * Constant SHEET_PROPS
 *
 * @description
 * Rows of the sheet with its two custom fields, “Points” (number) and “Client” (text), and the
 * footer aggregates (mockup `App.dc.html`, `TBL_COLS`).
 *
 * @type {Record<string, unknown>}
 */
const SHEET_PROPS: Record<string, unknown> = {
  ...PROPS,
  tasks: TASKS.map((task, index: number) => ({
    ...task,
    points: [5, 3, 2, 5, 3][index],
    client: ['Atelier Nord', 'Internal', 'Atelier Nord', 'Brasserie du Port', 'Internal'][index],
  })),
  estimateSum: (rows: readonly { estimate: number }[]): string =>
    `Σ ${String(rows.reduce((total, row) => total + row.estimate, 0))} h`,
  pointsSum: (rows: readonly { points: number }[]): string =>
    `Σ ${String(rows.reduce((total, row) => total + row.points, 0))}`,
};

/* The sheet of the mockup (`App.dc.html`, “Sheet”, `TBL_COLS`): the name pinned at the left,
   then the task fields and the two custom fields, whose headers carry their type icon. */
/**
 * Constant SHEET_GRID_COLUMNS
 *
 * @description
 * Columns of the sheet grid, at the mockup's widths, with header templates and footer aggregates.
 *
 * @type {string}
 */
const SHEET_GRID_COLUMNS: string = `
  <cw-data-table-column key="name" header="Name" sortable [width]="320">
    <ng-template cwCell let-t>
      <span class="flex min-w-0 items-center gap-1.5">
        <cw-status-icon [status]="t.status" /><span class="truncate font-medium">{{ t.name }}</span>
        <span class="shrink-0 font-mono text-xs text-muted-foreground">{{ t.id }}</span>
      </span>
    </ng-template>
    <ng-template cwFooterCell let-rows>{{ rows.length }} {{ rows.length > 1 ? 'tasks' : 'task' }}</ng-template>
  </cw-data-table-column>
  <cw-data-table-column key="status" header="Status" sortable [width]="148">
    <ng-template cwCell let-t>
      <span class="flex items-center gap-1.5"><cw-status-icon [status]="t.status" />{{ statusLabels[t.status] }}</span>
    </ng-template>
  </cw-data-table-column>
  <cw-data-table-column key="priority" header="Priority" sortable [width]="128">
    <ng-template cwCell let-t>
      <span class="flex items-center gap-1.5"><cw-priority-icon [priority]="t.priority" />{{ priorityLabels[t.priority] }}</span>
    </ng-template>
  </cw-data-table-column>
  <cw-data-table-column key="due" header="Due date" sortable [width]="136">
    <ng-template cwCell let-t><span [class.text-grenat-text]="t.late">{{ t.dueLabel }}</span></ng-template>
  </cw-data-table-column>
  <cw-data-table-column key="estimate" header="Estimate" align="end" sortable [width]="112" [footer]="estimateSum">
    <ng-template cwCell let-t>{{ t.estimate }} h</ng-template>
  </cw-data-table-column>
  <cw-data-table-column key="points" header="Points" align="end" sortable [width]="96" [footer]="pointsSum"
                        headerTitle="Custom field · Sort by points">
    <ng-template cwHeaderCell let-header>
      <ng-icon name="phosphorHashBold" size="12" aria-hidden="true" /><span class="truncate">{{ header }}</span>
    </ng-template>
  </cw-data-table-column>
  <cw-data-table-column key="client" header="Client" sortable [width]="172"
                        headerTitle="Custom field · Sort by client">
    <ng-template cwHeaderCell let-header>
      <ng-icon name="phosphorTextTBold" size="12" aria-hidden="true" /><span class="truncate">{{ header }}</span>
    </ng-template>
  </cw-data-table-column>`;

/**
 * Constant SHEET_TEMPLATE
 *
 * @description
 * The sheet grid: a line on every cell, the name pinned, the whole grid on a phone.
 *
 * @type {string}
 */
const SHEET_TEMPLATE: string = `
  <cw-data-table class="h-96 w-full" ariaLabel="Product task sheet" [data]="tasks"
                 [page]="null" [rowLabel]="rowLabel" [selectable]="false" editOn="click"
                 cellBorders [stickyColumns]="1" phoneLayout="scroll">
    ${SHEET_GRID_COLUMNS}
  </cw-data-table>`;

/**
 * Interface SheetParts
 *
 * @description
 * The parts of a sheet story that its play function checks.
 */
interface SheetParts {
  // #region Properties
  /**
   * Property grid
   *
   * @description
   * The grid of the light theme.
   *
   * @type {HTMLElement}
   * @readonly
   */
  readonly grid: HTMLElement;

  /**
   * Property scroller
   *
   * @description
   * The element that scrolls the grid.
   *
   * @type {HTMLElement}
   * @readonly
   */
  readonly scroller: HTMLElement;

  /**
   * Property names
   *
   * @description
   * The name cells of the header, first data and footer rows.
   *
   * @type {HTMLElement[]}
   * @readonly
   */
  readonly names: HTMLElement[];

  /**
   * Property statuses
   *
   * @description
   * The status cells of the header, first data and footer rows.
   *
   * @type {HTMLElement[]}
   * @readonly
   */
  readonly statuses: HTMLElement[];
  // #endregion
}

/**
 * Function sheetParts
 *
 * @description
 * Finds the parts of the light sheet a play function checks.
 *
 * @param {HTMLElement} canvasElement - Canvas containing the themed examples.
 * @returns {SheetParts} The grid, its scroller, and the name and status cells of the header, first data and footer rows.
 */
function sheetParts(canvasElement: HTMLElement): SheetParts {
  const grid: HTMLElement = within(light(canvasElement)).getByRole('grid', {
    name: 'Product task sheet',
  });
  const scroller: HTMLElement | null = grid.parentElement;
  const rows: (HTMLElement | null)[] = [
    grid.querySelector<HTMLElement>('thead tr'),
    grid.querySelector<HTMLElement>('tbody tr[data-cw-row^="r:"]'),
    grid.querySelector<HTMLElement>('tfoot tr'),
  ];
  const cell: (row: HTMLElement | null, key: string) => HTMLElement = (
    row: HTMLElement | null,
    key: string,
  ): HTMLElement => {
    const found: HTMLElement | null =
      row?.querySelector<HTMLElement>(`[data-cw-col="${key}"]`) ?? null;
    if (!found) throw new Error(`Sheet cell ${key} missing`);
    return found;
  };
  if (!scroller) throw new Error('Sheet scroller missing');
  return {
    grid,
    scroller,
    names: rows.map((row) => cell(row, 'name')),
    statuses: rows.map((row) => cell(row, 'status')),
  };
}

/**
 * Function checkPinnedName
 *
 * @description
 * Scrolls the sheet sideways and checks that the header, body and footer name cells stay at the
 * left edge while the status cells move under them.
 *
 * @param {HTMLElement} canvasElement - Canvas containing the themed examples.
 */
async function checkPinnedName(canvasElement: HTMLElement): Promise<void> {
  const { scroller, names, statuses }: SheetParts = sheetParts(canvasElement);
  await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
  // The rows' entrance animation moves them for a moment: measure once they are in place.
  await Promise.all(scroller.getAnimations({ subtree: true }).map((motion) => motion.finished));
  scroller.scrollLeft = 0;
  await waitFor(() => expect(scroller.scrollLeft).toBe(0));
  const before: number[] = names.map((cell) => cell.getBoundingClientRect().left);
  const statusBefore: number = statuses[1].getBoundingClientRect().left;
  scroller.scrollLeft = 200;
  await waitFor(() => expect(scroller.scrollLeft).toBeGreaterThan(190));
  const moved: number = scroller.scrollLeft;
  await expect(
    names.map((cell, index: number) =>
      Math.round(cell.getBoundingClientRect().left - before[index]),
    ),
  ).toEqual([0, 0, 0]);
  await expect(
    Math.abs(statuses[1].getBoundingClientRect().left - (statusBefore - moved)),
  ).toBeLessThan(1);
  // The pinned cell is opaque: the scrolled status cell passes under it.
  const name: DOMRect = names[1].getBoundingClientRect();
  const hit: Element | null = document.elementFromPoint(name.left + 8, name.top + name.height / 2);
  await expect(names[1].contains(hit)).toBe(true);
}

/**
 * Function checkPinnedLine
 *
 * @description
 * Checks that a pinned cell draws its right line with the same width and color as a scrolled
 * cell, without a box shadow.
 *
 * @param {HTMLElement} pinned - Pinned cell whose right line is checked.
 * @param {HTMLElement} scrolled - Cell of a scrolled column with `cellBorders`, the reference line.
 */
async function checkPinnedLine(pinned: HTMLElement, scrolled: HTMLElement): Promise<void> {
  const grid: HTMLElement | null = pinned.closest('table');
  if (!grid) throw new Error('Table missing');
  const line: CSSStyleDeclaration =
    getComputedStyle(grid).borderCollapse === 'separate'
      ? getComputedStyle(pinned)
      : getComputedStyle(pinned, '::after');
  const reference: CSSStyleDeclaration = getComputedStyle(scrolled);
  await expect(getComputedStyle(pinned).boxShadow).toBe('none');
  if (getComputedStyle(grid).borderCollapse !== 'separate') {
    await expect(line.position).toBe('absolute');
    await expect(line.borderBottomWidth).toBe('0px');
  }
  await expect(line.borderRightStyle).toBe('solid');
  await expect(line.borderRightWidth).toBe(reference.borderRightWidth);
  await expect(line.borderRightColor).toBe(reference.borderRightColor);
}

/**
 * Function separatedLine
 *
 * @description
 * Finds the line along one side of a cell's row in a separated grid: the cell's own bottom border,
 * the rule on top of the footer group, or the bottom border of the cell above it, in the previous
 * displayed row (a hidden virtual spacer skipped).
 *
 * @param {HTMLElement} cell - Cell whose row line is read.
 * @param {'bottom' | 'top'} side - Side of the row the line is on.
 * @returns {{ width: string; style: string; color: string }} Width, style and color of the line.
 */
function separatedLine(
  cell: HTMLElement,
  side: 'bottom' | 'top',
): { width: string; style: string; color: string } {
  const bottom: (style: CSSStyleDeclaration) => { width: string; style: string; color: string } = (
    style: CSSStyleDeclaration,
  ) => ({
    width: style.borderBottomWidth,
    style: style.borderBottomStyle,
    color: style.borderBottomColor,
  });
  if (side === 'bottom') return bottom(getComputedStyle(cell));
  const foot: HTMLElement | null = cell.closest('tfoot');
  if (foot) {
    const rule: CSSStyleDeclaration = getComputedStyle(foot, '::before');
    return { width: rule.borderTopWidth, style: rule.borderTopStyle, color: rule.borderTopColor };
  }
  const grid: HTMLElement | null = cell.closest('table');
  const row: HTMLElement | null = cell.closest('tr');
  if (!grid || !row) throw new Error('Row missing');
  const rows: HTMLTableRowElement[] = Array.from(grid.querySelectorAll('tr')).filter(
    (candidate) => candidate.getBoundingClientRect().height > 0,
  );
  const index: number = rows.indexOf(row as HTMLTableRowElement);
  if (index < 1) throw new Error('Row above missing');
  const above: HTMLTableRowElement = rows[index - 1];
  const middle: number =
    (cell.getBoundingClientRect().left + cell.getBoundingClientRect().right) / 2;
  const over: HTMLTableCellElement | undefined = Array.from(above.cells).find((candidate) => {
    const box: DOMRect = candidate.getBoundingClientRect();
    return box.left <= middle && middle < box.right;
  });
  if (!over) throw new Error('Cell above missing');
  return bottom(getComputedStyle(over));
}

/**
 * Constant TRANSPARENT
 *
 * @description
 * Computed value of a transparent color.
 *
 * @type {string}
 */
const TRANSPARENT: string = 'rgba(0, 0, 0, 0)';

/**
 * Function checkRowLine
 *
 * @description
 * Checks how a cell takes part in the line along one side of its row. In a collapsed grid, a cell
 * that draws the line itself (`own`) makes its collapsed edge on that side transparent and draws a
 * 1 px border on its `::before` along its padding box, which moves with the cell when it sticks.
 * In a separated grid the line is the native bottom
 * border of the cell above it, or the rule on top of the footer group, and no cell draws its own.
 * A play function cannot read pixels, so the pull request records the pixel reads.
 *
 * @param {HTMLElement} cell - Cell whose line is checked.
 * @param {HTMLElement} reference - Element whose right border color, set by the base layer for every element, is the line color.
 * @param {'bottom' | 'top'} side - Side of the row the line is on.
 * @param {boolean} own - Whether the cell draws the line itself, in a collapsed grid.
 * @param {string} [lineColor] - Expected color of a separated grid's line, when it is not the
 * reference's: transparent under the last row of a grid marked `data-cw-flush`.
 */
async function checkRowLine(
  cell: HTMLElement,
  reference: HTMLElement,
  side: 'bottom' | 'top',
  own: boolean,
  lineColor: string = getComputedStyle(reference).borderRightColor,
): Promise<void> {
  const color: 'borderBottomColor' | 'borderTopColor' =
    side === 'bottom' ? 'borderBottomColor' : 'borderTopColor';
  const width: 'borderBottomWidth' | 'borderTopWidth' =
    side === 'bottom' ? 'borderBottomWidth' : 'borderTopWidth';
  const style: 'borderBottomStyle' | 'borderTopStyle' =
    side === 'bottom' ? 'borderBottomStyle' : 'borderTopStyle';
  const grid: HTMLElement | null = cell.closest('table');
  if (!grid) throw new Error('Table missing');
  const computed: CSSStyleDeclaration = getComputedStyle(cell);
  const before: CSSStyleDeclaration = getComputedStyle(cell, '::before');
  await expect(computed.boxShadow).toBe('none');
  if (getComputedStyle(grid).borderCollapse === 'separate') {
    await expect(before[width]).toBe('0px');
    await expect(separatedLine(cell, side)).toEqual({
      width: '1px',
      style: 'solid',
      color: lineColor,
    });
    return;
  }
  await expect(computed[style]).not.toBe('hidden');
  if (own) {
    await expect(computed[width]).toBe('1px');
    await expect(computed[color]).toBe('rgba(0, 0, 0, 0)');
    await expect(before.position).toBe('absolute');
    await expect(before[side]).toBe('0px');
    await expect(before[style]).toBe('solid');
    await expect(before[width]).toBe('1px');
    await expect(before[color]).toBe(lineColor);
  } else {
    // No transparent 1 px edge over the row's line, and no line of its own.
    await expect(computed[width] === '1px' && computed[color] === 'rgba(0, 0, 0, 0)').toBe(false);
    await expect(before[width]).toBe('0px');
  }
}

/**
 * The sheet of the mockup (`App.dc.html`, “Sheet”) at 1440 px: a line on every header, body and
 * footer cell (`cellBorders`), the name pinned at the left while the grid scrolls sideways
 * (`stickyColumns`), and the type icon of the custom fields before their label
 * (`ng-template[cwHeaderCell]`), inside the built-in sort button.
 */
export const Sheet: Story = {
  parameters: { viewport: { options: SHEET_VIEWPORTS } },
  globals: { viewport: { value: 'desktop1440', isRotated: false } },
  render: () => ({ props: SHEET_PROPS, template: SHEET_TEMPLATE }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { grid, scroller, names, statuses }: SheetParts = sheetParts(canvasElement);
    for (const cell of statuses) {
      await expect(getComputedStyle(cell).borderRightWidth).toBe('1px');
    }
    // The pinned column carries its right line as the other columns pass underneath it.
    for (const cell of names) await checkPinnedLine(cell, statuses[0]);
    const points: HTMLElement = within(grid).getByRole('columnheader', { name: /Points/ });
    await expect(points.querySelector('button ng-icon[name="phosphorHashBold"]')).not.toBeNull();
    await expect(points).toHaveAttribute('aria-sort', 'none');
    await userEvent.click(within(points).getByRole('button', { name: /Points/ }));
    await expect(points).toHaveAttribute('aria-sort', 'ascending');

    await checkPinnedName(canvasElement);
    // Scrolled sideways, the header, row and footer keep their rules without extra cell shadows.
    for (const cell of [names[0], statuses[0]])
      await checkRowLine(cell, statuses[0], 'bottom', true);
    for (const cell of [names[2], statuses[2]]) await checkRowLine(cell, statuses[0], 'top', true);
    // The sort above reordered the rows: take the first row again.
    await checkRowLine(sheetParts(canvasElement).names[1], statuses[0], 'top', false);
    const second: HTMLElement | undefined = Array.from(
      grid.querySelectorAll<HTMLElement>('tbody tr[data-cw-row^="r:"]'),
    ).at(1);
    const secondName: HTMLElement | null =
      second?.querySelector<HTMLElement>('[data-cw-col="name"]') ?? null;
    const secondStatus: HTMLElement | null =
      second?.querySelector<HTMLElement>('[data-cw-col="status"]') ?? null;
    if (!secondName || !secondStatus) throw new Error('Second row missing');
    await checkRowLine(secondName, statuses[0], 'top', true);
    await checkRowLine(secondStatus, statuses[0], 'top', false);
    // A focused cell of a scrolled column comes out from under the pinned name.
    names[1].focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(statuses[1]).toHaveFocus();
    await waitFor(() =>
      expect(statuses[1].getBoundingClientRect().left).toBeGreaterThanOrEqual(
        names[1].getBoundingClientRect().right - 1,
      ),
    );
    await expect(scroller.scrollLeft).toBeLessThan(190);
  },
};

/**
 * The same sheet on a 375 px phone with `phoneLayout="scroll"`: the whole grid under its header,
 * scrolling sideways with the name pinned, instead of cards.
 */
export const SheetPhone: Story = {
  parameters: { viewport: { options: SHEET_VIEWPORTS } },
  globals: { viewport: { value: 'phone375', isRotated: false } },
  render: () => ({ props: SHEET_PROPS, template: SHEET_TEMPLATE }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { grid, names }: SheetParts = sheetParts(canvasElement);
    await expect(within(grid).getByRole('columnheader', { name: /Client/ })).toBeInTheDocument();
    await expect(names[0]).toBeVisible();
    await expect(getComputedStyle(names[1]).position).toBe('sticky');
    await checkPinnedName(canvasElement);
  },
};

/**
 * Function clientBottom
 *
 * @description
 * Bottom of a scroller's client area in viewport coordinates: its border box bottom less its bottom
 * border and, with classic scrollbars, the horizontal scrollbar under it. With overlay scrollbars
 * and no border, its border box bottom.
 *
 * @param {HTMLElement} scroller - The scroller.
 * @returns {number} Bottom of the client area, in CSS pixels.
 */
function clientBottom(scroller: HTMLElement): number {
  return scroller.getBoundingClientRect().top + scroller.clientTop + scroller.clientHeight;
}

/**
 * The sheet with three tasks and `fillHeight`, in a flex column like the app's sheet view: the
 * grid stretches to its scroll area, the column lines run down to the footer row, and the footer
 * sits at the bottom instead of right under the last row. Virtual scrolling stays on.
 */
export const SheetFillHeight: Story = {
  parameters: { viewport: { options: SHEET_VIEWPORTS } },
  globals: { viewport: { value: 'desktop1440', isRotated: false } },
  render: () => ({
    props: { ...SHEET_PROPS, tasks: (SHEET_PROPS['tasks'] as unknown[]).slice(0, 3) },
    template: `
      <div class="flex h-96 w-[600px] max-w-full flex-col">
        <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Product task sheet"
                       [data]="tasks" [page]="null" [rowLabel]="rowLabel" [selectable]="false"
                       editOn="click" virtual fillHeight cellBorders [stickyColumns]="1"
                       phoneLayout="scroll">
          ${SHEET_GRID_COLUMNS}
        </cw-data-table>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const grid: HTMLElement = within(light(canvasElement)).getByRole('grid', {
      name: 'Product task sheet',
    });
    const scroller: HTMLElement | null = grid.parentElement;
    if (!scroller) throw new Error('Scroller missing');
    const footer: HTMLElement | null = grid.querySelector<HTMLElement>('tfoot tr');
    const filler: HTMLElement | null = grid.querySelector<HTMLElement>('tbody[data-cw-fill]');
    if (!footer || !filler) throw new Error('Footer or filler missing');
    // The grid fills its scroll area without overflowing it, the footer at the bottom.
    await expect(scroller.scrollHeight).toBe(scroller.clientHeight);
    await expect(
      Math.round(clientBottom(scroller) - footer.getBoundingClientRect().bottom),
    ).toBeLessThanOrEqual(1);
    // The data rows keep their height; the filler takes the rest and carries the lines.
    const rows: HTMLElement[] = Array.from(
      grid.querySelectorAll<HTMLElement>('tbody tr[data-cw-row^="r:"]'),
    );
    await expect(rows).toHaveLength(3);
    for (const row of rows) await expect(Math.round(row.getBoundingClientRect().height)).toBe(36);
    await expect(filler.getBoundingClientRect().height).toBeGreaterThan(150);
    await expect(filler).toHaveAttribute('aria-hidden', 'true');
    const [name, status]: HTMLElement[] = Array.from(filler.querySelectorAll<HTMLElement>('td'));
    await checkPinnedLine(name, status);
    await expect(getComputedStyle(status).borderRightWidth).toBe('1px');
    // The filler follows the last row; the footer rule moves with the sticky group.
    await checkRowLine(name, status, 'top', true);
    await checkRowLine(status, status, 'top', false);
    const [footName, footStatus]: HTMLElement[] = Array.from(
      footer.querySelectorAll<HTMLElement>('td'),
    );
    for (const cell of [footName, footStatus]) await checkRowLine(cell, status, 'top', true);
    await expect(getComputedStyle(grid).borderCollapse).toBe('separate');
    const footerGroup: HTMLElement | null = footer.closest('tfoot');
    if (!footerGroup) throw new Error('Footer group missing');
    await expect(getComputedStyle(footerGroup, '::before').borderTopWidth).toBe('1px');
    const pinned: HTMLElement[] = rows.map((row) => {
      const cell: HTMLElement | null = row.querySelector<HTMLElement>('[data-cw-col="name"]');
      if (!cell) throw new Error('Pinned cell missing');
      return cell;
    });
    await Promise.all(scroller.getAnimations({ subtree: true }).map((motion) => motion.finished));
    for (const left of [0, 200]) {
      scroller.scrollLeft = left;
      await waitFor(() => expect(Math.abs(scroller.scrollLeft - left)).toBeLessThan(2));
      for (const cell of [...pinned, name, footName]) {
        await expect(
          Math.abs(cell.getBoundingClientRect().right - name.getBoundingClientRect().right),
        ).toBeLessThan(0.5);
        await checkPinnedLine(cell, status);
      }
      for (const cell of pinned) {
        await expect(getComputedStyle(cell).borderBottomWidth).toBe('1px');
      }
    }
    // Rows and row count ignore the filler: one header, three tasks, one footer.
    await expect(within(grid).getAllByRole('row')).toHaveLength(5);
    await expect(grid).toHaveAttribute('aria-rowcount', '5');
  },
};

/**
 * Narrow columns whose cells hold a control past their width, the name pinned at the left: a
 * focused control comes into view inside its cell, pinned or scrolled, since a cell clips its
 * content as a scroll container rather than with `overflow: clip`.
 */
export const FocusInNarrowCells: Story = {
  render: () => ({
    props: SHEET_PROPS,
    template: `
      <cw-data-table class="w-[480px] max-w-full" ariaLabel="Narrow columns" [data]="tasks"
                     [page]="null" [rowLabel]="rowLabel" [selectable]="false" [stickyColumns]="1"
                     phoneLayout="scroll">
        <cw-data-table-column key="name" header="Name" [width]="120">
          <ng-template cwCell let-t>
            <span class="inline-block w-48 align-middle">{{ t.name }}</span>
            <button type="button" class="ml-2 underline">Open</button>
          </ng-template>
        </cw-data-table-column>
        <cw-data-table-column key="status" header="Status" [width]="120">
          <ng-template cwCell let-t>
            <span class="inline-block w-48 align-middle">{{ statusLabels[t.status] }}</span>
            <button type="button" class="ml-2 underline">Change</button>
          </ng-template>
        </cw-data-table-column>
        <cw-data-table-column key="due" header="Due date" [width]="160">
          <ng-template cwCell let-t>{{ t.dueLabel }}</ng-template>
        </cw-data-table-column>
        <cw-data-table-column key="client" header="Client" [width]="200" />
      </cw-data-table>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const grid: HTMLElement = within(light(canvasElement)).getByRole('grid', {
      name: 'Narrow columns',
    });
    const row: HTMLElement | null = grid.querySelector<HTMLElement>('tbody tr[data-cw-row^="r:"]');
    if (!row) throw new Error('Row missing');
    for (const [key, label] of [
      ['name', 'Open'],
      ['status', 'Change'],
    ]) {
      const cell: HTMLElement | null = row.querySelector<HTMLElement>(`[data-cw-col="${key}"]`);
      if (!cell) throw new Error(`Cell ${key} missing`);
      const control: HTMLElement = within(cell).getByRole('button', { name: label });
      // The control starts past the cell's right edge, hidden by the cell.
      await expect(control.getBoundingClientRect().left).toBeGreaterThan(
        cell.getBoundingClientRect().right,
      );
      control.focus();
      await expect(control).toHaveFocus();
      // Focus scrolls the cell's content until the control lies inside the cell.
      await waitFor(() => expect(cell.scrollLeft).toBeGreaterThan(0));
      const box: DOMRect = cell.getBoundingClientRect();
      const inner: DOMRect = control.getBoundingClientRect();
      await expect(inner.left).toBeGreaterThanOrEqual(box.left - 1);
      await expect(inner.right).toBeLessThanOrEqual(box.right + 1);
    }
  },
};

/**
 * Function fillHeightOneRow
 *
 * @description
 * Renders one task with `fillHeight` and the footer aggregates in the `cards` phone layout, the
 * name pinned from 768 px up, in a flex column like the app's sheet view.
 *
 * @param {boolean} cellBorders - Whether every cell has its column line (`cellBorders`).
 * @returns {{ props: Record<string, unknown>; template: string }} The story's props and template.
 */
function fillHeightOneRow(cellBorders: boolean): {
  props: Record<string, unknown>;
  template: string;
} {
  return {
    props: { ...SHEET_PROPS, tasks: (SHEET_PROPS['tasks'] as unknown[]).slice(0, 1) },
    template: `
      <div class="flex h-96 flex-col">
        <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Product task sheet"
                       [data]="tasks" [page]="null" [rowLabel]="rowLabel" [selectable]="false"
                       editOn="click" virtual fillHeight ${cellBorders ? 'cellBorders' : ''}
                       [stickyColumns]="1">
          ${SHEET_GRID_COLUMNS}
        </cw-data-table>
      </div>`,
  };
}

/**
 * Function checkFillHeightOneRow
 *
 * @description
 * Checks the one-row grid of `fillHeight`: the footer at the bottom of the scroll area, the filler
 * under the row, the line along the row drawn once (by the pinned filler cell in a collapsed grid,
 * by the row's own border in a separated one) and the line above the footer.
 *
 * @param {HTMLElement} canvasElement - Canvas containing the themed examples.
 */
async function checkFillHeightOneRow(canvasElement: HTMLElement): Promise<void> {
  const grid: HTMLElement = within(light(canvasElement)).getByRole('grid', {
    name: 'Product task sheet',
  });
  const scroller: HTMLElement | null = grid.parentElement;
  if (!scroller) throw new Error('Scroller missing');
  const footer: HTMLElement | null = grid.querySelector<HTMLElement>('tfoot tr');
  const filler: HTMLElement | null = grid.querySelector<HTMLElement>('tbody[data-cw-fill]');
  const row: HTMLElement | null = grid.querySelector<HTMLElement>('tbody tr[data-cw-row^="r:"]');
  if (!footer || !filler || !row) throw new Error('Footer, filler or row missing');
  // The grid fills its scroll area without overflowing it, the footer at the bottom.
  await expect(scroller.scrollHeight).toBe(scroller.clientHeight);
  await expect(
    Math.round(clientBottom(scroller) - footer.getBoundingClientRect().bottom),
  ).toBeLessThanOrEqual(1);
  // The one data row keeps its height; the filler takes the rest and carries the lines.
  await expect(Math.round(row.getBoundingClientRect().height)).toBe(36);
  await expect(filler.getBoundingClientRect().height).toBeGreaterThan(150);
  await expect(filler).toHaveAttribute('aria-hidden', 'true');
  const [name, status]: HTMLElement[] = Array.from(filler.querySelectorAll<HTMLElement>('td'));
  const rowName: HTMLElement | null = row.querySelector<HTMLElement>('[data-cw-col="name"]');
  if (!rowName) throw new Error('Pinned cell missing');
  await expect(getComputedStyle(rowName).position).toBe('sticky');
  if (getComputedStyle(grid).borderCollapse === 'separate') {
    await checkPinnedLine(name, status);
    await expect(getComputedStyle(status).borderRightWidth).toBe('1px');
  }
  // The filler draws the line along the row, the row does not draw it a second time.
  await checkRowLine(name, status, 'top', true);
  await checkRowLine(status, status, 'top', false);
  await checkRowLine(rowName, status, 'bottom', false);
  const [footName, footStatus]: HTMLElement[] = Array.from(
    footer.querySelectorAll<HTMLElement>('td'),
  );
  for (const cell of [footName, footStatus]) await checkRowLine(cell, status, 'top', true);
  // Rows and row count ignore the filler: one header, one task, one footer.
  await expect(within(grid).getAllByRole('row')).toHaveLength(3);
  await expect(grid).toHaveAttribute('aria-rowcount', '3');
}

/**
 * One task with `fillHeight` and `cellBorders` in the `cards` phone layout: the separated grid
 * draws the line under the row once and the footer rule above the footer.
 */
export const SheetFillHeightOneRow: Story = {
  parameters: { viewport: { options: SHEET_VIEWPORTS } },
  globals: { viewport: { value: 'desktop1440', isRotated: false } },
  render: () => fillHeightOneRow(true),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await checkFillHeightOneRow(canvasElement);
  },
};

/**
 * One task with `fillHeight` and the name pinned, without `cellBorders`: the pinned filler cell
 * draws the line along the row, the row's pinned cell leaves it to the filler.
 */
export const PinnedFillHeightOneRow: Story = {
  parameters: { viewport: { options: SHEET_VIEWPORTS } },
  globals: { viewport: { value: 'desktop1440', isRotated: false } },
  render: () => fillHeightOneRow(false),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await checkFillHeightOneRow(canvasElement);
  },
};

/**
 * Constant SCROLLED_PROPS
 *
 * @description
 * The sheet's tasks three times over, taller than a 256 px scroll area.
 *
 * @type {Record<string, unknown>}
 */
const SCROLLED_PROPS: Record<string, unknown> = {
  ...SHEET_PROPS,
  tasks: [0, 1, 2].flatMap((copy: number) =>
    (SHEET_PROPS['tasks'] as { id: string }[]).map((task) => ({
      ...task,
      id: `${task.id}-${String(copy)}`,
    })),
  ),
};

/**
 * The sheet taller than its scroll area, without `fillHeight`: the header and the footer stay
 * stuck at the top and the bottom while the rows scroll under them, the name pinned at the left.
 */
export const SheetScrolled: Story = {
  parameters: { viewport: { options: SHEET_VIEWPORTS } },
  globals: { viewport: { value: 'desktop1440', isRotated: false } },
  render: () => ({
    props: SCROLLED_PROPS,
    template: `
      <cw-data-table class="h-64 w-full" ariaLabel="Product task sheet" [data]="tasks"
                     [page]="null" [rowLabel]="rowLabel" [selectable]="false" cellBorders
                     [stickyColumns]="1" phoneLayout="scroll">
        ${SHEET_GRID_COLUMNS}
      </cw-data-table>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { grid, scroller, names, statuses }: SheetParts = sheetParts(canvasElement);
    await Promise.all(scroller.getAnimations({ subtree: true }).map((motion) => motion.finished));
    await expect(grid.querySelector('tbody[data-cw-fill]')).toBeNull();
    const max: number = scroller.scrollHeight - scroller.clientHeight;
    await expect(max).toBeGreaterThan(100);
    const rows: HTMLElement[] = Array.from(
      grid.querySelectorAll<HTMLElement>('tbody tr[data-cw-row^="r:"]'),
    );
    const lastName: HTMLElement | null =
      rows.at(-1)?.querySelector<HTMLElement>('[data-cw-col="name"]') ?? null;
    if (!lastName) throw new Error('Last row missing');
    for (const [top, left] of [
      [Math.round(max / 2), 0],
      [max, 0],
      [Math.round(max / 2), 200],
      [max, 200],
    ]) {
      scroller.scrollTop = top;
      scroller.scrollLeft = left;
      await waitFor(() => expect(Math.abs(scroller.scrollTop - top)).toBeLessThan(2));
      const box: DOMRect = scroller.getBoundingClientRect();
      // The header sticks to the top of the scroll area and the footer to its bottom, the name
      // pinned at its left, and each of them carries its own line along the rows.
      await expect(Math.abs(names[0].getBoundingClientRect().top - box.top)).toBeLessThan(1);
      await expect(
        Math.abs(names[2].getBoundingClientRect().bottom - (box.top + scroller.clientHeight)),
      ).toBeLessThan(1);
      await expect(Math.abs(names[1].getBoundingClientRect().left - box.left)).toBeLessThan(1);
      for (const cell of [names[0], statuses[0]]) {
        await checkRowLine(cell, statuses[0], 'bottom', true);
      }
      for (const cell of [names[2], statuses[2]]) {
        await checkRowLine(cell, statuses[0], 'top', true);
      }
    }
    // The footer carries one rule across the separated grid as it sticks to the scroller.
    const foot: HTMLElement | null = names[2].closest('tfoot');
    await expect(foot ? getComputedStyle(foot, '::before').borderTopWidth : null).toBe('1px');
    // The last row above the footer keeps its edge, so the footer line never depends on it.
    await checkRowLine(lastName, statuses[0], 'bottom', false);
    await checkRowLine(lastName, statuses[0], 'top', true);
  },
};

/**
 * The tall grid with the name pinned and the footer aggregates, without `cellBorders`: the pinned
 * cells draw the lines between the rows, the header and footer cells the lines along the stuck
 * rows, and the last row leaves the line above the footer to the footer.
 */
export const PinnedScrolled: Story = {
  parameters: { viewport: { options: SHEET_VIEWPORTS } },
  globals: { viewport: { value: 'desktop1440', isRotated: false } },
  render: () => ({
    props: SCROLLED_PROPS,
    template: `
      <cw-data-table class="h-64 w-full" ariaLabel="Product task sheet" [data]="tasks"
                     [page]="null" [rowLabel]="rowLabel" [selectable]="false" [stickyColumns]="1"
                     phoneLayout="scroll">
        ${SHEET_GRID_COLUMNS}
      </cw-data-table>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { grid, scroller, names, statuses }: SheetParts = sheetParts(canvasElement);
    await Promise.all(scroller.getAnimations({ subtree: true }).map((motion) => motion.finished));
    await expect(getComputedStyle(grid).borderCollapse).toBe('collapse');
    const rows: HTMLElement[] = Array.from(
      grid.querySelectorAll<HTMLElement>('tbody tr[data-cw-row^="r:"]'),
    );
    const pinned: HTMLElement[] = rows.map((row) => {
      const cell: HTMLElement | null = row.querySelector<HTMLElement>('[data-cw-col="name"]');
      if (!cell) throw new Error('Pinned cell missing');
      return cell;
    });
    const max: number = scroller.scrollHeight - scroller.clientHeight;
    await expect(max).toBeGreaterThan(100);
    for (const [top, left] of [
      [max, 0],
      [max, 200],
    ]) {
      scroller.scrollTop = top;
      scroller.scrollLeft = left;
      await waitFor(() => expect(Math.abs(scroller.scrollTop - top)).toBeLessThan(2));
      await expect(
        Math.abs(names[1].getBoundingClientRect().left - scroller.getBoundingClientRect().left),
      ).toBeLessThan(1);
      for (const cell of [names[0], statuses[0]]) {
        await checkRowLine(cell, statuses[0], 'bottom', true);
      }
      for (const cell of [names[2], statuses[2]]) {
        await checkRowLine(cell, statuses[0], 'top', true);
      }
      // Each pinned cell after the first draws the line above it, none the line under it.
      for (const [index, cell] of pinned.entries()) {
        await checkRowLine(cell, statuses[0], 'top', index > 0);
        await checkRowLine(cell, statuses[0], 'bottom', false);
      }
    }
  },
};

/**
 * Constant SHEET_ROW_COLUMNS
 *
 * @description
 * Columns of the sheet grid without their footer aggregates, for grids without a footer row.
 *
 * @type {string}
 */
const SHEET_ROW_COLUMNS: string = SHEET_GRID_COLUMNS.replace(
  /<ng-template cwFooterCell[^]*?<\/ng-template>/,
  '',
).replaceAll(/ \[footer\]="\w+"/g, '');

/**
 * Function pinnedGroups
 *
 * @description
 * Renders the sheet columns grouped by status, without a footer or `fillHeight`, the name pinned at
 * the left: the last row of each group is followed by an add row, the next group's header or
 * nothing.
 *
 * @param {boolean} addRow - Whether each group ends with an add row.
 * @param {boolean} cellBorders - Whether every cell has its column line (`cellBorders`).
 * @returns {{ props: Record<string, unknown>; template: string }} The story's props and template.
 */
function pinnedGroups(
  addRow: boolean,
  cellBorders: boolean,
): { props: Record<string, unknown>; template: string } {
  return {
    props: SHEET_PROPS,
    template: `
      <cw-data-table class="w-full" ariaLabel="Product task sheet" [data]="tasks"
                     groupBy="status" [groupLabel]="statusLabel" [page]="null" [rowLabel]="rowLabel"
                     [selectable]="false" [stickyColumns]="1" phoneLayout="scroll"
                     ${cellBorders ? 'cellBorders' : ''} ${addRow ? 'addRow' : ''}>
        ${SHEET_ROW_COLUMNS}
      </cw-data-table>`,
  };
}

/**
 * Function groupFollows
 *
 * @description
 * Tells whether a row ends its row group and another group of rows follows, its header first.
 *
 * @param {HTMLElement} row - Body row.
 * @returns {boolean} True when the row is the last of its group and a later group follows.
 */
function groupFollows(row: HTMLElement): boolean {
  if (row.nextElementSibling) return false;
  let body: Element | null = row.parentElement?.nextElementSibling ?? null;
  while (body) {
    if (body.matches('tbody[role="rowgroup"]')) return true;
    body = body.nextElementSibling;
  }
  return false;
}

/**
 * Function nextGroupHeader
 *
 * @description
 * Finds the cell of the header row of the group after a row's group.
 *
 * @param {HTMLElement} row - Last body row of its group.
 * @returns {HTMLElement} The full-width cell of the next group's header row.
 */
function nextGroupHeader(row: HTMLElement): HTMLElement {
  let body: Element | null = row.parentElement?.nextElementSibling ?? null;
  while (body && !body.matches('tbody[role="rowgroup"]')) body = body.nextElementSibling;
  const cell: HTMLElement | null =
    body?.querySelector<HTMLElement>('[data-cw-col="group"]') ?? null;
  if (!cell) throw new Error('Next group header missing');
  return cell;
}

/**
 * Function checkSegmentLine
 *
 * @description
 * Checks the line under the last row of a rendered stretch of a collapsed grid, drawn by the
 * full-width cell that follows it (a virtual spacer or the end row group): the collapsed edge under
 * the row made transparent and a 1 px border on the cell's `::before`, 1 px above its top so that
 * it lies on that edge, across the whole width and above the pinned cells. The cell is not
 * clipped, so no row position loses it.
 *
 * @param {HTMLElement} cell - Full-width cell after the row.
 * @param {HTMLElement} row - Last row before the cell.
 * @param {HTMLElement} reference - Element whose right border color, set by the base layer for every element, is the line color.
 * @param {string} [lineColor] - Expected color of the line, when it is not the reference's:
 * transparent at the end of a grid marked `data-cw-flush`.
 */
async function checkSegmentLine(
  cell: HTMLElement,
  row: HTMLElement,
  reference: HTMLElement,
  lineColor: string = getComputedStyle(reference).borderRightColor,
): Promise<void> {
  const computed: CSSStyleDeclaration = getComputedStyle(cell);
  const before: CSSStyleDeclaration = getComputedStyle(cell, '::before');
  await expect(computed.position).toBe('relative');
  await expect(computed.overflow).toBe('visible');
  // The collapsed edge under the row is transparent, so that the line is not drawn twice.
  await expect(computed.borderTopWidth).toBe('1px');
  await expect(computed.borderTopColor).toBe('rgba(0, 0, 0, 0)');
  await expect(before.position).toBe('absolute');
  await expect(before.top).toBe('-1px');
  await expect([before.left, before.right]).toEqual(['0px', '0px']);
  await expect(before.zIndex).toBe('2');
  await expect(before.borderTopStyle).toBe('solid');
  await expect(before.borderTopWidth).toBe('1px');
  await expect(before.borderTopColor).toBe(lineColor);
  await expect(
    Math.abs(cell.getBoundingClientRect().top - row.getBoundingClientRect().bottom),
  ).toBeLessThan(1.5);
}

/**
 * Function checkGridEnd
 *
 * @description
 * Checks the line under the grid's last row without a footer row or filler: in a collapsed grid,
 * the cell of the end row group draws it; the separated grid of `cellBorders` has no end group,
 * every row drawing its native bottom border. Where the scroller is marked `data-cw-flush`, the
 * table meets the frame's bottom border, which is then the one line: the end row group's line is
 * transparent.
 *
 * @param {HTMLElement} grid - The grid.
 * @param {HTMLElement} row - The grid's last row.
 * @param {HTMLElement} reference - Element whose right border color is the line color.
 */
async function checkGridEnd(
  grid: HTMLElement,
  row: HTMLElement,
  reference: HTMLElement,
): Promise<void> {
  const scroller: HTMLElement | null = grid.parentElement;
  const frame: HTMLElement | null = scroller?.parentElement?.parentElement ?? null;
  if (!scroller || !frame) throw new Error('Grid frame missing');
  const flush: boolean = scroller.hasAttribute('data-cw-flush');
  if (flush) {
    await expect(
      Math.abs(grid.getBoundingClientRect().bottom - clientBottom(scroller)),
    ).toBeLessThan(1);
    const style: CSSStyleDeclaration = getComputedStyle(frame);
    await expect([
      style.borderBottomWidth,
      style.borderBottomStyle,
      style.borderBottomColor,
    ]).toEqual(['1px', 'solid', getComputedStyle(reference).borderRightColor]);
  }
  const end: HTMLElement | null = grid.querySelector<HTMLElement>('tbody[data-cw-end]');
  if (getComputedStyle(grid).borderCollapse === 'separate') {
    await expect(end).toBeNull();
    return;
  }
  const cell: HTMLElement | null = end?.querySelector<HTMLElement>('td') ?? null;
  if (!end || !cell) throw new Error('End row group missing');
  await expect(end).toHaveAttribute('aria-hidden', 'true');
  await expect(end.previousElementSibling).toBe(row.parentElement);
  await checkSegmentLine(cell, row, reference, flush ? TRANSPARENT : undefined);
}

/**
 * Function checkRowEnds
 *
 * @description
 * Checks the line under every data row of the light grid, under its pinned name and a scrolled
 * status cell, at rest and scrolled sideways. What follows the row draws the line along its top:
 * the next data row's pinned cell, or the full-width cell of an add row or of the next group's
 * header. Under the grid's last row, without a footer row or filler, the full-width cell of the
 * end row group draws it.
 *
 * @param {HTMLElement} canvasElement - Canvas containing the themed examples.
 * @param {'add row' | 'end' | 'group header'} last - What follows the last row of the first group.
 */
async function checkRowEnds(
  canvasElement: HTMLElement,
  last: 'add row' | 'end' | 'group header',
): Promise<void> {
  const grid: HTMLElement = within(light(canvasElement)).getByRole('grid', {
    name: 'Product task sheet',
  });
  const scroller: HTMLElement | null = grid.parentElement;
  if (!scroller) throw new Error('Scroller missing');
  await Promise.all(scroller.getAnimations({ subtree: true }).map((motion) => motion.finished));
  const ends: boolean = !grid.querySelector('tfoot, tbody[data-cw-fill]');
  const rows: HTMLElement[] = Array.from(
    grid.querySelectorAll<HTMLElement>('tbody tr[data-cw-row^="r:"]'),
  );
  const cellOf: (row: HTMLElement, key: string) => HTMLElement = (
    row: HTMLElement,
    key: string,
  ): HTMLElement => {
    const found: HTMLElement | null = row.querySelector<HTMLElement>(`[data-cw-col="${key}"]`);
    if (!found) throw new Error(`Cell ${key} missing`);
    return found;
  };
  const firstBody: HTMLElement | null = rows[0].parentElement;
  const groupEnd: HTMLElement | undefined = rows
    .filter((row) => row.parentElement === firstBody)
    .at(-1);
  if (!groupEnd) throw new Error('First group missing');
  const after: Element | null = groupEnd.nextElementSibling;
  await expect(
    after?.matches('[data-cw-row^="a:"]')
      ? 'add row'
      : groupFollows(groupEnd)
        ? 'group header'
        : 'end',
  ).toBe(last);
  await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
  for (const left of [0, 200]) {
    scroller.scrollLeft = left;
    await waitFor(() => expect(Math.abs(scroller.scrollLeft - left)).toBeLessThan(2));
    for (const row of rows) {
      const name: HTMLElement = cellOf(row, 'name');
      const status: HTMLElement = cellOf(row, 'status');
      await expect(
        Math.abs(name.getBoundingClientRect().left - scroller.getBoundingClientRect().left),
      ).toBeLessThan(1);
      const next: HTMLElement | null = row.nextElementSibling as HTMLElement | null;
      const header: HTMLElement | null = groupFollows(row) ? nextGroupHeader(row) : null;
      // No row draws the line under it: the clipped edge of its pinned cell could lose it. Under
      // the last row of a grid meeting the frame's bottom border, that border is the one line.
      const flushEnd: string | undefined =
        !next && !header && ends && scroller.hasAttribute('data-cw-flush')
          ? TRANSPARENT
          : undefined;
      await checkRowLine(name, status, 'bottom', false, flushEnd);
      await checkRowLine(status, status, 'bottom', false, flushEnd);
      if (!next && !header && ends) await checkGridEnd(grid, row, status);
      // Otherwise what follows draws it along its top: the next row's pinned cell, or the
      // full-width cell of an add row or of the next group's header.
      if (next?.matches('[data-cw-row^="r:"]')) {
        await checkRowLine(cellOf(next, 'name'), status, 'top', true);
      } else if (next?.matches('[data-cw-row^="a:"]')) {
        await checkRowLine(cellOf(next, 'add'), status, 'top', true);
      } else if (header) {
        await checkRowLine(header, status, 'top', true);
      }
    }
  }
}

/**
 * Pinned name column without `cellBorders`, grouped with an add row per group, no footer and no
 * filler: the last row of each group keeps its line under the pinned name.
 */
export const PinnedGroupsWithAddRow: Story = {
  parameters: { viewport: { options: SHEET_VIEWPORTS } },
  globals: { viewport: { value: 'desktop1440', isRotated: false } },
  render: () => pinnedGroups(true, false),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await checkRowEnds(canvasElement, 'add row');
  },
};

/**
 * Pinned name column without `cellBorders`, grouped without an add row, no footer and no filler:
 * the row before each group header and the last row of the grid keep their line under the pinned
 * name.
 */
export const PinnedGroups: Story = {
  parameters: { viewport: { options: SHEET_VIEWPORTS } },
  globals: { viewport: { value: 'desktop1440', isRotated: false } },
  render: () => pinnedGroups(false, false),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await checkRowEnds(canvasElement, 'group header');
  },
};

/**
 * The grouped sheet with `cellBorders` and an add row per group, no footer and no filler: every
 * row, pinned cells included, draws the native bottom border of the separated grid.
 */
export const SheetGroupsWithAddRow: Story = {
  parameters: { viewport: { options: SHEET_VIEWPORTS } },
  globals: { viewport: { value: 'desktop1440', isRotated: false } },
  render: () => pinnedGroups(true, true),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await checkRowEnds(canvasElement, 'add row');
  },
};

/**
 * The grouped sheet with `cellBorders`, no add row, no footer and no filler.
 */
export const SheetGroups: Story = {
  parameters: { viewport: { options: SHEET_VIEWPORTS } },
  globals: { viewport: { value: 'desktop1440', isRotated: false } },
  render: () => pinnedGroups(false, true),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await checkRowEnds(canvasElement, 'group header');
  },
};

/**
 * A long virtual grid grouped by status, the name pinned, without a footer: a focused row of the
 * last group stays rendered while the grid scrolls back to the top, so the rendered rows end twice
 * before a virtual spacer, once at the end of the window, the last row of its group with a later
 * group rendered, and once after the retained row. Each spacer draws the line under the rows
 * before it.
 */
export const PinnedVirtualRetainedRow: Story = {
  parameters: { viewport: { options: SHEET_VIEWPORTS } },
  globals: { viewport: { value: 'desktop1440', isRotated: false } },
  render: () => ({
    props: {
      ...SHEET_PROPS,
      tasks: Array.from({ length: 300 }, (_, index: number) => {
        const task: (typeof TASKS)[number] & { points: number; client: string } = (
          SHEET_PROPS['tasks'] as ((typeof TASKS)[number] & { points: number; client: string })[]
        )[index % 5];
        return {
          ...task,
          id: `CAD-${String(1000 + index)}`,
          name: `${task.name} ${String(index + 1)}`,
          status: ['todo', 'progress', 'blocked'][Math.floor(index / 100)],
        };
      }),
    },
    template: `
      <div class="flex h-96 w-full flex-col">
        <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Product task sheet"
                       [data]="tasks" groupBy="status" [groupLabel]="statusLabel"
                       [groupOrder]="['todo', 'progress', 'blocked']" [page]="null"
                       [rowLabel]="rowLabel" [selectable]="false" [stickyColumns]="1"
                       phoneLayout="scroll" virtual>
          ${SHEET_ROW_COLUMNS}
        </cw-data-table>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const grid: HTMLElement = within(light(canvasElement)).getByRole('grid', {
      name: 'Product task sheet',
    });
    const scroller: HTMLElement | null = grid.parentElement;
    if (!scroller) throw new Error('Scroller missing');
    const rowOf: (id: string) => HTMLElement | null = (id: string): HTMLElement | null =>
      within(grid)
        .queryByRole('gridcell', { name: new RegExp(`${id}$`) })
        ?.closest('tr') ?? null;
    scroller.scrollTop = scroller.scrollHeight;
    await waitFor(() => expect(rowOf('CAD-1290')).not.toBeNull());
    const retained: HTMLElement | null = rowOf('CAD-1290');
    const name: HTMLElement | null =
      retained?.querySelector<HTMLElement>('[data-cw-col="name"]') ?? null;
    if (!retained || !name) throw new Error('Row CAD-1290 missing');
    name.focus();
    scroller.scrollTop = 0;
    await waitFor(() => expect(rowOf('CAD-1000')).not.toBeNull());
    await nextFrames();
    await expect(document.activeElement).toBe(name);
    await expect(retained.isConnected).toBe(true);

    // The window ends on the last rendered row of the first group, a later group rendered after it:
    // the gap before the retained row draws the line under that row.
    const gap: HTMLElement | null = retained.previousElementSibling as HTMLElement | null;
    const gapCell: HTMLElement | null = gap?.querySelector<HTMLElement>('td') ?? null;
    if (!gap || !gapCell) throw new Error('Gap before the retained row missing');
    await expect(gap).toHaveAttribute('aria-hidden', 'true');
    await expect(gap.previousElementSibling).toBeNull();
    const windowBody: Element | null = gap.parentElement?.previousElementSibling ?? null;
    const windowEnd: HTMLElement | null = windowBody?.lastElementChild as HTMLElement | null;
    if (!windowEnd?.matches('[data-cw-row^="r:"]')) throw new Error('Window end missing');
    await expect(windowBody).toHaveAttribute('role', 'rowgroup');
    const cellOf: (row: HTMLElement, key: string) => HTMLElement = (
      row: HTMLElement,
      key: string,
    ): HTMLElement => {
      const found: HTMLElement | null = row.querySelector<HTMLElement>(`[data-cw-col="${key}"]`);
      if (!found) throw new Error(`Cell ${key} missing`);
      return found;
    };
    const status: HTMLElement = cellOf(windowEnd, 'status');

    // The retained row is not the last line of the grid: the trailing spacer draws the line under it.
    const spacer: Element | null = retained.parentElement?.nextElementSibling ?? null;
    const spacerCell: HTMLElement | null = spacer?.querySelector<HTMLElement>('td') ?? null;
    if (!spacer || !spacerCell) throw new Error('Trailing spacer missing');
    await expect(spacer).toHaveAttribute('aria-hidden', 'true');
    await expect(spacerCell.getBoundingClientRect().height).toBeGreaterThan(0);
    await expect(retained.nextElementSibling).toBeNull();
    await expect(grid.querySelector('tbody[data-cw-end]')).toBeNull();

    await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
    for (const left of [0, 200]) {
      scroller.scrollLeft = left;
      await waitFor(() => expect(Math.abs(scroller.scrollLeft - left)).toBeLessThan(2));
      await checkSegmentLine(gapCell, windowEnd, status);
      await checkSegmentLine(spacerCell, retained, status);
      await checkRowLine(cellOf(windowEnd, 'name'), status, 'bottom', false);
      // The retained row's name cell has focus and its ring: it draws no line under the row either.
      await expect(getComputedStyle(name, '::before').borderBottomWidth).toBe('0px');
      for (const row of [windowEnd, retained]) {
        await checkRowLine(cellOf(row, 'status'), status, 'bottom', false);
      }
    }
  },
};

/**
 * Several pinned columns without a `width`, each with its own `minWidth`: a pinned column is drawn
 * at its `minWidth`, the width the next pinned column's offset adds up, so the pinned cells stay
 * side by side once the grid scrolls sideways.
 */
export const PinnedColumnsWithoutWidths: Story = {
  render: () => ({
    props: SHEET_PROPS,
    template: `
      <cw-data-table class="h-80 w-full" ariaLabel="Pinned columns" [data]="tasks" [page]="null"
                     [rowLabel]="rowLabel" cellBorders [stickyColumns]="3">
        <cw-data-table-column key="name" header="Name" [minWidth]="180">
          <ng-template cwCell let-t><span class="truncate font-medium">{{ t.name }}</span></ng-template>
          <ng-template cwFooterCell let-rows>{{ rows.length }} tasks</ng-template>
        </cw-data-table-column>
        <cw-data-table-column key="status" header="Status" [minWidth]="96">
          <ng-template cwCell let-t>{{ statusLabels[t.status] }}</ng-template>
        </cw-data-table-column>
        <cw-data-table-column key="priority" header="Priority" [minWidth]="132">
          <ng-template cwCell let-t>{{ priorityLabels[t.priority] }}</ng-template>
        </cw-data-table-column>
        <cw-data-table-column key="due" header="Due date" [width]="160">
          <ng-template cwCell let-t>{{ t.dueLabel }}</ng-template>
        </cw-data-table-column>
        <cw-data-table-column key="estimate" header="Estimate" align="end" [width]="160" [footer]="estimateSum" />
        <cw-data-table-column key="client" header="Client" [width]="220" />
      </cw-data-table>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const grid: HTMLElement = within(light(canvasElement)).getByRole('grid', {
      name: 'Pinned columns',
    });
    const scroller: HTMLElement | null = grid.parentElement;
    if (!scroller) throw new Error('Scroller missing');
    await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
    await Promise.all(scroller.getAnimations({ subtree: true }).map((motion) => motion.finished));
    scroller.scrollLeft = 150;
    await waitFor(() => expect(scroller.scrollLeft).toBeGreaterThan(140));
    const keys: string[] = ['__select', 'name', 'status', 'priority'];
    for (const selector of ['thead tr', 'tbody tr[data-cw-row^="r:"]', 'tfoot tr']) {
      const row: HTMLElement | null = grid.querySelector<HTMLElement>(selector);
      const rects: DOMRect[] = keys.map((key) => {
        const cell: HTMLElement | null =
          row?.querySelector<HTMLElement>(`[data-cw-col="${key}"]`) ?? null;
        if (!cell) throw new Error(`Pinned cell ${key} missing`);
        return cell.getBoundingClientRect();
      });
      // Each pinned cell starts where the previous one ends, at its drawn minimum width.
      await expect(
        rects.slice(1).map((rect, index: number) => Math.round(rect.left - rects[index].right)),
      ).toEqual([0, 0, 0]);
      await expect(rects.slice(1).map((rect) => Math.round(rect.width))).toEqual([180, 96, 132]);
      await expect(Math.round(rects[0].left - scroller.getBoundingClientRect().left)).toBe(0);
    }
  },
};

/**
 * Interface BottomEdge
 *
 * @description
 * What a play function expects at the bottom of a grid: the line under its last row dropped where
 * it meets the frame's bottom border or the pagination's top border (`flush`), kept above the free
 * space below the rows (`gap`), or a footer row ending the grid without a line under it (`footer`).
 */
interface BottomEdge {
  // #region Properties
  /**
   * Property name
   *
   * @description
   * Accessible name of the grid.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property end
   *
   * @description
   * What ends the grid, once scrolled to its end. A grid that also scrolls sideways ends `flush`
   * only where the horizontal scrollbar takes no room under the rows; otherwise that scrollbar
   * keeps the last row's line off the border, as free space does.
   *
   * @type {'flush' | 'gap' | 'footer'}
   * @readonly
   */
  readonly end: 'flush' | 'gap' | 'footer';

  /**
   * Property ring
   *
   * @description
   * Whether the play function also moves the focus to the last row's last cell with the keyboard
   * and checks that its focus ring is drawn whole.
   *
   * @type {boolean}
   * @readonly
   */
  readonly ring: boolean;

  /**
   * Property wide
   *
   * @description
   * Whether the grid is wider than its scroller, which then scrolls sideways.
   *
   * @type {boolean}
   * @readonly
   */
  readonly wide?: boolean;
  // #endregion
}

/**
 * Function settle
 *
 * @description
 * Waits for the finite animations and transitions inside an element: the rows' entrance and the
 * line color transitions, not the loading shimmer, which never ends, nor cancelled ones.
 *
 * @param {HTMLElement} element - The element whose subtree is animated.
 * @returns {Promise<void>} Resolves once those animations have finished.
 */
async function settle(element: HTMLElement): Promise<void> {
  await Promise.all(
    element
      .getAnimations({ subtree: true })
      .filter((motion) => motion.effect?.getTiming().iterations !== Infinity)
      // A transition replaced by a newer one is cancelled, which rejects its promise.
      .map(async (motion) => motion.finished.catch(() => undefined)),
  );
}

/**
 * Function lastRowLines
 *
 * @description
 * Lists what can draw the line under a grid's last body row: that row, its cells, and under pinned
 * columns the end row group's cell or the `fillHeight` filler's pinned cells, by the color of the
 * line each draws (`null` for none, or for a hidden `::before`).
 *
 * @param {HTMLElement} grid - The grid.
 * @returns {(string | null)[]} The color of each line, or null where an element draws none.
 */
function lastRowLines(grid: HTMLElement): (string | null)[] {
  const row: HTMLElement | undefined = Array.from(
    grid.querySelectorAll<HTMLElement>('tbody[role="rowgroup"] > tr'),
  ).at(-1);
  if (!row) throw new Error('Last row missing');
  const lines: (string | null)[] = [row, ...Array.from(row.children)].map((element) => {
    const style: CSSStyleDeclaration = getComputedStyle(element);
    return style.borderBottomWidth === '0px' ? null : style.borderBottomColor;
  });
  for (const cell of grid.querySelectorAll('tbody[data-cw-end] td, tbody[data-cw-fill] td')) {
    const style: CSSStyleDeclaration = getComputedStyle(cell, '::before');
    lines.push(
      style.display === 'none' || style.borderTopWidth === '0px' ? null : style.borderTopColor,
    );
  }
  return lines;
}

/**
 * Function checkLastRowRing
 *
 * @description
 * Moves the focus to the grid's last cell with the keyboard and checks that its 2 px inset focus
 * ring lies inside the scroller's client area, on top, down to its last pixel.
 *
 * @param {HTMLElement} grid - The grid, scrolled to its end.
 */
async function checkLastRowRing(grid: HTMLElement): Promise<void> {
  const scroller: HTMLElement | null = grid.parentElement;
  const first: HTMLElement | null = grid.querySelector<HTMLElement>('tbody [data-cw-cell]');
  if (!scroller || !first) throw new Error('Grid cell missing');
  first.focus();
  await userEvent.keyboard('{Control>}{End}{/Control}');
  const active: Element | null = document.activeElement;
  if (!(active instanceof HTMLElement)) throw new Error('Focused cell missing');
  const rows: HTMLElement[] = Array.from(
    grid.querySelectorAll<HTMLElement>('tbody[role="rowgroup"] > tr[role="row"]'),
  );
  await expect(active.closest('tr')).toBe(rows.at(-1));
  await expect(active.matches(':focus-visible')).toBe(true);
  await settle(scroller);
  await expect(getComputedStyle(active).boxShadow).toContain('inset');
  const box: DOMRect = active.getBoundingClientRect();
  const client: DOMRect = scroller.getBoundingClientRect();
  const top: number = client.top + scroller.clientTop;
  await expect(box.top).toBeGreaterThanOrEqual(top - 0.01);
  await expect(box.bottom).toBeLessThanOrEqual(top + scroller.clientHeight + 0.01);
  // Probe the ring's last pixel row in the middle of the cell's visible part.
  const left: number = Math.max(box.left, client.left + scroller.clientLeft);
  const right: number = Math.min(
    box.right,
    client.left + scroller.clientLeft + scroller.clientWidth,
  );
  const hit: Element | null = scroller.ownerDocument.elementFromPoint(
    (left + right) / 2,
    box.bottom - 1,
  );
  await expect(hit !== null && active.contains(hit)).toBe(true);
  active.blur();
}

/**
 * Function checkBottomEdge
 *
 * @description
 * Scrolls a grid to its end and checks its bottom edge. The scroller ends on the frame's bottom
 * border, or on the pagination's top border, which is drawn whole: no ancestor clips the scroller
 * or its horizontal scrollbar. Where the table meets the bottom of the scroller's client area, the
 * scroller is marked `data-cw-flush` and the line under the last row is transparent, so the border
 * is the one line; with free space or a classic horizontal scrollbar under the rows, that line is
 * drawn and the scroller is not marked; an overlay scrollbar takes no room and changes nothing. A
 * footer row
 * ends the grid without a line under it. A play function cannot read pixels, so the pull request
 * records the pixel reads.
 *
 * @param {HTMLElement} grid - The grid.
 * @param {BottomEdge} edge - What ends the grid.
 */
async function checkBottomEdge(grid: HTMLElement, { end, ring, wide }: BottomEdge): Promise<void> {
  const scroller: HTMLElement | null = grid.parentElement;
  const area: HTMLElement | null = scroller?.parentElement ?? null;
  const frame: HTMLElement | null = area?.parentElement ?? null;
  if (!scroller || !area || !frame) throw new Error('Grid frame missing');
  await settle(scroller);
  const max: number = scroller.scrollHeight - scroller.clientHeight;
  scroller.scrollTop = max;
  await waitFor(() => expect(Math.abs(scroller.scrollTop - max)).toBeLessThan(1));

  // The single line along the edge: the pagination's top border, or else the frame's bottom one.
  const pagination: Element | null = area.nextElementSibling?.firstElementChild ?? null;
  const edgeStyle: CSSStyleDeclaration = getComputedStyle(pagination ?? frame);
  const line: number = pagination
    ? pagination.getBoundingClientRect().top
    : frame.getBoundingClientRect().bottom - parseFloat(getComputedStyle(frame).borderBottomWidth);
  await expect(
    pagination
      ? [edgeStyle.borderTopWidth, edgeStyle.borderTopStyle]
      : [edgeStyle.borderBottomWidth, edgeStyle.borderBottomStyle],
  ).toEqual(['1px', 'solid']);
  await expect(pagination ? edgeStyle.borderTopColor : edgeStyle.borderBottomColor).not.toBe(
    TRANSPARENT,
  );
  // The scroller, with any horizontal scrollbar, ends on that line, and nothing clips it before.
  const box: DOMRect = scroller.getBoundingClientRect();
  await expect(Math.abs(box.bottom - line)).toBeLessThan(0.01);
  await expect([getComputedStyle(area).overflowX, getComputedStyle(area).overflowY]).toEqual([
    'visible',
    'visible',
  ]);
  if (wide) await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
  const scrollbar: boolean =
    scroller.offsetHeight - scroller.clientTop * 2 - scroller.clientHeight > 2;
  const bottom: number = clientBottom(scroller);

  const table: DOMRect = grid.getBoundingClientRect();
  if (end === 'footer') {
    await expect(Math.abs(table.bottom - bottom)).toBeLessThan(1);
    const footer: HTMLElement | null = grid.querySelector<HTMLElement>('tfoot [data-cw-col]');
    if (!footer) throw new Error('Footer row missing');
    await expect(getComputedStyle(footer).borderBottomWidth).toBe('0px');
    await expect(scroller.hasAttribute('data-cw-flush')).toBe(false);
    return;
  }
  if (end === 'gap' || scrollbar) {
    if (end === 'gap') {
      await expect(table.bottom).toBeLessThan(bottom - 8);
    } else {
      // A classic horizontal scrollbar takes room under the client area: the rows reach its
      // bottom, and the scrollbar keeps the line under the last row off the border.
      await expect(Math.abs(table.bottom - bottom)).toBeLessThan(1);
      await expect(line - bottom).toBeGreaterThan(2);
    }
    await waitFor(() => expect(scroller.hasAttribute('data-cw-flush')).toBe(false));
    await settle(scroller);
    const lines: (string | null)[] = lastRowLines(grid);
    await expect(lines.some((color) => color !== null && color !== TRANSPARENT)).toBe(true);
    // Under pinned columns, the `fillHeight` filler draws that line, with or without spare height.
    const pinnedFill: Element[] = Array.from(
      grid.querySelectorAll('tbody[data-cw-fill] td[style*="left"]'),
    );
    for (const cell of pinnedFill) {
      const style: CSSStyleDeclaration = getComputedStyle(cell, '::before');
      await expect([style.display, style.borderTopWidth]).toEqual(['block', '1px']);
      await expect(style.borderTopColor).not.toBe(TRANSPARENT);
    }
  } else {
    await expect(Math.abs(table.bottom - bottom)).toBeLessThan(1);
    await waitFor(() => expect(scroller.hasAttribute('data-cw-flush')).toBe(true));
    await settle(scroller);
    await expect(
      lastRowLines(grid).filter((color) => color !== null && color !== TRANSPARENT),
    ).toEqual([]);
  }
  if (ring) await checkLastRowRing(grid);
}

/**
 * Constant BOTTOM_EDGES
 *
 * @description
 * The grids of the `BottomEdge` story and what ends each of them.
 *
 * @type {BottomEdge[]}
 */
const BOTTOM_EDGES: BottomEdge[] = [
  { name: 'Edge: list', end: 'flush', ring: true },
  { name: 'Edge: loading', end: 'flush', ring: false },
  { name: 'Edge: pinned groups', end: 'flush', ring: true },
  { name: 'Edge: sheet', end: 'flush', ring: true },
  { name: 'Edge: pagination', end: 'flush', ring: true },
  { name: 'Edge: scrolled', end: 'flush', ring: true },
  { name: 'Edge: filled and scrolled', end: 'flush', ring: true },
  { name: 'Edge: pinned, filled and scrolled', end: 'flush', ring: true },
  { name: 'Edge: sideways scroll', end: 'flush', ring: true, wide: true },
  { name: 'Edge: pinned, filled and sideways', end: 'flush', ring: true, wide: true },
  { name: 'Edge: free space', end: 'gap', ring: true },
  { name: 'Edge: footer', end: 'footer', ring: false },
];

/**
 * The bottom edge of grids sized to their rows, scrolled to their end, or taller than their rows:
 * a list, a loading grid, a grouped grid with add rows and a pinned name, a sheet with `cellBorders`
 * and a pinned name, a paged grid, `fillHeight` grids whose rows overflow them, so that their filler
 * has no height left, with and without a pinned name, grids that also scroll sideways, one of them
 * pinned with `fillHeight`, a grid with a footer row. Where the rows
 * reach the bottom, the frame's bottom border or the pagination's top border is the only line;
 * with free space under the rows, the last row keeps its line. The last row's focus ring and the
 * horizontal scrollbar stay whole.
 */
export const BottomEdge: Story = {
  render: () => ({
    props: {
      ...SHEET_PROPS,
      few: (SHEET_PROPS['tasks'] as unknown[]).slice(0, 3),
      page: 1,
      pageSize: 2,
    },
    template: `
      <div class="flex w-full flex-col gap-6">
        <cw-data-table class="w-full" ariaLabel="Edge: list" [data]="few" [page]="null" [rowLabel]="rowLabel">
          ${COLUMNS}
        </cw-data-table>
        <cw-data-table class="w-full" ariaLabel="Edge: loading" [data]="[]" loading [page]="null">
          ${COLUMNS}
        </cw-data-table>
        <cw-data-table class="w-full" ariaLabel="Edge: pinned groups" [data]="few" groupBy="status"
                       [groupLabel]="statusLabel" [page]="null" [rowLabel]="rowLabel" [selectable]="false"
                       [stickyColumns]="1" phoneLayout="scroll" addRow>
          ${SHEET_ROW_COLUMNS}
        </cw-data-table>
        <cw-data-table class="w-full" ariaLabel="Edge: sheet" [data]="few" [page]="null"
                       [rowLabel]="rowLabel" [selectable]="false" cellBorders [stickyColumns]="1"
                       phoneLayout="scroll">
          ${SHEET_ROW_COLUMNS}
        </cw-data-table>
        <cw-data-table class="w-full" ariaLabel="Edge: pagination" [data]="tasks" [pageSizes]="[2, 5]"
                       [rowLabel]="rowLabel" [(page)]="page" [(pageSize)]="pageSize"
                       [texts]="{ pagination: 'Edge pagination ' + cwTheme }">
          ${COLUMNS}
        </cw-data-table>
        <div class="flex h-40 flex-col">
          <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Edge: scrolled" [data]="tasks"
                         [page]="null" [rowLabel]="rowLabel">
            ${COLUMNS}
          </cw-data-table>
        </div>
        <div class="flex h-40 flex-col">
          <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Edge: filled and scrolled"
                         [data]="tasks" [page]="null" [rowLabel]="rowLabel" fillHeight>
            ${COLUMNS}
          </cw-data-table>
        </div>
        <div class="flex h-40 flex-col">
          <cw-data-table class="flex min-h-0 flex-1 flex-col"
                         ariaLabel="Edge: pinned, filled and scrolled" [data]="tasks" [page]="null"
                         [rowLabel]="rowLabel" [selectable]="false" [stickyColumns]="1"
                         phoneLayout="scroll" fillHeight>
            ${SHEET_ROW_COLUMNS}
          </cw-data-table>
        </div>
        <div class="w-md">
          <cw-data-table class="w-full" ariaLabel="Edge: sideways scroll" [data]="few" [page]="null"
                         [rowLabel]="rowLabel" [selectable]="false" [stickyColumns]="1" phoneLayout="scroll">
            ${SHEET_ROW_COLUMNS}
          </cw-data-table>
        </div>
        <div class="flex h-40 w-md flex-col">
          <cw-data-table class="flex min-h-0 flex-1 flex-col"
                         ariaLabel="Edge: pinned, filled and sideways" [data]="tasks" [page]="null"
                         [rowLabel]="rowLabel" [selectable]="false" [stickyColumns]="1"
                         phoneLayout="scroll" fillHeight>
            ${SHEET_ROW_COLUMNS}
          </cw-data-table>
        </div>
        <div class="flex h-60 flex-col">
          <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Edge: free space" [data]="few"
                         [page]="null" [rowLabel]="rowLabel">
            ${COLUMNS}
          </cw-data-table>
        </div>
        <cw-data-table class="w-full" ariaLabel="Edge: footer" [data]="few" [page]="null"
                       [rowLabel]="rowLabel" [selectable]="false" [stickyColumns]="1" phoneLayout="scroll">
          ${SHEET_GRID_COLUMNS}
        </cw-data-table>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const edge of BOTTOM_EDGES) {
      await checkBottomEdge(
        within(light(canvasElement)).getByRole('grid', { name: edge.name }),
        edge,
      );
    }
  },
};

/**
 * Constant PHONE_BOTTOM_EDGES
 *
 * @description
 * The grids of the `BottomEdgePhone` story and what ends each of them.
 *
 * @type {BottomEdge[]}
 */
const PHONE_BOTTOM_EDGES: BottomEdge[] = [
  { name: 'Edge on phone: filled', end: 'flush', ring: true },
  { name: 'Edge on phone: free space', end: 'gap', ring: false },
];

/**
 * The bottom edge on a 375 px phone in the default `cards` layout with `fillHeight`, which hides
 * the filler there: the cards of a grid scrolled to its end reach the frame's bottom border, which
 * is the only line, and a grid taller than its cards keeps the line under its last card.
 */
export const BottomEdgePhone: Story = {
  parameters: { viewport: { options: SHEET_VIEWPORTS } },
  globals: { viewport: { value: 'phone375', isRotated: false } },
  render: () => ({
    props: { ...SHEET_PROPS, few: (SHEET_PROPS['tasks'] as unknown[]).slice(0, 2) },
    template: `
      <div class="flex w-full flex-col gap-6">
        <div class="flex h-60 flex-col">
          <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Edge on phone: filled"
                         [data]="tasks" [page]="null" [rowLabel]="rowLabel" fillHeight>
            ${COLUMNS}
          </cw-data-table>
        </div>
        <div class="flex h-120 flex-col">
          <cw-data-table class="flex min-h-0 flex-1 flex-col" ariaLabel="Edge on phone: free space"
                         [data]="few" [page]="null" [rowLabel]="rowLabel" fillHeight>
            ${COLUMNS}
          </cw-data-table>
        </div>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const edge of PHONE_BOTTOM_EDGES) {
      const grid: HTMLElement = within(light(canvasElement)).getByRole('grid', {
        name: edge.name,
      });
      // The filler stays in the DOM, hidden at this width.
      const filler: HTMLElement | null = grid.querySelector<HTMLElement>('tbody[data-cw-fill]');
      if (!filler) throw new Error('Filler missing');
      await expect(getComputedStyle(filler).display).toBe('none');
      await checkBottomEdge(grid, edge);
    }
  },
};
