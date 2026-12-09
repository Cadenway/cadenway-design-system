import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { CwSeparator } from './separator.component';

/**
 * Constant meta
 *
 * @description
 * Separator, every state of its sheet in the Design System artifact, in the light and the dark
 * theme. Copy from the sheet and the mockup (`App.dc.html`, task panel and activity feed).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Separator',
  decorators: [moduleMetadata({ imports: [CwSeparator] })],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for the separator examples and interactions.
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

/** Horizontal, `my-3` between two sections of a panel; decorative. */
export const Horizontal: Story = {
  render: () => ({
    template: `
      <div class="w-80">
        <div class="text-sm font-medium">CAD-482</div>
        <p class="text-sm text-muted-foreground">Fix the task CSV export</p>
        <cw-separator class="my-3" />
        <p class="text-xs text-muted-foreground">Created by Léa Martin on Nov 2</p>
      </div>`,
  }),
};

/** Vertical: `h-4` in a toolbar, stretched between links in a line of text. */
export const Vertical: Story = {
  render: () => ({
    template: `
      <div class="grid gap-4">
        <div class="flex items-center gap-2 text-sm">
          <span>List</span>
          <cw-separator orientation="vertical" class="h-4" />
          <span>Filter</span>
          <span>Sort</span>
        </div>
        <div class="flex h-5 items-center gap-3 text-sm">
          <a href="#details" class="rounded-sm hover:underline">Details</a>
          <cw-separator orientation="vertical" />
          <a href="#subtasks" class="rounded-sm hover:underline">Subtasks</a>
          <cw-separator orientation="vertical" />
          <a href="#activity" class="rounded-sm hover:underline">Activity</a>
        </div>
      </div>`,
  }),
};

/** With a label: a date in the activity feed, “or” between two choices; semantic. */
export const WithLabel: Story = {
  render: () => ({
    template: `
      <div class="grid w-80 gap-4">
        <cw-separator [decorative]="false">Today</cw-separator>
        <cw-separator [decorative]="false">or</cw-separator>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const separators: HTMLElement[] = within(light(canvasElement)).getAllByRole('separator');
    await expect(separators).toHaveLength(2);
  },
};

/** In a menu, `-mx-1 my-1`: the line touches the edges of the panel. */
export const InMenu: Story = {
  render: () => ({
    template: `
      <div class="w-56 rounded-lg border bg-popover p-1 text-sm text-popover-foreground shadow-md">
        <div class="rounded-md px-2 py-1.5">Duplicate</div>
        <div class="rounded-md px-2 py-1.5">Copy link</div>
        <cw-separator class="-mx-1 my-1" />
        <div class="rounded-md px-2 py-1.5 text-destructive">Delete</div>
      </div>`,
  }),
};
