import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorChartLineBold,
  phosphorClockCountdownBold,
  phosphorTargetBold,
  phosphorTrophyBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { CwStatGroup } from './stat-group/stat-group.component';
import { CwStatIconDef } from './stat-icon/stat-icon.directive';
import { CwStatSparkline } from './stat-sparkline/stat-sparkline.component';
import { CwStat } from './stat.component';

/**
 * Constant meta
 *
 * @description
 * Stat, every state of its sheet in the Design System artifact; each story renders in the light and
 * the dark theme (`.storybook/preview.ts`). Copy from the sheet preview and the mockup dashboard
 * (`App.dc.html`).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Stat',
  decorators: [
    moduleMetadata({ imports: [CwStat, CwStatGroup, CwStatIconDef, CwStatSparkline, NgIcon] }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorChartLineBold,
          phosphorClockCountdownBold,
          phosphorTargetBold,
          phosphorTrophyBold,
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
 * Storybook story configuration for stat examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Function light
 *
 * @description
 * Selects the light theme copy for interaction checks.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing the themed examples.
 *
 * @returns {HTMLElement} Light theme section used for interaction checks.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

/** A dashboard row: the color follows the meaning for the team, not the sign. */
export const Group: Story = {
  render: () => ({
    template: `
      <cw-stat-group ariaLabel="Week 46" class="w-full">
        <cw-stat label="Done this week" value="21" delta="+7" trend="up" sentiment="positive" comparison="vs. W45" />
        <cw-stat label="Overdue" value="3" delta="+1" trend="up" sentiment="negative" comparison="since yesterday" />
        <cw-stat label="Cycle time" value="3.2 d" delta="−0.8 d" trend="down" sentiment="positive" comparison="vs. W45" />
        <cw-stat label="Open tasks" value="18" delta="Unchanged" comparison="since Monday" />
      </cw-stat-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const group: HTMLElement = within(light(canvasElement)).getByRole('group', {
      name: 'Week 46',
    });
    await expect(group).toHaveTextContent('up: +7');
    await expect(group).toHaveTextContent('down: −0.8 d');
  },
};

/** A single card with a line sparkline (7-day trend). */
export const WithLine: Story = {
  render: () => ({
    template: `
      <cw-stat class="w-64" label="Tasks created" value="42" delta="+12%" trend="up" comparison="over 7 days">
        <cw-stat-sparkline [data]="[8, 11, 9, 16, 14, 20, 22]" />
      </cw-stat>`,
  }),
};

/** A single card with bars (volume per day), the last one stressed. */
export const WithBars: Story = {
  render: () => ({
    template: `
      <cw-stat class="w-64" label="Done per day" value="9" delta="+3" trend="up" sentiment="positive" comparison="today">
        <cw-stat-sparkline type="bar" [data]="[4, 6, 3, 7, 5, 6, 9]" />
      </cw-stat>`,
  }),
};

/** With a goal: a `track` and `jade` progress bar, “34 of 50 committed · 68%”. */
export const WithGoal: Story = {
  render: () => ({
    template: `<cw-stat class="w-64" label="Points delivered" value="34" [goal]="{ value: 34, max: 50, unit: 'committed' }" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const bar: HTMLElement = within(light(canvasElement)).getByRole('progressbar', {
      name: 'Points delivered',
    });
    await expect(bar).toHaveAttribute('aria-valuenow', '34');
  },
};

/** Period comparison: the change as a tinted pill. */
export const PeriodComparison: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap gap-4">
        <cw-stat class="w-64" label="Done — Sprint 14" value="21" delta="+50%" trend="up" sentiment="positive" deltaVariant="pill" comparison="against 14 in Sprint 13" />
        <cw-stat class="w-64" label="Overdue — Sprint 14" value="5" delta="+25%" trend="up" sentiment="negative" deltaVariant="pill" comparison="against 4 in Sprint 13" />
      </div>`,
  }),
};

/** First load: shimmer blocks, the real label, `aria-busy`. */
export const Loading: Story = {
  render: () => ({
    template: `<cw-stat class="w-64" label="Overdue" value="3" loading />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    await expect(scope.querySelector('cw-stat')).toHaveAttribute('aria-busy', 'true');
  },
};

/** Refresh: the old value stays, a spinner follows the label. */
export const Refreshing: Story = {
  render: () => ({
    template: `<cw-stat class="w-64" label="Open tasks" value="18" delta="Stable" comparison="since Monday" refreshing />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(
      within(light(canvasElement)).getByRole('status', { name: 'Refreshing' }),
    ).toBeVisible();
  },
};

/** Size `sm` in a group, with and without a change (members have no history). */
export const Small: Story = {
  render: () => ({
    template: `
      <cw-stat-group ariaLabel="Sprint 14" class="w-full">
        <cw-stat size="sm" label="Open" value="18" delta="Stable" />
        <cw-stat size="sm" label="Done" value="12" delta="+3" trend="up" sentiment="positive" />
        <cw-stat size="sm" label="Overdue" value="2" delta="−1" trend="down" sentiment="positive" />
        <cw-stat size="sm" label="Members" value="4" />
      </cw-stat-group>`,
  }),
};

/**
 * The timesheet figures of the mockup: a decorative icon before each label (`ng-template[cwStatIcon]`).
 */
export const WithIcons: Story = {
  render: () => ({
    template: `
      <div class="grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
        <cw-stat label="Week total" value="31h 30m" comparison="42 entries">
          <ng-template cwStatIcon><ng-icon name="phosphorClockCountdownBold" aria-hidden="true" /></ng-template>
        </cw-stat>
        <cw-stat label="Average per working day" value="6h 18m" comparison="5 days with time">
          <ng-template cwStatIcon><ng-icon name="phosphorChartLineBold" aria-hidden="true" /></ng-template>
        </cw-stat>
        <cw-stat label="Longest task" value="7h 45m" comparison="CAD-482 · Fix the CSV export">
          <ng-template cwStatIcon><ng-icon name="phosphorTrophyBold" aria-hidden="true" /></ng-template>
        </cw-stat>
        <cw-stat label="Estimated for these tasks" value="40h" comparison="79% used">
          <ng-template cwStatIcon><ng-icon name="phosphorTargetBold" aria-hidden="true" /></ng-template>
        </cw-stat>
      </div>`,
  }),
};

/**
 * The home counters of the mockup: two by two with inner borders below 1024 px, one row above
 * (`layout="responsive"`), and the late count in grenat (`valueTone="negative"`).
 */
export const ResponsiveGroupAndValueTone: Story = {
  render: () => ({
    template: `
      <cw-stat-group ariaLabel="My tasks" layout="responsive" class="w-full">
        <cw-stat label="Assigned to me" value="12" comparison="open tasks" />
        <cw-stat label="Overdue" value="3" valueTone="negative" comparison="to reschedule" />
        <cw-stat label="Today" value="2" comparison="due today" />
        <cw-stat label="Done" value="21" comparison="since the sprint started" />
      </cw-stat-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const group: HTMLElement = within(light(canvasElement)).getByRole('group', {
      name: 'My tasks',
    });
    await expect(group).toHaveAttribute('data-layout', 'responsive');
    await expect(group.querySelector('[data-value-tone="negative"]')).toHaveTextContent('3');
  },
};
