import { CwField, CwFieldError, CwFieldLabel } from '@cadenway/ui/components/field';
import { CwPriorityIcon } from '@cadenway/ui/components/priority-icon';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwSelectEmpty } from './select-empty/select-empty.component';
import { CwSelectGroup } from './select-group/select-group.component';
import { CwSelectOption } from './select-option/select-option.component';
import { CwSelectSeparator } from './select-separator/select-separator.component';
import { CwSelect } from './select.component';

/**
 * Constant meta
 *
 * @description
 * Select, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * The panel is a native popover inserted next to its trigger, so it takes the theme of its scope.
 * Copy from the sheet's preview (task panel: status, priority, sprint, destination list).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Select',
  decorators: [
    moduleMetadata({
      imports: [
        CwSelect,
        CwSelectGroup,
        CwSelectOption,
        CwSelectSeparator,
        CwSelectEmpty,
        CwStatusIcon,
        CwPriorityIcon,
        CwField,
        CwFieldLabel,
        CwFieldError,
      ],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook story for select examples.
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

/**
 * Constant STATUS_OPTIONS
 *
 * @description
 * Status options used in the examples.
 *
 * @type {string}
 */
const STATUS_OPTIONS: string = `
  <cw-select-group label="Pas commencé">
    <cw-select-option value="todo"><cw-status-icon status="todo" /> À faire</cw-select-option>
    <cw-select-option value="waiting" disabled><cw-status-icon status="waiting" /> En attente</cw-select-option>
  </cw-select-group>
  <cw-select-separator />
  <cw-select-group label="Actif">
    <cw-select-option value="progress"><cw-status-icon status="progress" /> En cours</cw-select-option>
    <cw-select-option value="blocked"><cw-status-icon status="blocked" /> Bloqué</cw-select-option>
  </cw-select-group>
  <cw-select-separator />
  <cw-select-group label="Fermé">
    <cw-select-option value="done"><cw-status-icon status="done" /> Terminé</cw-select-option>
  </cw-select-group>`;

/**
 * Constant PRIORITY_OPTIONS
 *
 * @description
 * Priority options used in the examples.
 *
 * @type {string}
 */
const PRIORITY_OPTIONS: string = `
  <cw-select-option value="urgente"><cw-priority-icon priority="urgente" /> Urgente</cw-select-option>
  <cw-select-option value="haute"><cw-priority-icon priority="haute" /> Haute</cw-select-option>
  <cw-select-option value="moyenne"><cw-priority-icon priority="moyenne" /> Moyenne</cw-select-option>
  <cw-select-option value="basse"><cw-priority-icon priority="basse" /> Basse</cw-select-option>`;

/** Closed: empty (placeholder), filled (glyph and word), disabled, and in error inside a field. */
export const States: Story = {
  render: () => ({
    template: `
      <div class="grid w-full max-w-md grid-cols-2 gap-x-4 gap-y-3">
        <cw-select placeholder="Choisir un statut" ariaLabel="Statut vide">${STATUS_OPTIONS}</cw-select>
        <cw-select value="progress" ariaLabel="Statut rempli">${STATUS_OPTIONS}</cw-select>
        <cw-select value="done" disabled ariaLabel="Statut indisponible">${STATUS_OPTIONS}</cw-select>
        <cw-field invalid>
          <label cwFieldLabel>Liste</label>
          <cw-select placeholder="Choisir une liste">
            <cw-select-option value="backlog">Backlog</cw-select-option>
          </cw-select>
          <cw-field-error>Choisissez une liste.</cw-field-error>
        </cw-field>
      </div>`,
  }),
};

/** `sm` (28 px, list view cell), `default` (32 px) and `lg` (36 px); the panel keeps one size. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex items-end gap-3">
        <cw-select class="w-32" size="sm" value="haute" ariaLabel="Priorité (sm)">${PRIORITY_OPTIONS}</cw-select>
        <cw-select class="w-32" value="haute" ariaLabel="Priorité (default)">${PRIORITY_OPTIONS}</cw-select>
        <cw-select class="w-32" size="lg" value="haute" ariaLabel="Priorité (lg)">${PRIORITY_OPTIONS}</cw-select>
      </div>`,
  }),
};

/** Open: statuses by category, the chosen one checked on the right, a disabled one dimmed. */
export const Grouped: Story = {
  render: () => ({
    template: `
      <div class="h-80 w-52">
        <cw-select value="progress" [open]="true" ariaLabel="Statut">${STATUS_OPTIONS}</cw-select>
      </div>`,
  }),
};

/** Open: the four priorities with the Cadenway bars. */
export const Priority: Story = {
  render: () => ({
    template: `
      <div class="h-56 w-44">
        <cw-select value="haute" [open]="true" ariaLabel="Priorité">${PRIORITY_OPTIONS}</cw-select>
      </div>`,
  }),
};

/** An option can explain its role in the listbox while keeping the trigger short. */
export const Descriptions: Story = {
  render: () => ({
    template: `
      <div class="h-72 w-52">
        <cw-select value="member" ariaLabel="Rôle">
          <cw-select-option value="member" description="Accès aux espaces partagés">Membre</cw-select-option>
          <cw-select-option value="admin" description="Gère membres et réglages">Administrateur</cw-select-option>
          <cw-select-option value="guest" description="Accès à des listes précises, gratuit">Invité</cw-select-option>
        </cw-select>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('combobox', {
      name: 'Rôle',
    });
    await expect(trigger).toHaveTextContent(/^Membre$/);
    await userEvent.click(trigger);
    const listbox: HTMLElement = within(document.body).getByRole('listbox', { name: 'Rôle' });
    const guest: HTMLElement = within(listbox).getByRole('option', { name: 'Invité' });
    await expect(guest).toHaveAccessibleDescription('Accès à des listes précises, gratuit');
    await expect(guest).toHaveTextContent('Accès à des listes précises, gratuit');
    await userEvent.keyboard('{End}{Enter}');
    await waitFor(() => expect(trigger).toHaveTextContent(/^Invité$/));
    await userEvent.keyboard('{ArrowDown}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await Promise.allSettled(document.getAnimations().map((animation) => animation.finished));
  },
};

/** Open without options: the projected message (« Aucun sprint planifié. »). */
export const EmptyList: Story = {
  render: () => ({
    template: `
      <div class="h-32 w-52">
        <cw-select placeholder="Choisir un sprint" [open]="true" ariaLabel="Sprint">
          <cw-select-empty>Aucun sprint planifié.</cw-select-empty>
        </cw-select>
      </div>`,
  }),
};

/** ↓ opens on the chosen option, ↓ skips the disabled one, Enter chooses, Escape closes. */
export const Keyboard: Story = {
  render: () => ({
    template: `
      <div class="h-80 w-52">
        <cw-select value="todo" ariaLabel="Statut">${STATUS_OPTIONS}</cw-select>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('combobox', {
      name: 'Statut',
    });
    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.keyboard('{ArrowDown}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const listbox: HTMLElement = within(document.body).getByRole('listbox', { name: 'Statut' });
    const todo: HTMLElement = within(listbox).getByRole('option', { name: 'À faire' });
    await expect(trigger).toHaveAttribute('aria-activedescendant', todo.id);

    await userEvent.keyboard('{ArrowDown}');
    const progress: HTMLElement = within(listbox).getByRole('option', { name: 'En cours' });
    await expect(trigger).toHaveAttribute('aria-activedescendant', progress.id);

    await userEvent.keyboard('{Enter}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(trigger).toHaveTextContent('En cours'));
    await expect(trigger).toHaveFocus();
    // The accessibility check runs after the play function: let the label swap (CwSwap, 280 ms
    // fade) and the panel exit finish, or axe measures the label's contrast mid-fade.
    // A cancelled animation (its element removed) rejects `finished`: settle, do not fail.
    await Promise.allSettled(document.getAnimations().map((animation) => animation.finished));
  },
};
