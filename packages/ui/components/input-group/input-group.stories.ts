import { CwField, CwFieldError, CwFieldLabel } from '@cadenway/ui/components/field';
import { CwSpinner } from '@cadenway/ui/components/spinner';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorArrowBendUpLeftBold,
  phosphorAtBold,
  phosphorCopyBold,
  phosphorEyeBold,
  phosphorMagnifyingGlassBold,
  phosphorPaperPlaneRightBold,
  phosphorPaperclipBold,
  phosphorXBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwInputGroupAddon } from './input-group-addon/input-group-addon.component';
import { CwInputGroupButton } from './input-group-button/input-group-button.component';
import { CwInputGroupInput } from './input-group-input/input-group-input.directive';
import { CwInputGroupText } from './input-group-text/input-group-text.component';
import { CwInputGroupTextarea } from './input-group-textarea/input-group-textarea.directive';
import { CwInputGroup } from './input-group.component';

/**
 * Constant meta
 *
 * @description
 * Input Group, every state of its sheet in the Design System artifact, in the light and the dark
 * theme. Copy from the sheet and the mockup (view search, integrations, comment composer of the
 * task panel in `App.dc.html`).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/InputGroup',
  decorators: [
    moduleMetadata({
      imports: [
        CwInputGroup,
        CwInputGroupAddon,
        CwInputGroupButton,
        CwInputGroupInput,
        CwInputGroupText,
        CwInputGroupTextarea,
        CwField,
        CwFieldError,
        CwFieldLabel,
        CwSpinner,
        NgIcon,
      ],
    }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorArrowBendUpLeftBold,
          phosphorAtBold,
          phosphorCopyBold,
          phosphorEyeBold,
          phosphorMagnifyingGlassBold,
          phosphorPaperPlaneRightBold,
          phosphorPaperclipBold,
          phosphorXBold,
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
 * Storybook story configuration for input group examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Function light
 *
 * @description
 * Selects the light theme copy for interaction checks.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing the themed examples.
 *
 * @returns {HTMLElement} Light theme section used for interaction checks.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

/* The key cap of the Kbd brick, inlined here so this story does not depend on its entry point. */
/**
 * Constant KEY
 *
 * @description
 * Key-cap classes used by the search shortcut example.
 *
 * @type {string}
 */
const KEY: string =
  'pointer-events-none inline-flex h-[18px] w-fit min-w-[18px] items-center justify-center gap-0.5 rounded-[5px] border border-line-strong border-b-2 border-b-line-control bg-background px-1 font-sans text-[10px] leading-none font-medium text-muted-foreground select-none dark:bg-surface-overlay';

/** Inline addons: icon and shortcut, URL prefix and copy, counter and clear, password, loading, unit. */
export const InlineAddons: Story = {
  render: () => ({
    template: `
      <div class="grid w-80 gap-3">
        <cw-input-group>
          <cw-input-group-addon><ng-icon name="phosphorMagnifyingGlassBold" aria-hidden="true" /></cw-input-group-addon>
          <input cwInputGroupInput placeholder="Search tasks" aria-label="Search tasks" />
          <cw-input-group-addon align="inline-end"><kbd class="${KEY}">Ctrl K</kbd></cw-input-group-addon>
        </cw-input-group>
        <cw-input-group>
          <cw-input-group-addon><cw-input-group-text>https://</cw-input-group-text></cw-input-group-addon>
          <input cwInputGroupInput value="hooks.example.com/cadenway" aria-label="Webhook URL" />
          <cw-input-group-addon align="inline-end">
            <button cwInputGroupButton size="icon-xs" aria-label="Copy the URL"><ng-icon name="phosphorCopyBold" /></button>
          </cw-input-group-addon>
        </cw-input-group>
        <cw-input-group>
          <cw-input-group-addon><ng-icon name="phosphorMagnifyingGlassBold" aria-hidden="true" /></cw-input-group-addon>
          <input cwInputGroupInput value="export" aria-label="Search tasks (results)" />
          <cw-input-group-addon align="inline-end">
            <span class="text-xs" aria-live="polite">12 results</span>
            <button cwInputGroupButton size="icon-xs" aria-label="Clear the search"><ng-icon name="phosphorXBold" /></button>
          </cw-input-group-addon>
        </cw-input-group>
        <cw-input-group>
          <input cwInputGroupInput type="password" value="cn_test_8f2k1q" aria-label='API key' />
          <cw-input-group-addon align="inline-end">
            <button cwInputGroupButton size="icon-xs" aria-label="Show the key" aria-pressed="false"><ng-icon name="phosphorEyeBold" /></button>
          </cw-input-group-addon>
        </cw-input-group>
        <cw-input-group>
          <cw-input-group-addon><ng-icon name="phosphorMagnifyingGlassBold" aria-hidden="true" /></cw-input-group-addon>
          <input cwInputGroupInput value="sprint" aria-label="Search tasks (loading)" />
          <cw-input-group-addon align="inline-end">
            <svg cwSpinner size="sm"></svg><span class="text-xs" aria-live="polite">Searching…</span>
          </cw-input-group-addon>
        </cw-input-group>
        <cw-input-group>
          <input cwInputGroupInput type="number" value="4" aria-label="Estimated duration" />
          <cw-input-group-addon align="inline-end"><cw-input-group-text>hours</cw-input-group-text></cw-input-group-addon>
        </cw-input-group>
      </div>`,
  }),
};

/** Block addons around a text area: the comment composer of the task panel. */
export const BlockAddons: Story = {
  render: () => ({
    template: `
      <cw-input-group class="w-[28rem]">
        <cw-input-group-addon align="block-start">
          <span class="flex items-center gap-1.5"><ng-icon name="phosphorArrowBendUpLeftBold" size="0.875rem" aria-hidden="true" />Replying to Karim Benali</span>
          <button cwInputGroupButton size="icon-xs" aria-label="Cancel the reply"><ng-icon name="phosphorXBold" /></button>
        </cw-input-group-addon>
        <textarea cwInputGroupTextarea aria-label="Comment">I will pick up the export after the review. Karim, can you review the fix?</textarea>
        <cw-input-group-addon align="block-end">
          <button cwInputGroupButton size="icon-xs" aria-label="Attach a file"><ng-icon name="phosphorPaperclipBold" /></button>
          <button cwInputGroupButton size="icon-xs" aria-label="Mentionner"><ng-icon name="phosphorAtBold" /></button>
          <span class="ml-auto pr-1.5 text-xs tabular-nums">72 / 2 000</span>
          <button cwInputGroupButton variant="default"><ng-icon name="phosphorPaperPlaneRightBold" />Send</button>
        </cw-input-group-addon>
      </cw-input-group>`,
  }),
};

/** Disabled field: the group at 50 %; invalid field: the destructive border and the message. */
export const States: Story = {
  render: () => ({
    template: `
      <div class="grid w-80 gap-5">
        <cw-input-group>
          <cw-input-group-addon><cw-input-group-text>https://</cw-input-group-text></cw-input-group-addon>
          <input cwInputGroupInput value="hooks.example.com/cadenway" aria-label="Webhook URL (disabled)" disabled />
          <cw-input-group-addon align="inline-end">
            <button cwInputGroupButton size="icon-xs" aria-label="Copy the URL" disabled><ng-icon name="phosphorCopyBold" /></button>
          </cw-input-group-addon>
        </cw-input-group>
        <cw-field invalid>
          <label cwFieldLabel>Webhook URL</label>
          <cw-input-group>
            <cw-input-group-addon><cw-input-group-text>https://</cw-input-group-text></cw-input-group-addon>
            <input cwInputGroupInput value="hooks exemple" />
          </cw-input-group>
          <cw-field-error>The URL must not contain spaces.</cw-field-error>
        </cw-field>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const url: HTMLElement = within(light(canvasElement)).getByLabelText('Webhook URL');

    await expect(url).toHaveAttribute('aria-invalid', 'true');
    await expect(url).toHaveAccessibleDescription('The URL must not contain spaces.');
  },
};

/** `sm` 28 px, `default` 32 px and `lg` 36 px. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="grid w-80 gap-3">
        <cw-input-group size="sm">
          <cw-input-group-addon><ng-icon name="phosphorMagnifyingGlassBold" aria-hidden="true" /></cw-input-group-addon>
          <input cwInputGroupInput placeholder="Search" aria-label="Search (small)" />
          <cw-input-group-addon align="inline-end"><kbd class="${KEY}">/</kbd></cw-input-group-addon>
        </cw-input-group>
        <cw-input-group>
          <cw-input-group-addon><ng-icon name="phosphorMagnifyingGlassBold" aria-hidden="true" /></cw-input-group-addon>
          <input cwInputGroupInput placeholder="Search" aria-label="Search" />
          <cw-input-group-addon align="inline-end"><kbd class="${KEY}">/</kbd></cw-input-group-addon>
        </cw-input-group>
        <cw-input-group size="lg">
          <cw-input-group-addon><ng-icon name="phosphorMagnifyingGlassBold" aria-hidden="true" /></cw-input-group-addon>
          <input cwInputGroupInput placeholder="Search" aria-label="Search (large)" />
          <cw-input-group-addon align="inline-end"><kbd class="${KEY}">/</kbd></cw-input-group-addon>
        </cw-input-group>
      </div>`,
  }),
};

/** A click on an addon focuses the field; Tab goes from the field to the buttons, in visual order. */
export const Keyboard: Story = {
  render: () => ({
    template: `
      <cw-input-group class="w-80">
        <cw-input-group-addon><ng-icon name="phosphorMagnifyingGlassBold" aria-hidden="true" /></cw-input-group-addon>
        <input cwInputGroupInput value="export" aria-label="Search tasks" />
        <cw-input-group-addon align="inline-end">
          <button cwInputGroupButton size="icon-xs" aria-label="Clear the search"><ng-icon name="phosphorXBold" /></button>
        </cw-input-group-addon>
      </cw-input-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const search: HTMLElement = scope.getByRole('textbox', { name: 'Search tasks' });
    const addon: Element | null = search.previousElementSibling;
    if (!(addon instanceof HTMLElement)) throw new Error('Start addon missing');

    await userEvent.click(addon);
    await expect(search).toHaveFocus();
    await userEvent.tab();
    await expect(scope.getByRole('button', { name: 'Clear the search' })).toHaveFocus();
  },
};
