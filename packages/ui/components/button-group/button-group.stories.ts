import { CwButton } from '@cadenway/ui/components/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorArrowDownBold,
  phosphorArrowUpBold,
  phosphorCaretDownBold,
  phosphorCaretLeftBold,
  phosphorCaretRightBold,
  phosphorFunnelSimpleBold,
  phosphorPlusBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwButtonGroupSeparator } from './button-group-separator/button-group-separator.component';
import { CwButtonGroupText } from './button-group-text/button-group-text.component';
import { CwButtonGroup } from './button-group.component';

/**
 * Constant meta
 *
 * @description
 * Button Group, every state of its sheet in the Design System artifact, in the light and the dark
 * theme. Copy from the sheet's "In Cadenway" section (List header, toolbar, Sprint and Calendar
 * views).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/ButtonGroup',
  decorators: [
    moduleMetadata({
      imports: [CwButton, CwButtonGroup, CwButtonGroupSeparator, CwButtonGroupText, NgIcon],
    }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorArrowDownBold,
          phosphorArrowUpBold,
          phosphorCaretDownBold,
          phosphorCaretLeftBold,
          phosphorCaretRightBold,
          phosphorFunnelSimpleBold,
          phosphorPlusBold,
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
 * Storybook configuration used for button-group examples and interactions.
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

/** Split button: a `default` action, the separator, its variants. */
export const Split: Story = {
  render: () => ({
    template: `
      <cw-button-group ariaLabel="Create">
        <button cwButton><ng-icon name="phosphorPlusBold" /> Create task</button>
        <cw-button-group-separator />
        <button cwButton size="icon" aria-label="Task templates"><ng-icon name="phosphorCaretDownBold" /></button>
      </cw-button-group>`,
  }),
};

/** `outline` buttons welded horizontally: Filter, Sort, Group. */
export const Horizontal: Story = {
  render: () => ({
    template: `
      <cw-button-group ariaLabel="View">
        <button cwButton variant="outline"><ng-icon name="phosphorFunnelSimpleBold" /> Filter</button>
        <button cwButton variant="outline">Sort</button>
        <button cwButton variant="outline">Group</button>
      </cw-button-group>`,
  }),
};

/** Vertical: move up and down. */
export const Vertical: Story = {
  render: () => ({
    template: `
      <cw-button-group ariaLabel="Order" orientation="vertical">
        <button cwButton variant="outline" size="icon" aria-label="Move up"><ng-icon name="phosphorArrowUpBold" /></button>
        <button cwButton variant="outline" size="icon" aria-label="Move down"><ng-icon name="phosphorArrowDownBold" /></button>
      </cw-button-group>`,
  }),
};

/** With a text that names what follows. */
export const WithText: Story = {
  render: () => ({
    template: `
      <cw-button-group ariaLabel="Move">
        <cw-button-group-text>Move to</cw-button-group-text>
        <button cwButton variant="outline">Sprint 15 <ng-icon name="phosphorCaretDownBold" /></button>
      </cw-button-group>`,
  }),
};

/** Nested groups: “Today” and the week arrows, spaced by 8 px. */
export const Nested: Story = {
  render: () => ({
    template: `
      <cw-button-group ariaLabel="Calendar navigation">
        <button cwButton variant="outline">Today</button>
        <cw-button-group ariaLabel="Week">
          <button cwButton variant="outline" size="icon" aria-label="Previous week"><ng-icon name="phosphorCaretLeftBold" /></button>
          <button cwButton variant="outline" size="icon" aria-label="Next week"><ng-icon name="phosphorCaretRightBold" /></button>
        </cw-button-group>
      </cw-button-group>`,
  }),
};

/** The size comes from the buttons: `sm`, `default`, `lg` with the matching icon sizes. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-end gap-10">
        <cw-button-group ariaLabel="Sprint (small)">
          <button cwButton variant="outline" size="icon-sm" aria-label="Previous sprint"><ng-icon name="phosphorCaretLeftBold" /></button>
          <button cwButton variant="outline" size="sm">Sprint 14</button>
          <button cwButton variant="outline" size="icon-sm" aria-label="Next sprint"><ng-icon name="phosphorCaretRightBold" /></button>
        </cw-button-group>
        <cw-button-group ariaLabel="Sprint">
          <button cwButton variant="outline" size="icon" aria-label="Previous sprint"><ng-icon name="phosphorCaretLeftBold" /></button>
          <button cwButton variant="outline">Sprint 14</button>
          <button cwButton variant="outline" size="icon" aria-label="Next sprint"><ng-icon name="phosphorCaretRightBold" /></button>
        </cw-button-group>
        <cw-button-group ariaLabel="Sprint (large)">
          <button cwButton variant="outline" size="icon-lg" aria-label="Previous sprint"><ng-icon name="phosphorCaretLeftBold" /></button>
          <button cwButton variant="outline" size="lg">Sprint 14</button>
          <button cwButton variant="outline" size="icon-lg" aria-label="Next sprint"><ng-icon name="phosphorCaretRightBold" /></button>
        </cw-button-group>
      </div>`,
  }),
};

/** A disabled button: that one alone at 50 %, the group keeps its shape. */
export const Disabled: Story = {
  render: () => ({
    template: `
      <cw-button-group ariaLabel="Sprint">
        <button cwButton variant="outline" size="icon" aria-label="Previous sprint"><ng-icon name="phosphorCaretLeftBold" /></button>
        <button cwButton variant="outline">Sprint 16</button>
        <button cwButton variant="outline" size="icon" aria-label="Next sprint" disabled><ng-icon name="phosphorCaretRightBold" /></button>
      </cw-button-group>`,
  }),
};

/** Keyboard: every button is its own Tab stop; no arrow keys between them. */
export const Keyboard: Story = {
  render: () => ({
    template: `
      <cw-button-group ariaLabel="Sprint">
        <button cwButton variant="outline" size="icon" aria-label="Previous sprint"><ng-icon name="phosphorCaretLeftBold" /></button>
        <button cwButton variant="outline">Sprint 14</button>
        <button cwButton variant="outline" size="icon" aria-label="Next sprint"><ng-icon name="phosphorCaretRightBold" /></button>
      </cw-button-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );

    await userEvent.tab();
    await expect(scope.getByRole('button', { name: 'Previous sprint' })).toHaveFocus();
    await userEvent.tab();
    await expect(scope.getByRole('button', { name: 'Sprint 14' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(scope.getByRole('button', { name: 'Sprint 14' })).toHaveFocus();
  },
};
