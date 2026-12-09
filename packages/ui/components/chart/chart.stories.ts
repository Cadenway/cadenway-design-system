import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwChart } from './chart.component';
import type { CwChartColor, CwChartDatum, CwChartSeries } from './chart.types';

/**
 * Constant meta
 *
 * @description
 * Chart states from the design system, shown in dashboard cards in both themes.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Chart',
  decorators: [moduleMetadata({ imports: [CwChart] })],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration for chart examples.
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
 * Constant WEEKS
 *
 * @description
 * Weekly data for the bar chart examples.
 *
 * @type {CwChartDatum[]}
 */
const WEEKS: CwChartDatum[] = [
  { week: 'W41', done: 12, late: 3, progress: 4, blocked: 1 },
  { week: 'W42', done: 15, late: 2, progress: 4, blocked: 2 },
  { week: 'W43', done: 9, late: 4, progress: 6, blocked: 1 },
  { week: 'W44', done: 18, late: 1, progress: 3, blocked: 0 },
  { week: 'W45', done: 14, late: 2, progress: 5, blocked: 1 },
  { week: 'W46', done: 20, late: 1, progress: 4, blocked: 2 },
];

/**
 * Constant DONE_LATE
 *
 * @description
 * Completed and late task series.
 *
 * @type {CwChartSeries[]}
 */
const DONE_LATE: CwChartSeries[] = [
  { key: 'done', label: 'Done', color: 'chart-2' },
  { key: 'late', label: 'Late', color: 'chart-4' },
];

/**
 * Constant OPEN
 *
 * @description
 * Task status series for the stacked bar example.
 *
 * @type {CwChartSeries[]}
 */
const OPEN: CwChartSeries[] = [
  { key: 'done', label: 'Done', color: 'chart-2' },
  { key: 'progress', label: 'In progress', color: 'chart-3' },
  { key: 'blocked', label: 'Blocked', color: 'chart-4' },
];

/**
 * Constant BURNDOWN
 *
 * @description
 * Actual and ideal remaining work by day.
 *
 * @type {CwChartDatum[]}
 */
const BURNDOWN: CwChartDatum[] = Array.from({ length: 10 }, (_, day) => ({
  day: `D${String(day + 1)}`,
  real: [30, 29, 27, 26, 22, 21, 18][day] ?? null,
  ideal: Math.round((30 - (30 / 9) * day) * 10) / 10,
}));

/**
 * Constant WEEK_DAYS
 *
 * @description
 * Created and completed task data by weekday.
 *
 * @type {CwChartDatum[]}
 */
const WEEK_DAYS: CwChartDatum[] = [
  { day: 'Mon', created: 5, done: 4 },
  { day: 'Tue', created: 8, done: 6 },
  { day: 'Wed', created: 6, done: 7 },
  { day: 'Thu', created: 9, done: 6 },
  { day: 'Fri', created: 7, done: 8 },
  { day: 'Sat', created: 3, done: 2 },
  { day: 'Sun', created: 2, done: 1 },
];

/**
 * Constant LOAD
 *
 * @description
 * Open task counts per person.
 *
 * @type {CwChartDatum[]}
 */
const LOAD: CwChartDatum[] = [
  { person: 'Léa M.', open: 9 },
  { person: 'Karim B.', open: 7 },
  { person: 'Inès D.', open: 5 },
  { person: 'Samuel R.', open: 3 },
];

/**
 * Constant STATUSES
 *
 * @description
 * Task counts by status for the sample sprint.
 *
 * @type {CwChartDatum[]}
 */
const STATUSES: CwChartDatum[] = [
  { sprint: 'Sprint 14', done: 12, progress: 6, blocked: 2, todo: 8 },
];

/**
 * Constant STATUS_SERIES
 *
 * @description
 * Series displayed in the status ring chart.
 *
 * @type {CwChartSeries[]}
 */
const STATUS_SERIES: CwChartSeries[] = [
  { key: 'done', label: 'Done', color: 'chart-2' },
  { key: 'progress', label: 'In progress', color: 'chart-3' },
  { key: 'blocked', label: 'Blocked', color: 'chart-4' },
  { key: 'todo', label: 'To do', color: 'chart-5' },
];

/**
 * Constant CARD
 *
 * @description
 * Classes for dashboard-style chart cards.
 *
 * @type {string}
 */
const CARD: string =
  'flex w-80 max-w-full flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground';

/**
 * Function card
 *
 * @description
 * Builds a dashboard card around a chart template.
 *
 * @param {string} title - Card heading.
 * @param {string} description - Card description.
 * @param {string} chart - Chart template markup.
 * @returns {string} Dashboard card markup.
 */
function card(title: string, description: string, chart: string): string {
  return `
    <div class="${CARD}">
      <div class="grid gap-0.5">
        <div class="truncate text-sm font-medium">${title}</div>
        <div class="truncate text-xs text-muted-foreground">${description}</div>
      </div>
      ${chart}
    </div>`;
}

/** Grouped bars; ← → move the active category, its band and the tooltip follow. */
export const Bar: Story = {
  render: () => ({
    props: { data: WEEKS, series: DONE_LATE, week: (x: string) => `Week ${x.slice(1)}` },
    template: card(
      'Tasks per week',
      'Product space, 6 weeks',
      `<cw-chart [data]="data" x="week" [series]="series" [categoryFormat]="week"
                 ariaLabel="Tasks done and late per week, W41 to W46" />`,
    ),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const plot: HTMLElement = within(light(canvasElement)).getByRole('img', {
      name: 'Tasks done and late per week, W41 to W46',
    });
    await userEvent.tab();
    await expect(plot).toHaveFocus();
    await userEvent.keyboard('{End}{ArrowLeft}');
    await expect(plot).toHaveAttribute('data-active', 'W45');
    await expect(light(canvasElement)).toHaveTextContent('Week 45: Done 14, Late 2');
  },
};

/** Stacked bars at size `sm`; a click on a legend item hides its series. */
export const StackedHiddenSeries: Story = {
  render: () => ({
    props: { data: WEEKS, series: OPEN },
    template: card(
      'Open tasks',
      'Per week, stacked',
      `<cw-chart [data]="data" x="week" [series]="series" stacked size="sm"
                 ariaLabel="Tasks done, in progress and blocked per week, stacked" />`,
    ),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const blocked: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Blocked',
    });
    await userEvent.click(blocked);
    await expect(blocked).toHaveAttribute('aria-pressed', 'false');
  },
};

/** Horizontal bars on a capacity track: load per person. */
export const Horizontal: Story = {
  render: () => ({
    props: { data: LOAD, series: [{ key: 'open', label: 'Open', color: 'chart-1' }] },
    template: card(
      'Load per person',
      'Open tasks, capacity 10',
      `<cw-chart [data]="data" x="person" [series]="series" orientation="horizontal" size="sm" [capacity]="10"
                 ariaLabel="Load per person: Léa Martin 9, Karim Benali 7, Inès Duval 5, Samuel Roux 3" />`,
    ),
  }),
};

/** Lines, one per series, with a dot on the last reading. */
export const Line: Story = {
  render: () => ({
    props: {
      data: WEEK_DAYS,
      series: [
        { key: 'created', label: 'Created', color: 'chart-1' },
        { key: 'done', label: 'Done', color: 'chart-2' },
      ],
    },
    template: card(
      'Created and done',
      'Week 46, per day',
      `<cw-chart type="line" [data]="data" x="day" [series]="series"
                 ariaLabel="Tasks created and done per day, week 46" />`,
    ),
  }),
};

/** Burndown: the real area and the dashed ideal; the real line stops at today. */
export const AreaBurndown: Story = {
  render: () => ({
    props: {
      data: BURNDOWN,
      series: [
        { key: 'real', label: 'Actual', color: 'chart-1' },
        { key: 'ideal', label: 'Ideal', color: 'chart-5', dashed: true },
      ],
      day: (x: string) => `Day ${x.slice(1)}`,
    },
    template: card(
      'Burndown — Sprint 14',
      'Remaining tasks, Nov 4–20',
      `<cw-chart type="area" [data]="data" x="day" [series]="series" [categoryFormat]="day"
                 ariaLabel="Sprint 14 burndown: 18 tasks remaining on day 7, against 10 planned" />`,
    ),
  }),
};

/** A ring with its total in the center and the legend with values on the right. */
export const Donut: Story = {
  render: () => ({
    props: { data: STATUSES, series: STATUS_SERIES },
    template: card(
      'Tasks by status',
      'Sprint 14, as of Nov 12',
      `<cw-chart type="donut" [data]="data" x="sprint" [series]="series" unit="tasks"
                 ariaLabel="28 tasks: 12 done, 6 in progress, 2 blocked, 8 to do" />`,
    ),
  }),
};

/** Loading: skeletons at the size of the plot and the legend, `aria-busy`. */
export const Loading: Story = {
  render: () => ({
    props: { data: [], series: DONE_LATE },
    template: card(
      'Tasks per week',
      'Product space, 6 weeks',
      `<cw-chart [data]="data" x="week" [series]="series" loading size="sm" ariaLabel="Tasks per week" />`,
    ),
  }),
};

/** Empty: no value on the period. */
export const Empty: Story = {
  render: () => ({
    props: { data: [], series: [{ key: 'done', label: 'Done', color: 'chart-2' }] },
    template: card(
      'Completed tasks',
      'Infra space, last 7 days',
      `<cw-chart [data]="data" x="day" [series]="series" size="sm" emptyText="No completed tasks"
                 emptyDescription="in the chosen period" ariaLabel="Tasks completed over 7 days" />`,
    ),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(light(canvasElement)).toHaveTextContent('No completed tasks');
  },
};

/** Enter on the active category emits `categorySelect` (open the list filtered on that week). */
export const Keyboard: Story = {
  render: () => ({
    props: { data: WEEKS, series: DONE_LATE, picked: '' },
    template: `
      <div class="grid gap-2">
        ${card(
          'Tasks per week',
          'Product space, 6 weeks',
          `<cw-chart [data]="data" x="week" [series]="series" size="sm" (categorySelect)="picked = $event.x"
                     ariaLabel="Tasks done and late per week, W41 to W46" />`,
        )}
        <span class="text-sm text-muted-foreground" role="status">Picked: {{ picked || '—' }}</span>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole: (role: string) => HTMLElement } = within(light(canvasElement));
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{Enter}');
    await expect(scope.getByRole('status')).toHaveTextContent('Picked: W42');
  },
};

/** Burndown with a “today” marker: a dashed vertical line and its label on day 7, described to screen readers. */
export const TodayMarker: Story = {
  render: () => ({
    props: {
      data: BURNDOWN,
      series: [
        { key: 'real', label: 'Actual', color: 'chart-1' },
        { key: 'ideal', label: 'Ideal', color: 'chart-5', dashed: true },
      ],
      markers: [{ x: 'D7', label: 'Today' }],
      day: (x: string) => `Day ${x.slice(1)}`,
    },
    template: card(
      'Burndown — Sprint 14',
      'Remaining points per day',
      `<cw-chart type="line" [data]="data" x="day" [series]="series" [markers]="markers"
                 [categoryFormat]="day" ariaLabel="Remaining points per day" />`,
    ),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const plot: HTMLElement = within(light(canvasElement)).getByRole('img', {
      name: 'Remaining points per day',
    });
    await expect(plot).toHaveAccessibleDescription('Today: Day 7.');
  },
};

/**
 * Constant PEOPLE_DAYS
 *
 * @description
 * Hours per day for seven people, more than the five data colors.
 *
 * @type {CwChartDatum[]}
 */
const PEOPLE_DAYS: CwChartDatum[] = [
  { day: 'Mon 23', cm: 6, ir: 5, hd: 4, lp: 3, ab: 2, sr: 1, ld: 1 },
  { day: 'Tue 24', cm: 5, ir: 6, hd: 3, lp: 2, ab: 2, sr: 2, ld: 0 },
  { day: 'Wed 25', cm: 4, ir: 4, hd: 5, lp: 3, ab: 1, sr: 1, ld: 2 },
  { day: 'Thu 26', cm: 6, ir: 3, hd: 4, lp: 4, ab: 3, sr: 0, ld: 1 },
  { day: 'Fri 27', cm: 3, ir: 5, hd: 2, lp: 2, ab: 2, sr: 2, ld: 1 },
];

/**
 * Constant PEOPLE_SERIES
 *
 * @description
 * One series per person, largest first; the last ones are summed into “Others”.
 *
 * @type {CwChartSeries[]}
 */
const PEOPLE_SERIES: CwChartSeries[] = [
  { key: 'cm', label: 'Camille M.', color: 'chart-1' },
  { key: 'ir', label: 'Inès R.', color: 'chart-2' },
  { key: 'hd', label: 'Hugo D.', color: 'chart-3' },
  { key: 'lp', label: 'Léa P.', color: 'chart-4' },
  { key: 'ab', label: 'Adam B.', color: 'chart-5' },
  { key: 'sr', label: 'Sarah R.', color: 'chart-5' },
  { key: 'ld', label: 'Louis D.', color: 'chart-5' },
];

/** Seven people in stacked bars with `maxSeries` 5: four people stay, the other three are summed into “Others” in `chart-5`. */
export const OthersSeries: Story = {
  render: () => ({
    props: { data: PEOPLE_DAYS, series: PEOPLE_SERIES },
    template: card(
      'Time per day',
      'Per person, week 48',
      `<cw-chart [data]="data" x="day" [series]="series" stacked [maxSeries]="5"
                 ariaLabel="Time logged per day and per person, week 48" />`,
    ),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    await expect(within(scope).getByRole('button', { name: 'Others' })).toBeVisible();
    await expect(within(scope).queryByRole('button', { name: 'Sarah R.' })).toBeNull();
  },
};

/**
 * Constant COMPLETED
 *
 * @description
 * Tasks completed per week, the last eight weeks of the mockup's dashboard (`App.dc.html`).
 *
 * @type {CwChartDatum[]}
 */
const COMPLETED: CwChartDatum[] = [
  { week: 'W38', done: 6 },
  { week: 'W39', done: 8 },
  { week: 'W40', done: 5 },
  { week: 'W41', done: 8 },
  { week: 'W42', done: 6 },
  { week: 'W43', done: 9 },
  { week: 'W44', done: 7 },
  { week: 'W45', done: 3 },
];

/** The dashboards' weekly completion card (mockup `App.dc.html`): `size="lg"` (192 px, 12 px axis
 *  text, wide bars), the current week lighter, values on the highest bar and the current week (a
 *  week at 0 would be labelled on the baseline). */
export const Completion: Story = {
  render: () => ({
    props: {
      data: COMPLETED,
      series: [{ key: 'done', label: 'Done', color: 'chart-1' }] satisfies CwChartSeries[],
    },
    template: `
      <section class="flex w-[34rem] max-w-full flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground">
        <h2 class="text-base font-semibold">Tasks completed per week</h2>
        <cw-chart size="lg" [data]="data" x="week" [series]="series" current="W45" valueLabels="peak"
                  [legend]="false" ariaLabel="Tasks completed per week, W38 to W45" />
      </section>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const plot: HTMLElement = within(light(canvasElement)).getByRole('img', {
      name: 'Tasks completed per week, W38 to W45',
    });
    await expect(plot.querySelector('svg')).toHaveAttribute('height', '192');
  },
};

/** `valueLabels="all"` on grouped bars: one label per category, its highest value, so labels never
 *  sit over each other; a label that would touch its left neighbour is dropped. */
export const GroupedValueLabels: Story = {
  render: () => ({
    props: { data: WEEKS, series: DONE_LATE },
    template: card(
      'Tasks per week',
      'Product space, 6 weeks',
      `<cw-chart [data]="data" x="week" [series]="series" valueLabels="all"
                 ariaLabel="Tasks done and late per week, values shown" />`,
    ),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const plot: HTMLElement = within(light(canvasElement)).getByRole('img', {
      name: 'Tasks done and late per week, values shown',
    });
    const labels: Element[] = Array.from(plot.querySelectorAll('svg text.font-medium'));
    await expect(labels.length).toBeGreaterThan(0);
    await expect(labels.length).toBeLessThanOrEqual(WEEKS.length);
  },
};

/**
 * The sprint report's velocity of the mockup: the current sprint's bar in `chart-1`, the others in
 * their series' jade (`barColor`), and the dashboards' toggle between the plot and a visible table
 * (`tableToggle`, `view`).
 */
export const BarColorsAndTable: Story = {
  render: () => ({
    props: {
      data: [
        { sprint: 'S10', done: 24 },
        { sprint: 'S11', done: 30 },
        { sprint: 'S12', done: 28 },
        { sprint: 'S13', done: 31 },
        { sprint: 'S14', done: 19 },
      ] satisfies CwChartDatum[],
      series: [
        { key: 'done', label: 'Points delivered', color: 'chart-2' },
      ] satisfies CwChartSeries[],
      barColor: (datum: CwChartDatum): CwChartColor | null =>
        datum['sprint'] === 'S14' ? 'chart-1' : null,
    },
    template: `
      <section class="flex w-[34rem] max-w-full flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground">
        <h3 class="text-sm font-semibold">Velocity</h3>
        <cw-chart [data]="data" x="sprint" [series]="series" [barColor]="barColor" tableToggle
                  categoryHeader="Sprint" [legend]="false"
                  ariaLabel="Points delivered per sprint, S10 to S14; S14, in progress, in violet" />
      </section>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
    } = within(light(canvasElement));
    await userEvent.click(scope.getByRole('button', { name: 'Show table' }));
    await expect(scope.getByRole('table')).toHaveTextContent('S14');
    await userEvent.click(scope.getByRole('button', { name: 'Show chart' }));
    await expect(
      scope.getByRole('img', {
        name: 'Points delivered per sprint, S10 to S14; S14, in progress, in violet',
      }),
    ).toBeVisible();
  },
};
