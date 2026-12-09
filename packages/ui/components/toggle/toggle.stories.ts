import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorArrowElbowDownRightBold,
  phosphorTextBBold,
  phosphorTextItalicBold,
  phosphorUserBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwToggle } from './toggle.component';

/**
 * Constant meta
 *
 * @description
 * Toggle, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * Copy from the sheet's "In Cadenway" section (view toolbar, description editor).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Toggle',
  decorators: [
    moduleMetadata({ imports: [CwToggle, NgIcon] }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorArrowElbowDownRightBold,
          phosphorTextBBold,
          phosphorTextItalicBold,
          phosphorUserBold,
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
 * Storybook configuration used for toggle examples and interactions.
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

/** The two variants, off and on. */
export const Variants: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <button cwToggle><ng-icon name="phosphorArrowElbowDownRightBold" /> Subtasks</button>
        <button cwToggle [pressed]="true"><ng-icon name="phosphorArrowElbowDownRightBold" /> Show subtasks</button>
        <button cwToggle variant="outline"><ng-icon name="phosphorUserBold" /> Only mine</button>
        <button cwToggle variant="outline" [pressed]="true">Hide completed</button>
      </div>`,
  }),
};

/** The three sizes, aligned on the buttons of the row; icon toggles named by `aria-label`. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <button cwToggle size="sm" aria-label="Bold (small)"><ng-icon name="phosphorTextBBold" /></button>
        <button cwToggle aria-label="Bold"><ng-icon name="phosphorTextBBold" /></button>
        <button cwToggle size="lg" aria-label="Bold (large)"><ng-icon name="phosphorTextBBold" /></button>
        <button cwToggle variant="outline" size="sm">Only mine</button>
        <button cwToggle variant="outline">Only mine</button>
        <button cwToggle variant="outline" size="lg">Only mine</button>
      </div>`,
  }),
};

/** Disabled, off and on: the pressed state stays readable. */
export const Disabled: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <button cwToggle variant="outline" disabled>Only mine</button>
        <button cwToggle variant="outline" disabled [pressed]="true">Hide completed</button>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const hide: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Hide completed',
    });

    await expect(hide).toBeDisabled();
    await expect(hide).toHaveAttribute('aria-pressed', 'true');
  },
};

/** Keyboard: Tab reaches the toggle, Space and Enter flip it. */
export const Keyboard: Story = {
  render: () => ({
    template: `
      <div class="flex items-center gap-1">
        <button cwToggle size="sm" aria-label="Bold"><ng-icon name="phosphorTextBBold" /></button>
        <button cwToggle size="sm" aria-label="Italic"><ng-icon name="phosphorTextItalicBold" /></button>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const bold: HTMLElement = within(light(canvasElement)).getByRole('button', { name: 'Bold' });

    await userEvent.tab();
    await expect(bold).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(bold).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{Enter}');
    await expect(bold).toHaveAttribute('aria-pressed', 'false');
  },
};
