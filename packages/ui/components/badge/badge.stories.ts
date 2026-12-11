import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwBadge } from './badge.component';
import { CwPriorityBadge } from './priority-badge/priority-badge.component';
import { CwStatusBadge } from './status-badge/status-badge.component';

/**
 * Constant meta
 *
 * @description
 * Badge, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * Copy from the sheet and the mockup (`App.dc.html`).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Badge',
  decorators: [moduleMetadata({ imports: [CwBadge, CwStatusBadge, CwPriorityBadge] })],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for badge examples and interactions.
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

/** The six variants at the default size. */
export const Variants: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <span cwBadge>New</span>
        <span cwBadge variant="secondary">Draft</span>
        <span cwBadge variant="destructive">Failed</span>
        <span cwBadge variant="outline">Front</span>
        <span cwBadge variant="ghost">Filter</span>
        <a cwBadge variant="link" href="#list">View list</a>
      </div>`,
  }),
};

/** `default` (22 px) and `sm` (18 px); the counter is a `secondary` `sm` pill, its number doubled for screen readers. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <span cwBadge variant="outline">API</span>
        <span cwBadge variant="outline" size="sm">API</span>
      </div>
      <div class="mt-3 flex flex-wrap items-center gap-5 text-sm">
        <span class="flex items-center gap-1.5 font-medium">Comments
          <span cwBadge variant="secondary" size="sm" shape="pill" class="min-w-[18px] tabular-nums">
            <span aria-hidden="true">12</span><span class="sr-only">comments</span>
          </span>
        </span>
        <span class="flex items-center gap-1.5">Tasks
          <span cwBadge variant="secondary" size="sm" shape="pill" class="min-w-[18px] tabular-nums">
            <span aria-hidden="true">99+</span><span class="sr-only">more than 99 tasks</span>
          </span>
        </span>
      </div>`,
  }),
};

/** `tone`: success, warning and error, alone, with the leading dot, as pills, small, and clickable. */
export const Tones: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <span cwBadge tone="success">Analysis ready</span>
        <span cwBadge tone="warning">Changes requested</span>
        <span cwBadge tone="error">Failed</span>
      </div>
      <div class="mt-3 flex flex-wrap items-center gap-2">
        <span cwBadge tone="success" dot>Ready</span>
        <span cwBadge tone="warning" dot>Waiting</span>
        <span cwBadge tone="error" dot>Blocked</span>
        <span cwBadge variant="outline" dot>Draft</span>
      </div>
      <div class="mt-3 flex flex-wrap items-center gap-2">
        <span cwBadge tone="success" size="sm" shape="pill">Live</span>
        <span cwBadge tone="error" size="sm" shape="pill">3 errors</span>
        <a cwBadge tone="success" href="#report">Report</a>
        <button cwBadge tone="warning">Review</button>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const ready: HTMLElement | undefined = Array.from(
      scope.querySelectorAll<HTMLElement>('[data-tone="success"]'),
    ).find((badge) => badge.textContent.trim() === 'Ready');
    await expect(ready?.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    await expect(within(scope).getByRole('button', { name: 'Review' })).toHaveAttribute(
      'data-tone',
      'warning',
    );
  },
};

/** Goal health pills of the mockup (`App.dc.html`, goals): a tone, the leading dot and the pill shape. */
export const HealthPills: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <span cwBadge tone="success" shape="pill" dot>Achieved</span>
        <span cwBadge tone="success" shape="pill" dot>On track</span>
        <span cwBadge tone="warning" shape="pill" dot>At risk</span>
        <span cwBadge tone="error" shape="pill" dot>Behind</span>
      </div>`,
  }),
};

/** `cw-status-badge`: the ten statuses, icon and word always together. */
export const Statuses: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <cw-status-badge status="triage" />
        <cw-status-badge status="backlog" />
        <cw-status-badge status="todo" />
        <cw-status-badge status="progress" />
        <cw-status-badge status="review" />
        <cw-status-badge status="testing" />
        <cw-status-badge status="waiting" />
        <cw-status-badge status="blocked" />
        <cw-status-badge status="done" />
        <cw-status-badge status="cancelled" />
      </div>
      <div class="mt-3 flex flex-wrap items-center gap-2">
        <cw-status-badge status="progress" size="sm" />
        <cw-status-badge status="done" size="sm" />
      </div>`,
  }),
};

/** `cw-priority-badge`: the four priorities with their word, then the bars alone, named as an image. */
export const Priorities: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-1">
        <cw-priority-badge priority="urgente" />
        <cw-priority-badge priority="haute" />
        <cw-priority-badge priority="moyenne" />
        <cw-priority-badge priority="basse" />
      </div>
      <div class="mt-3 flex items-center gap-3">
        <span class="text-xs text-muted-foreground">Without label</span>
        <cw-priority-badge priority="urgente" [showLabel]="false" />
        <cw-priority-badge priority="haute" [showLabel]="false" />
        <cw-priority-badge priority="moyenne" [showLabel]="false" />
        <cw-priority-badge priority="basse" [showLabel]="false" />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole(role: string, options?: { name?: string }): HTMLElement;
      getByText(text: string): HTMLElement;
    } = within(light(canvasElement));
    await expect(scope.getByRole('img', { name: 'High priority' })).toBeInTheDocument();
    await expect(scope.getByText('Urgent')).toBeInTheDocument();
  },
};

/** Clickable badges: a link and a button take the hover veil and the focus ring; a disabled link leaves the tab order. */
export const Clickable: Story = {
  render: () => ({
    props: { count: 0 },
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <a cwBadge variant="outline" href="#design">Design</a>
        <button cwBadge variant="ghost" (click)="count = count + 1">Filter</button>
        <a cwBadge variant="secondary" href="#draft">Draft</a>
        <a cwBadge variant="outline" href="#archive" disabled>Archived</a>
        <span class="text-sm text-muted-foreground" role="status">{{ count }} filter(s)</span>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    await userEvent.tab();
    await expect(scope.getByRole('link', { name: 'Design' })).toHaveFocus();
    await userEvent.tab();
    await expect(scope.getByRole('button', { name: 'Filter' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(scope.getByRole('status')).toHaveTextContent('1 filter(s)');
    await expect(scope.getByRole('link', { name: 'Archived' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  },
};
