import { CwButton } from '@cadenway/ui/components/button';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwCollapsibleChevron } from './collapsible-chevron/collapsible-chevron.component';
import { CwCollapsibleContent } from './collapsible-content/collapsible-content.component';
import { CwCollapsibleTrigger } from './collapsible-trigger/collapsible-trigger.directive';
import { CwCollapsible } from './collapsible.component';

/**
 * Constant meta
 *
 * @description
 * Collapsible, every variant and state of its sheet in the Design System artifact, in the light and
 * the dark theme. Copy from the sheet's preview and the mockup (`App.dc.html`, task detail).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Collapsible',
  decorators: [
    moduleMetadata({
      imports: [
        CwCollapsible,
        CwCollapsibleTrigger,
        CwCollapsibleContent,
        CwCollapsibleChevron,
        CwButton,
        CwStatusIcon,
      ],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for collapsible examples and interactions.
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

/**
 * Constant SUBTASKS
 *
 * @description
 * Shared subtask markup used in the collapsible stories, with status icons and task labels.
 *
 * @type {string}
 */
const SUBTASKS: string = `
  <ul class="flex flex-col pt-1">
    <li class="flex h-8 items-center gap-2 px-2 text-sm">
      <cw-status-icon status="done" />
      <span class="truncate text-muted-foreground line-through decoration-line-control">Reproduce with Excel 365</span>
    </li>
    <li class="flex h-8 items-center gap-2 px-2 text-sm">
      <cw-status-icon status="done" />
      <span class="truncate text-muted-foreground line-through decoration-line-control">Identify the encoding</span>
    </li>
    <li class="flex h-8 items-center gap-2 px-2 text-sm">
      <cw-status-icon status="progress" /><span class="truncate">Add the UTF-8 BOM</span>
    </li>
    <li class="flex h-8 items-center gap-2 px-2 text-sm">
      <cw-status-icon status="todo" /><span class="truncate">Test LibreOffice</span>
    </li>
    <li class="flex h-8 items-center gap-2 px-2 text-sm">
      <cw-status-icon status="todo" /><span class="truncate">Update the docs</span>
    </li>
  </ul>`;

/** Block header with an icon button: the subtasks of a task, open. */
export const HeaderWithIconButton: Story = {
  render: () => ({
    template: `
      <cw-collapsible #block="cwCollapsible" class="w-80" [expanded]="true">
        <div class="flex items-center justify-between gap-4 pl-2">
          <h4 class="text-sm font-semibold">Subtasks <span class="font-normal text-muted-foreground tabular-nums">2 / 5</span></h4>
          <button cwButton variant="ghost" size="icon-sm" cwCollapsibleTrigger
                  [attr.aria-label]="block.expanded() ? 'Collapse subtasks' : 'Expand subtasks'">
            <cw-collapsible-chevron />
          </button>
        </div>
        <cw-collapsible-content>${SUBTASKS}</cw-collapsible-content>
      </cw-collapsible>`,
  }),
};

/** Group rows of the List view: open, closed, disabled (an empty group). */
export const GroupRows: Story = {
  render: () => ({
    template: `
      <div class="flex w-96 flex-col">
        <cw-collapsible class="border-b" [expanded]="true">
          <button cwCollapsibleTrigger variant="row">
            <cw-collapsible-chevron direction="right" /><cw-status-icon status="progress" />En cours
            <span class="text-xs font-normal tabular-nums text-muted-foreground">2</span>
          </button>
          <cw-collapsible-content>
            <ul class="pb-1 pl-6">
              <li class="flex h-8 items-center gap-2 text-sm"><span class="shrink-0 font-mono text-xs text-muted-foreground">CAD-482</span><span class="truncate">Fix the task CSV export</span></li>
              <li class="flex h-8 items-center gap-2 text-sm"><span class="shrink-0 font-mono text-xs text-muted-foreground">CAD-479</span><span class="truncate">Mock up the Calendar view</span></li>
            </ul>
          </cw-collapsible-content>
        </cw-collapsible>
        <cw-collapsible class="border-b">
          <button cwCollapsibleTrigger variant="row">
            <cw-collapsible-chevron direction="right" /><cw-status-icon status="done" />Done
            <span class="text-xs font-normal tabular-nums text-muted-foreground">4</span>
          </button>
          <cw-collapsible-content>
            <ul class="pb-1 pl-6">
              <li class="flex h-8 items-center gap-2 text-sm"><span class="shrink-0 font-mono text-xs text-muted-foreground">CAD-466</span><span class="truncate">Write the Docker installation guide</span></li>
            </ul>
          </cw-collapsible-content>
        </cw-collapsible>
        <cw-collapsible disabled>
          <button cwCollapsibleTrigger variant="row">
            <cw-collapsible-chevron direction="right" /><cw-status-icon status="blocked" />Blocked
            <span class="text-xs font-normal tabular-nums text-muted-foreground">0</span>
          </button>
          <cw-collapsible-content />
        </cw-collapsible>
      </div>`,
  }),
};

/** “Show more”: the first elements stay visible, the button's label follows the state. */
export const ShowMore: Story = {
  render: () => ({
    template: `
      <cw-collapsible #more="cwCollapsible" class="w-80">
        <ul class="flex flex-col">
          <li class="flex h-8 items-center gap-2 px-2 text-sm"><cw-status-icon status="done" /><span class="truncate text-muted-foreground line-through decoration-line-control">Reproduce with Excel 365</span></li>
          <li class="flex h-8 items-center gap-2 px-2 text-sm"><cw-status-icon status="done" /><span class="truncate text-muted-foreground line-through decoration-line-control">Identify the encoding</span></li>
          <li class="flex h-8 items-center gap-2 px-2 text-sm"><cw-status-icon status="progress" /><span class="truncate">Add the UTF-8 BOM</span></li>
        </ul>
        <cw-collapsible-content>
          <ul class="flex flex-col">
            <li class="flex h-8 items-center gap-2 px-2 text-sm"><cw-status-icon status="todo" /><span class="truncate">Test LibreOffice</span></li>
            <li class="flex h-8 items-center gap-2 px-2 text-sm"><cw-status-icon status="todo" /><span class="truncate">Update the docs</span></li>
          </ul>
        </cw-collapsible-content>
        <div class="pt-1">
          <button cwButton variant="ghost" size="sm" cwCollapsibleTrigger>
            {{ more.expanded() ? 'Show less' : 'Show 2 more' }}<cw-collapsible-chevron />
          </button>
        </div>
      </cw-collapsible>`,
  }),
};

/** Trigger states: closed, open (chevron at 180°) and disabled. */
export const TriggerStates: Story = {
  render: () => ({
    template: `
      <div class="flex items-start gap-8">
        <cw-collapsible>
          <button cwButton variant="ghost" size="icon-sm" cwCollapsibleTrigger aria-label="Expand subtasks"><cw-collapsible-chevron /></button>
          <cw-collapsible-content />
        </cw-collapsible>
        <cw-collapsible [expanded]="true">
          <button cwButton variant="ghost" size="icon-sm" cwCollapsibleTrigger aria-label="Collapse subtasks"><cw-collapsible-chevron /></button>
          <cw-collapsible-content />
        </cw-collapsible>
        <cw-collapsible disabled>
          <button cwButton variant="ghost" size="icon-sm" cwCollapsibleTrigger aria-label="Expand subtasks"><cw-collapsible-chevron /></button>
          <cw-collapsible-content />
        </cw-collapsible>
      </div>`,
  }),
};

/** Enter and Space open and close the block from its trigger. */
export const Keyboard: Story = {
  render: () => ({
    template: `
      <cw-collapsible #block="cwCollapsible" class="w-80">
        <div class="flex items-center justify-between gap-4 pl-2">
          <h4 class="text-sm font-semibold">Subtasks <span class="font-normal text-muted-foreground tabular-nums">2 / 5</span></h4>
          <button cwButton variant="ghost" size="icon-sm" cwCollapsibleTrigger
                  [attr.aria-label]="block.expanded() ? 'Collapse subtasks' : 'Expand subtasks'">
            <cw-collapsible-chevron />
          </button>
        </div>
        <cw-collapsible-content>${SUBTASKS}</cw-collapsible-content>
      </cw-collapsible>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const trigger: HTMLElement = scope.getByRole('button', { name: 'Expand subtasks' });

    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(trigger).toHaveAccessibleName('Collapse subtasks');
    await userEvent.keyboard(' ');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};
