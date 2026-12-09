import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorWarningCircleBold } from '@ng-icons/phosphor-icons/bold';
import { phosphorCheckCircleFill } from '@ng-icons/phosphor-icons/fill';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { CwProgress } from './progress.component';

/**
 * Constant meta
 *
 * @description
 * Progress, every state of its sheet in the Design System artifact, in the light and the dark
 * theme. Copy from the sheet's section on uses in Cadenway (sprint, import, subtasks, storage quota).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Progress',
  decorators: [
    moduleMetadata({ imports: [CwProgress, NgIcon] }),
    applicationConfig({
      providers: [provideIcons({ phosphorCheckCircleFill, phosphorWarningCircleBold })],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for progress examples and interactions.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Function light
 *
 * @description
 * Locates the light-theme copy rendered by the shared Storybook preview decorator.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing the theme examples.
 *
 * @returns {HTMLElement} Element containing the light-theme example.
 *
 * @throws {Error} When the expected light-theme scope is missing.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

/** The four variants at the three sizes, at 60%; `primary` is the mockup's violet bar. */
export const VariantsAndSizes: Story = {
  render: () => ({
    template: `
      <div class="grid w-full max-w-xl grid-cols-[5rem_1fr_1fr_1fr_1fr] items-center gap-x-5 gap-y-3 text-xs text-muted-foreground">
        <span></span><code>default</code><code>success</code><code>destructive</code><code>primary</code>
        <span>sm · 4 px</span>
        <cw-progress size="sm" [value]="60" ariaLabel="Example default sm" />
        <cw-progress size="sm" variant="success" [value]="60" ariaLabel="Example success sm" />
        <cw-progress size="sm" variant="destructive" [value]="60" ariaLabel="Example destructive sm" />
        <cw-progress size="sm" variant="primary" [value]="60" ariaLabel="Example primary sm" />
        <span>default · 6 px</span>
        <cw-progress [value]="60" ariaLabel="Example default default" />
        <cw-progress variant="success" [value]="60" ariaLabel="Example success default" />
        <cw-progress variant="destructive" [value]="60" ariaLabel="Example destructive default" />
        <cw-progress variant="primary" [value]="60" ariaLabel="Example primary default" />
        <span>lg · 8 px</span>
        <cw-progress size="lg" [value]="60" ariaLabel="Example default lg" />
        <cw-progress size="lg" variant="success" [value]="60" ariaLabel="Example success lg" />
        <cw-progress size="lg" variant="destructive" [value]="60" ariaLabel="Example destructive lg" />
        <cw-progress size="lg" variant="primary" [value]="60" ariaLabel="Example primary lg" />
      </div>`,
  }),
};

/** Empty, in progress and complete; the value is always written next to the bar. */
export const Values: Story = {
  render: () => ({
    template: `
      <div class="grid w-full max-w-sm gap-3">
        <div class="grid grid-cols-[1fr_auto] items-center gap-3">
          <cw-progress [value]="0" ariaLabel="Progress 0%" />
          <span class="w-24 text-right text-xs text-muted-foreground tabular-nums">0% · empty</span>
        </div>
        <div class="grid grid-cols-[1fr_auto] items-center gap-3">
          <cw-progress [value]="40" ariaLabel="Progress 40%" />
          <span class="w-24 text-right text-xs text-muted-foreground tabular-nums">40% · in progress</span>
        </div>
        <div class="grid grid-cols-[1fr_auto] items-center gap-3">
          <cw-progress [value]="100" ariaLabel="Progress 100%" />
          <span class="w-24 text-right text-xs text-muted-foreground tabular-nums">100% · done</span>
        </div>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    await expect(scope.getByRole('progressbar', { name: 'Progress 100%' })).toHaveAttribute(
      'data-state',
      'complete',
    );
    await expect(scope.getByRole('progressbar', { name: 'Progress 40%' })).toHaveAttribute(
      'aria-valuetext',
      '40%',
    );
  },
};

/** An unknown amount: a pulsing segment, no `aria-valuenow` (import analysis). */
export const Indeterminate: Story = {
  render: () => ({
    template: `
      <div class="grid w-full max-w-sm gap-1.5">
        <div class="flex items-center justify-between gap-3 text-sm">
          <span class="font-medium">Analyzing the file…</span>
          <span class="text-muted-foreground tabular-nums">export-trello.json</span>
        </div>
        <cw-progress [value]="null" ariaLabel="File analysis" />
        <div class="mt-2 grid grid-cols-2 gap-3">
          <cw-progress size="sm" [value]="null" ariaLabel="Uploading" />
          <cw-progress size="lg" [value]="null" ariaLabel="Preparing" />
        </div>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const bar: HTMLElement = within(light(canvasElement)).getByRole('progressbar', {
      name: 'File analysis',
    });
    await expect(bar).toHaveAttribute('data-state', 'indeterminate');
    await expect(bar).not.toHaveAttribute('aria-valuenow');
  },
};

/** In Cadenway: the sprint header and a JSON import. */
export const SprintAndImport: Story = {
  render: () => ({
    template: `
      <div class="grid w-full max-w-sm gap-4">
        <div class="grid gap-1.5">
          <div class="flex items-center justify-between gap-3 text-sm">
            <span class="font-medium">Sprint 14</span>
            <span class="text-muted-foreground tabular-nums">17 / 25 tasks · 68%</span>
          </div>
          <cw-progress [value]="68" ariaLabel="Sprint 14 progress" />
        </div>
        <div class="grid gap-1.5">
          <div class="flex items-center justify-between gap-3 text-sm">
            <span class="font-medium">Importing 48 tasks</span>
            <span class="text-muted-foreground tabular-nums">12%</span>
          </div>
          <cw-progress size="lg" [value]="12" ariaLabel="Importing 48 tasks" />
        </div>
      </div>`,
  }),
};

/** In Cadenway: subtasks done (`success`), a finished checklist and an exceeded quota (error). */
export const SubtasksAndQuota: Story = {
  render: () => ({
    template: `
      <div class="grid w-full max-w-sm gap-4">
        <div class="flex items-center gap-3 text-sm whitespace-nowrap">
          <span class="font-medium">Subtasks</span>
          <div class="w-20 shrink-0">
            <cw-progress variant="success" size="sm" [value]="2" [max]="5" ariaLabel="Subtasks done" valueText="2 of 5" />
          </div>
          <span class="text-muted-foreground tabular-nums">2 / 5</span>
        </div>
        <div class="grid gap-1.5">
          <div class="flex items-center justify-between gap-3 text-sm">
            <span class="font-medium">Acceptance checklist</span>
            <span class="flex items-center gap-1.5 text-muted-foreground tabular-nums">
              5 / 5 <ng-icon name="phosphorCheckCircleFill" size="0.875rem" class="[--ng-icon__color:var(--jade)]" aria-hidden="true" /> Done
            </span>
          </div>
          <cw-progress variant="success" [value]="5" [max]="5" ariaLabel="Acceptance checklist" valueText="5 of 5, done" />
        </div>
        <div class="grid gap-1.5">
          <div class="flex items-center justify-between gap-3 text-sm">
            <span class="font-medium">Storage</span>
            <span class="text-muted-foreground tabular-nums">52 GB / 50 GB</span>
          </div>
          <cw-progress variant="destructive" [value]="100" ariaLabel="Storage used" valueText="104%, quota exceeded" />
          <p class="flex items-center gap-1.5 text-xs text-destructive">
            <ng-icon name="phosphorWarningCircleBold" size="0.875rem" aria-hidden="true" />
            Quota exceeded: uploads are blocked.
          </p>
        </div>
      </div>`,
  }),
};

/**
 * The goals of the mockup: each goal's progress with the progress expected at this date as a thin
 * tick over the bar (`expected`), behind and ahead of it.
 */
export const ExpectedProgress: Story = {
  render: () => ({
    template: `
      <div class="grid w-full max-w-xs gap-3" title="Vertical tick: progress expected at this date">
        <div class="flex items-center gap-2">
          <cw-progress class="min-w-0 flex-1" variant="success" [value]="72" [expected]="55" ariaLabel="Reduce the response time" valueText="72%, expected 55%" />
          <span class="w-10 shrink-0 text-right text-sm font-medium tabular-nums">72%</span>
        </div>
        <div class="flex items-center gap-2">
          <cw-progress class="min-w-0 flex-1" variant="destructive" [value]="20" [expected]="55" ariaLabel="Launch the GitLab integration" valueText="20%, expected 55%" />
          <span class="w-10 shrink-0 text-right text-sm font-medium tabular-nums">20%</span>
        </div>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    await expect(
      scope.getByRole('progressbar', { name: 'Launch the GitLab integration' }),
    ).toHaveAttribute('aria-valuetext', '20%, expected 55%');
  },
};
