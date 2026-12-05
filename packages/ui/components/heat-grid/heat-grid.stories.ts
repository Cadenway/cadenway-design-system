import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwHeatGridChipDef } from './heat-grid-chip/heat-grid-chip.directive';
import { CwHeatGridTotalDef } from './heat-grid-total/heat-grid-total.directive';
import { CwHeatGrid } from './heat-grid.component';
import type {
  CwHeatGridCell,
  CwHeatGridColumn,
  CwHeatGridItemDrop,
  CwHeatGridLabels,
  CwHeatGridRow,
} from './heat-grid.types';

/**
 * Constant meta
 *
 * @description
 * Heat grid states from the workload view of the mockup (`App.dc.html`), in both themes.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/HeatGrid',
  decorators: [
    moduleMetadata({ imports: [CwHeatGrid, CwHeatGridChipDef, CwHeatGridTotalDef, CwStatusIcon] }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration for heat grid examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Interface Task
 *
 * @description
 * A task chip of the workload example.
 */
interface Task {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Task key.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property status
   *
   * @description
   * Status key drawn by the status icon.
   *
   * @type {string}
   * @readonly
   */
  readonly status: string;
  // #endregion
}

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
 * Constant DAYS
 *
 * @description
 * Ten weekdays over two weeks, today on Wednesday 25.
 *
 * @type {readonly CwHeatGridColumn[]}
 */
const DAYS: readonly CwHeatGridColumn[] = [
  ['lun.', 23, 'Lundi'],
  ['mar.', 24, 'Mardi'],
  ['mer.', 25, 'Mercredi'],
  ['jeu.', 26, 'Jeudi'],
  ['ven.', 27, 'Vendredi'],
  ['lun.', 30, 'Lundi'],
  ['mar.', 1, 'Mardi'],
  ['mer.', 2, 'Mercredi'],
  ['jeu.', 3, 'Jeudi'],
  ['ven.', 4, 'Vendredi'],
].map(([caption, day, name]: (string | number)[], index: number) => ({
  key: `d${String(index)}`,
  label: `${String(name)} ${String(day)} ${index < 6 ? 'novembre' : 'décembre'}`,
  caption: String(caption),
  short: String(day),
  current: index === 2,
  groupStart: index === 5,
}));

/**
 * Function load
 *
 * @description
 * Builds the cells of a person from hours per day and the tasks behind them.
 *
 * @param {readonly number[]} hours - Hours for each of the ten days.
 * @param {readonly Task[]} tasks - Tasks spread over the loaded days.
 * @returns {CwHeatGridRow<Task>['cells']} Cells by day key.
 */
function load(hours: readonly number[], tasks: readonly Task[]): CwHeatGridRow<Task>['cells'] {
  return Object.fromEntries(
    hours.map((value, index) => [
      `d${String(index)}`,
      {
        value,
        items: value > 0 ? tasks.slice(0, value > 6 ? 3 : value > 3 ? 2 : 1) : [],
      },
    ]),
  );
}

/**
 * Constant TASKS
 *
 * @description
 * Tasks of the example.
 *
 * @type {readonly Task[]}
 */
const TASKS: readonly Task[] = [
  { id: 'CAD-482', status: 'progress' },
  { id: 'CAD-479', status: 'todo' },
  { id: 'CAD-471', status: 'blocked' },
];

/**
 * Constant PEOPLE
 *
 * @description
 * Four people and the unassigned row (mockup `App.dc.html`, workload).
 *
 * @type {readonly CwHeatGridRow<Task>[]}
 */
const PEOPLE: readonly CwHeatGridRow<Task>[] = [
  {
    key: 'cm',
    label: 'Camille Martin',
    capacity: 60,
    cells: load([6, 7.5, 4, 6, 3, 2, 6, 6, 0, 4], TASKS),
  },
  {
    key: 'ir',
    label: 'Inès Roux',
    capacity: 60,
    cells: load([3, 2, 5.5, 0, 2, 4, 3, 1, 2, 0], TASKS),
  },
  {
    key: 'hd',
    label: 'Hugo Durand',
    capacity: 60,
    cells: load([8, 6, 7, 6, 6, 7, 6, 8, 5, 6], TASKS),
  },
  {
    key: 'lp',
    label: 'Léa Petit',
    capacity: 60,
    cells: load([0, 0, 2, 2, 0, 0, 1, 0, 0, 0], TASKS),
  },
  {
    key: 'none',
    label: 'Non assigné',
    placeholder: true,
    cells: load([0, 2, 0, 0, 3, 0, 0, 0, 1, 0], TASKS),
  },
];

/**
 * Constant TOTAL
 *
 * @description
 * The mockup's total header with the two-week capacity (`App.dc.html`, « Total · 60 h »).
 *
 * @type {Partial<CwHeatGridLabels>}
 */
const TOTAL: Partial<CwHeatGridLabels> = { totalHeader: 'Total · 60 h' };

/* A chip per task: its status and key (mockup `App.dc.html`, workload cells and day popover). */
/**
 * Constant CHIP
 *
 * @description
 * Item template of the examples.
 *
 * @type {string}
 */
const CHIP: string = `
  <ng-template cwHeatGridChip let-task let-placement="placement">
    <button type="button"
            class="flex w-full min-w-0 items-center gap-1 rounded-md border bg-card px-1.5 py-0.5 text-left text-[11px] hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            [class.py-1.5]="placement === 'popover'">
      <cw-status-icon [status]="task.status" size="3" />
      <span class="min-w-0 truncate font-mono">{{ task.id }}</span>
    </button>
  </ng-template>`;

/**
 * Constant PROPS
 *
 * @description
 * Shared props of the examples.
 *
 * @type {{ people: readonly CwHeatGridRow<Task>[]; days: readonly CwHeatGridColumn[]; total: Partial<CwHeatGridLabels>; hours: (value: number) => string }}
 */
const PROPS: {
  people: readonly CwHeatGridRow<Task>[];
  days: readonly CwHeatGridColumn[];
  total: Partial<CwHeatGridLabels>;
  hours: (value: number) => string;
} = {
  people: PEOPLE,
  days: DAYS,
  total: TOTAL,
  hours: (value: number): string => `${new Intl.NumberFormat('fr-FR').format(value)} h`,
};

/** The workload: two weeks of weekdays, today tinted, jade, balise and grenat bars, chips and the totals with their meters. */
export const Workload: Story = {
  render: () => ({
    props: PROPS,
    template: `
      <cw-heat-grid class="h-[28rem] w-full" ariaLabel="Charge de travail du 23 novembre au 4 décembre, capacité 6 h par jour"
                    [rows]="people" [columns]="days" [capacity]="6" [valueFormat]="hours" [labels]="total">
        ${CHIP}
        <ng-template cwHeatGridTotal let-row>
          @if (!row.placeholder) {
            <span class="text-xs text-muted-foreground tabular-nums">Passé : 12 h</span>
          }
        </ng-template>
      </cw-heat-grid>`,
  }),
};

/** Sideways scrolling keeps the total in view when the grid has room for both side columns. */
export const PinnedTotal: Story = {
  ...Workload,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const grid: HTMLElement = within(light(canvasElement)).getByRole('grid');
    const scroller: HTMLElement | null = grid.parentElement;
    const host: HTMLElement | null = grid.closest('cw-heat-grid');
    const header: HTMLElement = within(grid).getByRole('columnheader', { name: 'Total · 60 h' });
    const person: HTMLElement = within(grid).getByRole('rowheader', { name: 'Camille Martin' });
    const row: HTMLElement | null = person.parentElement;
    if (!scroller || !host || !row) throw new Error('Workload grid structure missing');
    const dayCells: HTMLElement[] = within(row).getAllByRole('gridcell', {
      name: /^Camille Martin,/,
    });
    const total: HTMLElement | null = within(row).getByRole('meter').closest('td');
    const firstDay: HTMLElement = dayCells[0];
    const lastDay: HTMLElement | undefined = dayCells.at(-1);
    if (!total || !lastDay) throw new Error('Workload grid cells missing');

    const containerWidth: string = host.style.width;
    try {
      host.style.width = '36rem';
      const start: number = person.getBoundingClientRect().left;
      const end: number =
        scroller.getBoundingClientRect().left + scroller.clientLeft + scroller.clientWidth;
      const day: number = firstDay.getBoundingClientRect().left;
      scroller.scrollLeft = 200;
      await expect(scroller.scrollLeft).toBeGreaterThan(0);
      await expect(person.getBoundingClientRect().left).toBeCloseTo(start, 0);
      await expect(header.getBoundingClientRect().right).toBeCloseTo(end, 0);
      await expect(total.getBoundingClientRect().right).toBeCloseTo(end, 0);
      await expect(firstDay.getBoundingClientRect().left).toBeLessThan(day);

      total.focus();
      await userEvent.keyboard('{ArrowLeft}');
      await expect(lastDay).toHaveFocus();
      await expect(lastDay.getBoundingClientRect().right).toBeLessThanOrEqual(
        total.getBoundingClientRect().left + 1,
      );

      host.style.width = '22rem';
      scroller.scrollLeft = 0;
      await expect(header.getBoundingClientRect().left).toBeGreaterThan(
        scroller.getBoundingClientRect().right,
      );
      await expect(firstDay.getBoundingClientRect().right).toBeLessThan(
        scroller.getBoundingClientRect().right,
      );
      scroller.scrollLeft = scroller.scrollWidth;
      await expect(total.getBoundingClientRect().right).toBeCloseTo(
        scroller.getBoundingClientRect().left + scroller.clientLeft + scroller.clientWidth,
        0,
      );
    } finally {
      host.style.width = containerWidth;
      scroller.scrollLeft = 0;
    }
  },
};

/** A long person name stays within its frozen column at narrow and wide sizes. */
export const LongPersonName: Story = {
  render: () => ({
    props: { ...PROPS, people: [{ ...PEOPLE[0], label: 'W'.repeat(119) }] },
    template: `
      <cw-heat-grid class="h-[28rem] w-full" ariaLabel="Charge de travail"
        [rows]="people" [columns]="days" [capacity]="6" [valueFormat]="hours" [labels]="total" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const grid: HTMLElement = within(light(canvasElement)).getByRole('grid');
    const frame: HTMLElement | null = grid.closest('cw-heat-grid');
    const scroller: HTMLElement | null = grid.parentElement;
    const label: string = 'W'.repeat(119);
    const person: HTMLElement = within(grid).getByRole('rowheader', { name: label });
    const text: HTMLElement = within(person).getByText(label, {
      selector: ':not([aria-hidden] *)',
    });
    const row: HTMLElement | null = person.parentElement;
    if (!frame || !scroller || !row) throw new Error('Workload grid structure missing');
    const days: HTMLElement[] = within(row).getAllByRole('gridcell', { name: /^WWW/ });
    const total: HTMLElement | null = within(row).getByRole('meter').closest('td');
    if (!total || days.length < 2) throw new Error('Missing workload cells');

    try {
      for (const width of ['240px', '320px', '36rem']) {
        frame.style.width = width;
        scroller.scrollLeft = 0;
        await expect(person.getBoundingClientRect().width).toBeLessThanOrEqual(208);
        await expect(text.scrollWidth).toBeGreaterThan(text.clientWidth);
        await expect(text).toHaveAttribute('title', label);
        await expect(days[0].getBoundingClientRect().left).toBeLessThan(
          scroller.getBoundingClientRect().right - 60,
        );

        const start: number = person.getBoundingClientRect().left;
        scroller.scrollLeft = scroller.scrollWidth;
        if (width === '240px') {
          await expect(person.getBoundingClientRect().right).toBeLessThan(start);
        } else {
          await expect(person.getBoundingClientRect().left).toBeCloseTo(start, 0);
        }
        const totalBounds: DOMRect = total.getBoundingClientRect();
        await expect(totalBounds.left).toBeGreaterThanOrEqual(person.getBoundingClientRect().right);
        await expect(totalBounds.right).toBeLessThanOrEqual(scroller.getBoundingClientRect().right);
        await expect(total.scrollWidth).toBeLessThanOrEqual(total.clientWidth);
      }
    } finally {
      frame.style.width = '';
      scroller.scrollLeft = 0;
    }
  },
};

/**
 * Function rowHeight
 *
 * @description
 * Reads the rendered height of a body row, found by its row key.
 *
 * @param {HTMLElement} scope - Themed section holding the grid.
 * @param {string} key - Row key, as written in `data-cw-row`.
 * @returns {number} Height of the row in CSS pixels, rounded.
 */
function rowHeight(scope: HTMLElement, key: string): number {
  const row: HTMLElement | null = scope.querySelector<HTMLElement>(`[data-cw-row="${key}"]`);
  if (!row) throw new Error(`Row ${key} missing`);
  return Math.round(row.getBoundingClientRect().height);
}

/**
 * Compact rows: a person's total holds the total, the capacity and the note on its first line, the
 * meter and the projected « Passé » line on its second; « Non assigné », without capacity, shows only
 * the first line. Both rows keep the height of a day cell, 48 px.
 */
export const CompactRows: Story = {
  render: () => ({
    props: {
      ...PROPS,
      people: [
        { key: 'cm', label: 'Camille Martin', capacity: 60, cells: load([6, 7.5, 4, 6, 3], []) },
        {
          key: 'none',
          label: 'Non assigné',
          placeholder: true,
          cells: load([0, 2, 0, 0, 3], []),
        },
      ],
      days: DAYS.slice(0, 5),
    },
    template: `
      <cw-heat-grid class="w-full" ariaLabel="Charge de travail" [rows]="people" [columns]="days"
                    [capacity]="6" [valueFormat]="hours" [labels]="total">
        <ng-template cwHeatGridTotal let-row>
          @if (!row.placeholder) {
            <span class="text-xs whitespace-nowrap text-muted-foreground tabular-nums">Passé : 12 h</span>
          }
        </ng-template>
      </cw-heat-grid>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    await expect(
      within(scope).getByRole('meter', { name: 'Charge de Camille Martin : 26,5 h sur 60 h' }),
    ).toBeVisible();
    await expect(within(scope).getByText('Passé : 12 h')).toBeVisible();
    await expect(within(scope).getByText('À répartir')).toBeVisible();
    const person: number = rowHeight(scope, 'cm');
    await expect(person).toBe(rowHeight(scope, 'none'));
    await expect(person).toBe(48);
  },
};

/**
 * Function assertContained
 *
 * @description
 * Checks that every visible box of each total cell stays inside that cell, and that each row
 * starts at or below the end of the previous one, so a tall total grows its row instead of
 * overlapping the cell above or below.
 *
 * @param {HTMLElement} scope - Themed section holding the grid.
 * @returns {Promise<void>} Resolves once every row is checked.
 */
async function assertContained(scope: HTMLElement): Promise<void> {
  const rows: HTMLElement[] = [...scope.querySelectorAll<HTMLElement>('tbody tr[data-cw-row]')];
  let previousBottom: number = Number.NEGATIVE_INFINITY;
  for (const row of rows) {
    const rowBox: DOMRect = row.getBoundingClientRect();
    await expect(rowBox.top).toBeGreaterThanOrEqual(previousBottom - 0.5);
    previousBottom = rowBox.bottom;
    const cell: Element | null = row.lastElementChild;
    if (!cell) throw new Error('Total cell missing');
    const cellBox: DOMRect = cell.getBoundingClientRect();
    for (const part of cell.querySelectorAll<HTMLElement>('*:not(.sr-only)')) {
      const box: DOMRect = part.getBoundingClientRect();
      if (box.height === 0) continue;
      await expect(box.top).toBeGreaterThanOrEqual(cellBox.top - 0.5);
      await expect(box.bottom).toBeLessThanOrEqual(cellBox.bottom + 0.5);
    }
  }
}

/**
 * Taller totals: a projected total wrapping on two lines and one in a larger font grow their row
 * past the 48 px minimum instead of overlapping the row above or below, also with the text enlarged
 * to 200 %.
 */
export const TallTotals: Story = {
  render: () => ({
    props: {
      ...PROPS,
      people: [
        { key: 'cm', label: 'Camille Martin', capacity: 60, cells: load([6, 7.5, 4], []) },
        { key: 'ir', label: 'Inès Roux', capacity: 60, cells: load([3, 2, 5.5], []) },
        { key: 'hd', label: 'Hugo Durand', capacity: 60, cells: load([8, 6, 7], []) },
      ],
      days: DAYS.slice(0, 3),
    },
    template: `
      <cw-heat-grid class="w-full" ariaLabel="Charge de travail" [rows]="people" [columns]="days"
                    [capacity]="6" [valueFormat]="hours" [labels]="total">
        <ng-template cwHeatGridTotal let-row>
          @if (row.key === 'cm') {
            <span class="w-16 text-xs text-muted-foreground">Passé : 12 h sur deux semaines</span>
          } @else if (row.key === 'ir') {
            <span class="text-2xl whitespace-nowrap text-muted-foreground">12 h</span>
          }
        </ng-template>
      </cw-heat-grid>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    await expect(rowHeight(scope, 'cm')).toBeGreaterThan(48);
    await expect(rowHeight(scope, 'ir')).toBeGreaterThan(48);
    await expect(rowHeight(scope, 'hd')).toBe(48);
    await assertContained(scope);
    const root: HTMLElement = document.documentElement;
    const size: string = root.style.fontSize;
    root.style.fontSize = '200%';
    try {
      await new Promise<number>((resolve) => requestAnimationFrame(resolve));
      await assertContained(scope);
    } finally {
      root.style.fontSize = size;
    }
  },
};

/** A click on a cell opens its day popover: the title, the sum and every task; Escape closes it. */
export const DayPopover: Story = {
  render: () => ({
    props: PROPS,
    template: `
      <cw-heat-grid class="w-full" ariaLabel="Charge de travail" [rows]="people" [columns]="days" [capacity]="6"
                    [valueFormat]="hours" [labels]="total">
        ${CHIP}
      </cw-heat-grid>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const cell: HTMLElement = within(light(canvasElement)).getByRole('gridcell', {
      name: /^Camille Martin, Mardi 24 novembre : 7,5 h sur 6 h, surcharge, 3 tâches/,
    });
    await userEvent.click(cell);
    const dialog: HTMLElement = await within(document.body).findByRole('dialog', {
      name: 'Camille Martin · Mardi 24 novembre',
    });
    await expect(dialog).toHaveTextContent('7,5 h sur 6 h');
    await expect(cell).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await expect(cell).toHaveAttribute('aria-expanded', 'false');
  },
};

/** One tab stop: the arrows move between the cells, Enter opens the active day. */
export const Keyboard: Story = {
  render: () => ({
    props: PROPS,
    template: `
      <cw-heat-grid class="w-full" ariaLabel="Charge de travail" [rows]="people" [columns]="days" [capacity]="6"
                    [valueFormat]="hours" [labels]="total">
        ${CHIP}
      </cw-heat-grid>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    await userEvent.tab();
    await expect(
      within(scope).getByRole('gridcell', { name: /^Camille Martin, Lundi 23 novembre/ }),
    ).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{ArrowRight}');
    const target: HTMLElement = within(scope).getByRole('gridcell', {
      name: /^Inès Roux, Mardi 24 novembre/,
    });
    await expect(target).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(target).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
  },
};

/** Without capacity: bars relative to the largest value, no levels and no meters. */
export const WithoutCapacity: Story = {
  render: () => ({
    props: {
      people: PEOPLE.map((person) => ({ ...person, capacity: null })),
      days: DAYS.slice(0, 5),
    },
    template: `
      <cw-heat-grid class="w-full" ariaLabel="Hours per day" [rows]="people" [columns]="days">${CHIP}</cw-heat-grid>`,
  }),
};

/** Loading: skeleton rows under the header, `aria-busy`. */
export const Loading: Story = {
  render: () => ({
    props: PROPS,
    template: `
      <cw-heat-grid class="w-full" ariaLabel="Charge de travail" [rows]="[]" [columns]="days" loading [labels]="total" />`,
  }),
};

/** Empty: no person matches the filters. */
export const Empty: Story = {
  render: () => ({
    props: PROPS,
    template: `
      <cw-heat-grid class="w-full" ariaLabel="Charge de travail" [rows]="[]" [columns]="days" [labels]="total" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(within(light(canvasElement)).getByRole('status')).toHaveTextContent(
      'Aucune tâche ne correspond à la recherche ou aux filtres.',
    );
  },
};

/**
 * The workload's reassignment: `dragItems` makes each chip a drag (at once with a mouse, after a
 * 300 ms press on a touch screen). The cell under the chip and its side columns are tinted. A drop on
 * another cell emits `itemDrop`, which the story applies by moving the task to the target row. The
 * « … » button of each chip calls the context's `move`: the keyboard path, where the arrows choose
 * the target cell, Enter drops and Escape cancels.
 */
export const DragToReassign: Story = {
  render: () => ({
    props: {
      ...PROPS,
      last: '—',
      reassign(
        this: { people: readonly CwHeatGridRow<Task>[]; last: string },
        drop: CwHeatGridItemDrop<Task>,
      ): void {
        const key: string = drop.source.column.key;
        this.people = this.people.map((row) => {
          // A day without load has no entry in `cells`.
          const cell: CwHeatGridCell<Task> = key in row.cells ? row.cells[key] : { value: 0 };
          const items: readonly Task[] = cell.items ?? [];
          if (row.key === drop.source.row.key) {
            const kept: Task[] = items.filter((task) => task !== drop.item);
            return { ...row, cells: { ...row.cells, [key]: { ...cell, items: kept } } };
          }
          if (row.key === drop.target.row.key) {
            return {
              ...row,
              cells: { ...row.cells, [key]: { ...cell, items: [...items, drop.item] } },
            };
          }
          return row;
        });
        this.last = `${drop.item.id} : ${drop.source.row.label} → ${drop.target.row.label}`;
      },
    },
    template: `
      <p class="mb-2 text-sm text-muted-foreground" aria-live="polite">Dernière réaffectation : {{ last }}</p>
      <cw-heat-grid class="h-[28rem] w-full" ariaLabel="Charge de travail" [rows]="people" [columns]="days"
                    [capacity]="6" [valueFormat]="hours" [labels]="total" dragItems
                    (itemDrop)="reassign($event)">
        <ng-template cwHeatGridChip let-task let-placement="placement" let-move="move">
          <span class="flex min-w-0 items-center gap-0.5">
            <button type="button"
                    class="flex min-w-0 flex-1 items-center gap-1 rounded-md border bg-card px-1.5 py-0.5 text-left text-[11px] hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              <cw-status-icon [status]="task.status" size="3" />
              <span class="min-w-0 truncate font-mono">{{ task.id }}</span>
            </button>
            @if (move && placement === 'cell') {
              <button type="button" class="shrink-0 rounded-md px-1 text-[11px] text-muted-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      [attr.aria-label]="'Déplacer ' + task.id" (click)="move()">…</button>
            }
          </span>
        </ng-template>
      </cw-heat-grid>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getAllByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement[];
      getByText: (text: string) => HTMLElement;
    } = within(light(canvasElement));
    const [move]: HTMLElement[] = scope.getAllByRole('button', { name: 'Déplacer CAD-482' });
    await userEvent.click(move);
    await userEvent.keyboard('{ArrowDown}');
    const target: HTMLElement = within(light(canvasElement)).getByRole('rowheader', {
      name: 'Inès Roux',
    });
    const row: HTMLElement | null = target.parentElement;
    if (!row) throw new Error('Drop target row missing');
    const total: HTMLElement | null = within(row).getByRole('meter').closest('td');
    if (!total) throw new Error('Drop target total missing');
    await expect(getComputedStyle(total).backgroundImage).toBe(
      getComputedStyle(target).backgroundImage,
    );
    await expect(getComputedStyle(total).backgroundImage).toContain('linear-gradient');
    await userEvent.keyboard('{Enter}');
    await expect(
      scope.getByText('Dernière réaffectation : CAD-482 : Camille Martin → Inès Roux'),
    ).toBeVisible();
  },
};
