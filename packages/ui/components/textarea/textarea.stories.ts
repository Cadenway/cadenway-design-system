import {
  CwField,
  CwFieldDescription,
  CwFieldError,
  CwFieldLabel,
} from '@cadenway/ui/components/field';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwTextarea } from './textarea.directive';

/**
 * Constant meta
 *
 * @description
 * Textarea, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * Labels, help and errors come from `cw-field`, which wires the ids. Copy from the sheet and the
 * mockup (task panel of `App.dc.html`).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Textarea',
  decorators: [
    moduleMetadata({
      imports: [CwTextarea, CwField, CwFieldDescription, CwFieldError, CwFieldLabel],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for textarea examples and interactions.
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

/** Rest, filled with help and counter, read-only, disabled and in error. */
export const States: Story = {
  render: () => ({
    template: `
      <div class="grid w-96 gap-5">
        <cw-field>
          <label cwFieldLabel>Description</label>
          <textarea cwTextarea placeholder="Add context, links, acceptance criteria…"></textarea>
        </cw-field>
        <cw-field>
          <label cwFieldLabel>Fix description</label>
          <textarea cwTextarea maxlength="5000">The CSV export drops accents from column names. Force UTF-8 with a BOM so that Excel reads them correctly.</textarea>
          <div class="flex justify-between gap-2">
            <cw-field-description>Markdown supported.</cw-field-description>
            <span class="text-xs text-muted-foreground tabular-nums">107 / 5,000</span>
          </div>
        </cw-field>
        <cw-field>
          <label cwFieldLabel>Original description</label>
          <textarea cwTextarea readonly>Imported from Trello on Nov 3, 2026.</textarea>
          <cw-field-description>Kept as is after the import.</cw-field-description>
        </cw-field>
        <cw-field disabled>
          <label cwFieldLabel>Automation message</label>
          <textarea cwTextarea disabled [value]="'Task {name} moved to Done.'"></textarea>
        </cw-field>
        <cw-field invalid>
          <label cwFieldLabel>Blocking reason</label>
          <textarea cwTextarea placeholder="What is holding the task up"></textarea>
          <cw-field-error>Explain what is blocking the task.</cw-field-error>
        </cw-field>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const reason: HTMLElement = within(light(canvasElement)).getByLabelText('Blocking reason');

    await expect(reason).toHaveAttribute('aria-invalid', 'true');
    await expect(reason).toHaveAccessibleDescription('Explain what is blocking the task.');
  },
};

/** `autoResize` off: the height comes from `rows`. */
export const FixedHeight: Story = {
  render: () => ({
    template: `
      <cw-field class="w-96">
        <label cwFieldLabel>Release note</label>
        <textarea cwTextarea [autoResize]="false" rows="4">CSV export: accents are kept.</textarea>
      </cw-field>`,
  }),
};

/** Tab enters the field, Enter inserts a line, the height follows the lines. */
export const Keyboard: Story = {
  render: () => ({
    template: `
      <cw-field class="w-96">
        <label cwFieldLabel>Blocking reason</label>
        <textarea cwTextarea></textarea>
      </cw-field>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const reason: HTMLElement = within(light(canvasElement)).getByLabelText('Blocking reason');

    await userEvent.tab();
    await expect(reason).toHaveFocus();
    await userEvent.keyboard('Waiting for the security{Enter}review.');
    await expect(reason).toHaveValue('Waiting for the security\nreview.');
  },
};
