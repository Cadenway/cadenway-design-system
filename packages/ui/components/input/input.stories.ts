import { CwButton } from '@cadenway/ui/components/button';
import {
  CwField,
  CwFieldDescription,
  CwFieldError,
  CwFieldLabel,
} from '@cadenway/ui/components/field';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwInput } from './input.directive';

/**
 * Constant meta
 *
 * @description
 * Input, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * Labels, help and errors come from `cw-field`, which wires the ids. Copy from the sheet and the
 * mockup (`App.dc.html`, `Compte.dc.html`).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Input',
  decorators: [
    moduleMetadata({
      imports: [CwInput, CwButton, CwField, CwFieldDescription, CwFieldError, CwFieldLabel],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for input examples and interactions.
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

/** Rest with a placeholder, filled with help, read-only, disabled and in error. */
export const States: Story = {
  render: () => ({
    template: `
      <div class="grid w-80 gap-5">
        <cw-field>
          <label cwFieldLabel>Task name</label>
          <input cwInput placeholder="E.g. Prepare the sprint review" />
        </cw-field>
        <cw-field>
          <label cwFieldLabel>Identifier prefix</label>
          <input cwInput value="CAD" />
          <cw-field-description>Used in CAD-482.</cw-field-description>
        </cw-field>
        <cw-field>
          <label cwFieldLabel>Space identifier</label>
          <input cwInput value="spc_8f2k1q" readonly />
          <cw-field-description>Generated automatically.</cw-field-description>
        </cw-field>
        <cw-field disabled>
          <label cwFieldLabel>URL de l'instance</label>
          <input cwInput value="https://cadenway.example.com" disabled />
          <cw-field-description>Set at installation.</cw-field-description>
        </cw-field>
        <cw-field invalid>
          <label cwFieldLabel>Shipping address</label>
          <input cwInput type="email" value="notifications@" />
          <cw-field-error>Incomplete address: add the domain.</cw-field-error>
        </cw-field>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByLabelText(text: string): HTMLElement } = within(light(canvasElement));

    await expect(scope.getByLabelText('Shipping address')).toHaveAttribute('aria-invalid', 'true');
    await expect(scope.getByLabelText('Shipping address')).toHaveAccessibleDescription(
      'Incomplete address: add the domain.',
    );
    await expect(scope.getByLabelText("URL de l'instance")).toBeDisabled();
  },
};

/** The three sizes, each next to the button of the same height. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-end gap-8">
        <div class="flex items-center gap-2">
          <input cwInput size="sm" class="w-44" placeholder="Filter tasks…" aria-label="Filter tasks (small)" />
          <button cwButton variant="outline" size="sm">Appliquer</button>
        </div>
        <div class="flex items-center gap-2">
          <input cwInput class="w-44" placeholder="Filter tasks…" aria-label="Filter tasks" />
          <button cwButton variant="outline">Appliquer</button>
        </div>
        <div class="flex items-center gap-2">
          <input cwInput size="lg" class="w-44" placeholder="Filter tasks…" aria-label="Filter tasks (large)" />
          <button cwButton variant="outline" size="lg">Appliquer</button>
        </div>
      </div>`,
  }),
};

/** Native types: same look, the mobile keyboard and the autofill change. */
export const NativeTypes: Story = {
  render: () => ({
    template: `
      <div class="grid w-80 gap-5">
        <cw-field>
          <label cwFieldLabel>Email address</label>
          <input cwInput type="email" autocomplete="email" value="lea.martin@exemple.fr" />
        </cw-field>
        <cw-field>
          <label cwFieldLabel>Password</label>
          <input cwInput type="password" autocomplete="current-password" value="cadenway-2026" />
        </cw-field>
        <cw-field>
          <label cwFieldLabel>Sprint capacity (points)</label>
          <input cwInput type="number" min="0" value="34" />
        </cw-field>
      </div>`,
  }),
};

/** Tab enters the field and the typed text fills it; the halo follows the keyboard focus. */
export const Keyboard: Story = {
  render: () => ({
    template: `
      <cw-field class="w-80">
        <label cwFieldLabel>List name</label>
        <input cwInput placeholder="Sprint 15" />
      </cw-field>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const field: HTMLElement = within(light(canvasElement)).getByLabelText('List name');

    await userEvent.tab();
    await expect(field).toHaveFocus();
    await userEvent.keyboard('Sprint 15');
    await expect(field).toHaveValue('Sprint 15');
  },
};
