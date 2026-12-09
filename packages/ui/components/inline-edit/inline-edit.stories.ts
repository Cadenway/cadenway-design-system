import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwInlineEdit } from './inline-edit.component';

/**
 * Constant meta
 *
 * @description
 * Inline Edit, every state of its sheet in the Design System artifact, in the light and the dark
 * theme. Copy from the mockup (`App.dc.html`, task panel title).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/InlineEdit',
  decorators: [moduleMetadata({ imports: [CwInlineEdit] })],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook story for inline edit examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Function light
 *
 * @description
 * Returns the light-theme story container.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing theme scopes.
 *
 * @returns {HTMLElement} Container for the light theme.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

/** Reading: the bare text in its context size; the pencil shows on hover and focus. */
export const Reading: Story = {
  render: () => ({
    template: `
      <div class="grid w-80 gap-3">
        <p class="text-2xl font-semibold tracking-tight"><cw-inline-edit value="Sprint 14" ariaLabel="Sprint name" /></p>
        <p class="text-lg font-semibold"><cw-inline-edit value="Fix the CSV export for tasks" ariaLabel="Task title" /></p>
        <p class="text-sm font-medium"><cw-inline-edit value="In review" ariaLabel="Column name" /></p>
      </div>`,
  }),
};

/** Empty: the placeholder in muted ink. */
export const Empty: Story = {
  render: () => ({
    template: `
      <p class="w-80 text-sm">
        <cw-inline-edit placeholder="Add a description…" ariaLabel="Description" />
      </p>`,
  }),
};

/** Editing: the field at the same place, text selected, the help line in keys. */
export const Editing: Story = {
  render: () => ({
    template: `
      <p class="w-80 text-lg font-semibold">
        <cw-inline-edit value="Fix the CSV export for tasks (UTF-8)" [editing]="true" ariaLabel="Task title" />
      </p>`,
  }),
};

/** Saving: the text with the spinner and “Saving…”, `aria-busy`, not clickable. */
export const Saving: Story = {
  render: () => ({
    template: `
      <p class="w-80 text-lg font-semibold">
        <cw-inline-edit value="Fix the CSV export for tasks" saving ariaLabel="Task title" />
      </p>`,
  }),
};

/** Error: the field stays open, `aria-invalid`, the message under it. */
export const ServerError: Story = {
  render: () => ({
    template: `
      <p class="w-80 text-lg font-semibold">
        <cw-inline-edit value="" required placeholder="Task title" ariaLabel="Task title"
          [editing]="true" error="The title is required." />
      </p>`,
  }),
};

/** Read-only: bare text, no hover nor pencil, a lock. */
export const ReadOnly: Story = {
  render: () => ({
    template: `
      <p class="w-80 text-lg font-semibold">
        <cw-inline-edit value="Write the Docker install guide" readonly />
      </p>`,
  }),
};

/** Multiline: a textarea that grows; Ctrl + Enter validates. */
export const Multiline: Story = {
  render: () => ({
    template: `
      <div class="grid w-80 gap-4 text-sm">
        <cw-inline-edit multiline ariaLabel="Description"
          value="The export drops accents from titles. Force UTF-8 with a BOM for Excel." />
        <cw-inline-edit multiline [editing]="true" ariaLabel="List description"
          value="The export drops accents from titles. Force UTF-8 with a BOM for Excel, and keep the comma as the separator." />
      </div>`,
  }),
};

/** Keyboard: Enter opens the field, typing and Enter validate, the focus returns to the text. */
export const Keyboard: Story = {
  render: () => ({
    props: { saved: '' },
    template: `
      <div class="grid w-80 gap-2">
        <p class="text-lg font-semibold">
          <cw-inline-edit value="Fix the CSV export" ariaLabel="Task title" (save)="saved = $event" />
        </p>
        <p class="text-xs text-muted-foreground" role="status">{{ saved }}</p>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole: (role: string, options?: { name: string }) => HTMLElement } = within(
      light(canvasElement),
    );
    const read: HTMLElement = scope.getByRole('button', { name: 'Fix the CSV export' });

    await userEvent.click(read);
    const input: HTMLElement = scope.getByRole('textbox', { name: 'Task title' });
    await expect(input).toHaveFocus();
    await userEvent.keyboard('{End} for tasks{Enter}');
    await expect(scope.getByRole('status')).toHaveTextContent('Fix the CSV export for tasks');
    await expect(scope.getByRole('button', { name: 'Fix the CSV export for tasks' })).toHaveFocus();
  },
};
