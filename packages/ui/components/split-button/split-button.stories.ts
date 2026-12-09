import {
  CwMenu,
  CwMenuItem,
  CwMenuLabel,
  CwMenuItemRadio,
  CwMenuRadioGroup,
} from '@cadenway/ui/components/menu';
import { CwStatusIcon, type CwStatusKey } from '@cadenway/ui/components/status-icon';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwSplitButton } from './split-button.component';

/**
 * Constant meta
 *
 * @description
 * Split button, as the task status button of the mockup (`App.dc.html`, task sheet and fields
 * panel), in the light and the dark theme.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/SplitButton',
  decorators: [
    moduleMetadata({
      imports: [
        CwSplitButton,
        CwMenu,
        CwMenuItem,
        CwMenuLabel,
        CwMenuItemRadio,
        CwMenuRadioGroup,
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
 * Storybook configuration used for split button examples and interactions.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Interface StatusOption
 *
 * @description
 * A status of the mockup's status menu.
 */
interface StatusOption {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Status key drawn by `cw-status-icon`.
   *
   * @type {CwStatusKey}
   * @readonly
   */
  readonly key: CwStatusKey;

  /**
   * Property label
   *
   * @description
   * Status name, the English equivalent of the mockup's.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;
  // #endregion
}

/**
 * Constant STATUS_GROUPS
 *
 * @description
 * The mockup's statuses by category (`App.dc.html`, `STATUSES`), as the status menu lists them.
 *
 * @type {readonly { label: string; options: readonly StatusOption[] }[]}
 */
const STATUS_GROUPS: readonly { label: string; options: readonly StatusOption[] }[] = [
  {
    label: 'Not started',
    options: [
      { key: 'triage', label: 'Triage' },
      { key: 'backlog', label: 'Backlog' },
      { key: 'todo', label: 'To do' },
    ],
  },
  {
    label: 'Active',
    options: [
      { key: 'progress', label: 'In progress' },
      { key: 'review', label: 'In review' },
      { key: 'testing', label: 'In testing' },
      { key: 'waiting', label: 'Waiting' },
      { key: 'blocked', label: 'Blocked' },
    ],
  },
  {
    label: 'Closed',
    options: [
      { key: 'done', label: 'Done' },
      { key: 'cancelled', label: 'Canceled' },
    ],
  },
];

/**
 * Constant NEXT_STATUS
 *
 * @description
 * The next logical status of the mockup (`App.dc.html`, `NEXT_STATUS`): “Backlog”, “Waiting”,
 * “Blocked” and “Canceled” are only chosen by hand.
 *
 * @type {Readonly<Partial<Record<CwStatusKey, CwStatusKey>>>}
 */
const NEXT_STATUS: Readonly<Partial<Record<CwStatusKey, CwStatusKey>>> = {
  triage: 'todo',
  backlog: 'todo',
  todo: 'progress',
  progress: 'review',
  review: 'testing',
  testing: 'done',
  waiting: 'progress',
  blocked: 'progress',
};

/**
 * Function labelOf
 *
 * @description
 * Name of a status.
 *
 * @param {CwStatusKey} key - Status key.
 *
 * @returns {string} Its name, or the key when unknown.
 */
function labelOf(key: CwStatusKey): string {
  return (
    STATUS_GROUPS.flatMap((group) => group.options).find((option) => option.key === key)?.label ??
    key
  );
}

/**
 * Function statusLabel
 *
 * @description
 * Accessible name of the main half, as the mockup writes it (`App.dc.html`, `stAdvanceAria`).
 *
 * @param {CwStatusKey} key - Current status.
 *
 * @returns {string} “Status: In progress. Move to “In review””, or “… Choose a status” without a
 * next status.
 */
function statusLabel(key: CwStatusKey): string {
  const next: CwStatusKey | undefined = NEXT_STATUS[key];
  return `Status: ${labelOf(key)}. ${next ? `Move to “${labelOf(next)}”` : 'Choose a status'}`;
}

/**
 * Function statusTooltip
 *
 * @description
 * Tooltip of the main half, as the mockup writes it (`App.dc.html`, `stAdvanceTitle`).
 *
 * @param {CwStatusKey} key - Current status.
 *
 * @returns {string} “Move to “In review””, or “Choose a status” without a next status.
 */
function statusTooltip(key: CwStatusKey): string {
  const next: CwStatusKey | undefined = NEXT_STATUS[key];
  return next ? `Move to “${labelOf(next)}”` : 'Choose a status';
}

/**
 * Function statusProps
 *
 * @description
 * Story props of the task status button.
 *
 * @param {CwStatusKey} status - Initial status.
 * @param {boolean} disabled - Whether the button is disabled.
 *
 * @returns {Record<string, unknown>} The props of `STATUS_TEMPLATE`.
 */
function statusProps(status: CwStatusKey, disabled: boolean): Record<string, unknown> {
  return {
    status,
    disabled,
    groups: STATUS_GROUPS,
    next: NEXT_STATUS,
    labelOf,
    statusLabel,
    statusTooltip,
  };
}

/**
 * Constant STATUS_TEMPLATE
 *
 * @description
 * The task status button: the main half moves to the next status, or opens the menu when there is
 * none; the caret lists them all.
 *
 * @type {string}
 */
const STATUS_TEMPLATE: string = `
  <cw-split-button
    menuLabel="Choose a status"
    [label]="statusLabel(status)"
    [tooltip]="statusTooltip(status)"
    [arrow]="!!next[status]"
    [opensMenu]="!next[status]"
    [disabled]="disabled"
    (triggered)="status = next[status] ?? status"
  >
    <cw-status-icon [status]="status" size="3.5" />
    <span class="truncate">{{ labelOf(status) }}</span>
    <cw-menu align="end">
      <cw-menu-radio-group [(value)]="status">
        @for (group of groups; track group.label) {
          <cw-menu-label>{{ group.label }}</cw-menu-label>
          @for (option of group.options; track option.key) {
            <button cwMenuItemRadio [value]="option.key">
              <cw-status-icon [status]="option.key" size="4" />{{ option.label }}
            </button>
          }
        }
      </cw-menu-radio-group>
    </cw-menu>
  </cw-split-button>`;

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

/** The task status: a click moves “In progress” to “In review”; the caret lists every status. */
export const TaskStatus: Story = {
  render: () => ({ props: statusProps('progress', false), template: STATUS_TEMPLATE }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const main: HTMLElement = scope.getByRole('button', {
      name: 'Status: In progress. Move to “In review”',
    });

    await expect(main).toHaveAttribute('title', 'Move to “In review”');
    await userEvent.click(main);
    await expect(
      scope.getByRole('button', { name: 'Status: In review. Move to “In testing”' }),
    ).toBeInTheDocument();
  },
};

/**
 * Keyboard: Enter on the main half moves the status, Tab reaches the caret, ↓ opens the menu on
 * its first status, Escape closes it and gives the focus back.
 */
export const Keyboard: Story = {
  render: () => ({ props: statusProps('progress', false), template: STATUS_TEMPLATE }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const main: HTMLElement = scope.getByRole('button', {
      name: 'Status: In progress. Move to “In review”',
    });

    main.focus();
    await userEvent.keyboard('{Enter}');
    await expect(
      scope.getByRole('button', { name: 'Status: In review. Move to “In testing”' }),
    ).toHaveFocus();
    await userEvent.tab();
    const caret: HTMLElement = scope.getByRole('button', { name: 'Choose a status' });
    await expect(caret).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    const menu: HTMLElement = await within(document.body).findByRole('menu');
    await expect(caret).toHaveAttribute('aria-expanded', 'true');
    await expect(within(menu).getByRole('menuitemradio', { name: 'In review' })).toBeChecked();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(caret).toHaveFocus());
    await expect(caret).toHaveAttribute('aria-expanded', 'false');
  },
};

/** A closed status has no next one: no → hint, and the main half opens the menu. */
export const WithoutNext: Story = {
  render: () => ({ props: statusProps('done', false), template: STATUS_TEMPLATE }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const main: HTMLElement = scope.getByRole('button', {
      name: 'Status: Done. Choose a status',
    });

    await userEvent.click(main);
    await within(document.body).findByRole('menu');
    await expect(main).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(main).toHaveFocus());
  },
};

/** Disabled: both halves, for a reader without edit rights. */
export const Disabled: Story = {
  render: () => ({ props: statusProps('review', true), template: STATUS_TEMPLATE }),
};

/** Stretched, as in the fields panel of the task creation (`App.dc.html`): the main half grows. */
export const Stretched: Story = {
  render: () => ({
    props: statusProps('todo', false),
    template: `<div class="flex w-72 flex-col [&>cw-split-button]:w-full">${STATUS_TEMPLATE.replace('align="end"', 'align="start"')}</div>`,
  }),
};
