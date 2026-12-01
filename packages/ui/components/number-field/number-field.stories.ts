import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwNumberField } from './number-field.component';

/**
 * Constant meta
 *
 * @description
 * Number Field in the light and the dark theme. The brick has no sheet in the Design System
 * artifact; copy and behavior from the « Gérer les sièges » dialog of `Organisation.dc.html`
 * (« Sièges », « Retirer un siège », « Ajouter un siège »).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/NumberField',
  decorators: [moduleMetadata({ imports: [CwNumberField] })],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for number-field examples and interactions.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Interface Scope
 *
 * @description
 * Queries of one theme copy used by the play functions.
 */
interface Scope {
  // #region Methods
  /**
   * Method getByRole
   *
   * @description
   * Returns the only element of a role and accessible name, or throws.
   *
   * @param {string} role - ARIA role to match.
   * @param {{ name?: string }} [options] - Accessible name to match.
   *
   * @returns {HTMLElement} The matching element.
   */
  getByRole(role: string, options?: { name?: string }): HTMLElement;
  // #endregion
}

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
 * Constant SEATS
 *
 * @description
 * The seat count of the mockup dialog: at least the 18 seats in use, at most 500.
 *
 * @type {string}
 */
const SEATS: string = `
  <div class="flex w-72 items-center justify-between gap-4">
    <span class="text-sm font-medium" aria-hidden="true">Sièges</span>
    <cw-number-field
      ariaLabel="Sièges"
      decrementLabel="Retirer un siège"
      incrementLabel="Ajouter un siège"
      min="18"
      max="500"
      [(value)]="seats"
    />
  </div>`;

/** The seat dialog: a count between its two step buttons. */
export const Seats: Story = {
  render: () => ({ props: { seats: 25 }, template: SEATS }),
};

/** `sm`, `default` and `lg`, the heights of a `cw-button-group` of `icon-sm`, `icon`, `icon-lg`. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-end gap-6">
        <cw-number-field ariaLabel="Quantité (petit)" size="sm" [value]="3" />
        <cw-number-field ariaLabel="Quantité" [value]="3" />
        <cw-number-field ariaLabel="Quantité (grand)" size="lg" [value]="3" />
      </div>`,
  }),
};

/** At a bound, its button is disabled; empty, the input shows nothing. */
export const Bounds: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-6">
        <cw-number-field ariaLabel="Sièges (minimum)" min="18" max="500" [value]="18" />
        <cw-number-field ariaLabel="Sièges (maximum)" min="18" max="500" [value]="500" />
        <cw-number-field ariaLabel="Sièges (vide)" min="18" max="500" />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const fields: HTMLElement[] = Array.from(
      light(canvasElement).querySelectorAll<HTMLElement>('cw-number-field'),
    );
    if (fields.length < 2) throw new Error('Bounded fields missing');
    const atMin: HTMLElement = fields[0];
    const atMax: HTMLElement = fields[1];
    await expect(within(atMin).getByRole('button', { name: 'Decrease' })).toBeDisabled();
    await expect(within(atMin).getByRole('button', { name: 'Increase' })).toBeEnabled();
    await expect(within(atMax).getByRole('button', { name: 'Increase' })).toBeDisabled();
  },
};

/** Disabled, read-only (muted background, buttons off) and invalid. */
export const States: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-6">
        <cw-number-field ariaLabel="Sièges (désactivé)" [value]="25" disabled />
        <cw-number-field ariaLabel="Sièges (lecture seule)" [value]="25" readonly />
        <cw-number-field ariaLabel="Sièges (invalide)" [value]="12" invalid touched />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: Scope = within(light(canvasElement));
    await expect(scope.getByRole('spinbutton', { name: 'Sièges (invalide)' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    await expect(scope.getByRole('spinbutton', { name: 'Sièges (lecture seule)' })).toHaveAttribute(
      'readonly',
    );
  },
};

/** Fractional step: 0,5 h increments, written with the locale's decimal comma. */
export const Fractional: Story = {
  render: () => ({
    template: `<cw-number-field ariaLabel="Estimation (heures)" min="0" step="0.5" [value]="1.5" />`,
  }),
};

/**
 * Keyboard: Tab reaches the input only; ↑ ↓ step, Page Up and Page Down jump ten steps, Home and
 * End reach the bounds, a letter is refused and a typed count is clamped when focus leaves.
 */
export const Keyboard: Story = {
  render: () => ({ props: { seats: 25 }, template: SEATS }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: Scope = within(light(canvasElement));
    const seats: HTMLElement = scope.getByRole('spinbutton', { name: 'Sièges' });

    await userEvent.tab();
    await expect(seats).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(seats).toHaveAttribute('aria-valuenow', '26');
    await userEvent.keyboard('{PageDown}');
    await expect(seats).toHaveAttribute('aria-valuenow', '18');
    await expect(scope.getByRole('button', { name: 'Retirer un siège' })).toBeDisabled();
    await userEvent.keyboard('{End}');
    await expect(seats).toHaveAttribute('aria-valuenow', '500');
    await userEvent.keyboard('{Home}');
    await expect(seats).toHaveAttribute('aria-valuenow', '18');

    await userEvent.clear(seats);
    await userEvent.keyboard('9x99');
    await expect(seats).toHaveValue('999');
    await userEvent.tab();
    await expect(seats).toHaveAttribute('aria-valuenow', '500');
    await expect(seats).toHaveValue('500');
  },
};

/** Buttons: a click steps the count and leaves the focus in the input. */
export const Buttons: Story = {
  render: () => ({ props: { seats: 499 }, template: SEATS }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: Scope = within(light(canvasElement));
    const seats: HTMLElement = scope.getByRole('spinbutton', { name: 'Sièges' });
    const add: HTMLElement = scope.getByRole('button', { name: 'Ajouter un siège' });

    await userEvent.click(seats);
    await userEvent.click(add);
    await expect(seats).toHaveAttribute('aria-valuenow', '500');
    await expect(seats).toHaveFocus();
    await expect(add).toBeDisabled();
    await userEvent.click(scope.getByRole('button', { name: 'Retirer un siège' }));
    await expect(seats).toHaveValue('499');
  },
};
