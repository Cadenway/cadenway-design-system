import {
  CwField,
  CwFieldContent,
  CwFieldDescription,
  CwFieldError,
  CwFieldLabel,
} from '@cadenway/ui/components/field';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwSwitch } from './switch.component';

/**
 * Constant meta
 *
 * @description
 * Switch, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * Copy from the sheet and the mockup (space notification settings in `App.dc.html`).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Switch',
  decorators: [
    moduleMetadata({
      imports: [CwSwitch, CwField, CwFieldContent, CwFieldDescription, CwFieldError, CwFieldLabel],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for switch examples and interactions.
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

/** Off, on, disabled off and on, in error. */
export const States: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-6">
        <cw-switch ariaLabel="Daily digest" />
        <cw-switch ariaLabel="Email notifications" [checked]="true" />
        <cw-switch ariaLabel="Notifications Slack" disabled />
        <cw-switch ariaLabel="Automation on" [checked]="true" disabled />
        <cw-switch ariaLabel="Sync the calendar" [checked]="true" invalid touched />
      </div>`,
  }),
};

/** `default` 36 × 20 px and `sm` 28 × 16 px, off and on. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex items-center gap-8">
        <div class="flex items-center gap-3">
          <cw-switch ariaLabel="Daily digest (default)" />
          <cw-switch ariaLabel="Email notifications (default)" [checked]="true" />
        </div>
        <div class="flex items-center gap-3">
          <cw-switch size="sm" ariaLabel="Daily digest (small)" />
          <cw-switch size="sm" ariaLabel="Email notifications (small)" [checked]="true" />
        </div>
      </div>`,
  }),
};

/** Settings of a space: label and description on the left, the switch on the right. */
export const Settings: Story = {
  render: () => ({
    template: `
      <div class="w-[28rem] divide-y rounded-lg border px-4">
        <cw-field orientation="horizontal" class="py-3">
          <cw-field-content>
            <label cwFieldLabel>Email notifications</label>
            <cw-field-description>Assignments, mentions and due dates.</cw-field-description>
          </cw-field-content>
          <cw-switch [checked]="true" />
        </cw-field>
        <cw-field orientation="horizontal" class="py-3">
          <cw-field-content>
            <label cwFieldLabel>Daily digest</label>
          </cw-field-content>
          <cw-switch />
        </cw-field>
        <cw-field orientation="horizontal" class="py-3" invalid>
          <cw-field-content>
            <label cwFieldLabel>Sync the calendar</label>
            <cw-field-error>Connection expired: reconnect your account.</cw-field-error>
          </cw-field-content>
          <cw-switch [checked]="true" />
        </cw-field>
        <cw-field orientation="horizontal" class="py-3" disabled>
          <cw-field-content>
            <label cwFieldLabel>Notifications Slack</label>
            <cw-field-description>Set up a webhook in Integrations first.</cw-field-description>
          </cw-field-content>
          <cw-switch disabled />
        </cw-field>
        <cw-field orientation="horizontal" class="py-3">
          <cw-field-content>
            <label cwFieldLabel>Pause automations</label>
            <cw-field-description>Size sm, in a dense row.</cw-field-description>
          </cw-field-content>
          <cw-switch size="sm" />
        </cw-field>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const sync: HTMLElement = within(light(canvasElement)).getByRole('switch', {
      name: 'Sync the calendar',
    });

    await expect(sync).toHaveAttribute('aria-invalid', 'true');
    await expect(sync).toHaveAccessibleDescription('Connection expired: reconnect your account.');
  },
};

/** Tab reaches the switch; Space and Enter toggle it. */
export const Keyboard: Story = {
  render: () => ({
    template: `<cw-switch ariaLabel="Email notifications" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const mail: HTMLElement = within(light(canvasElement)).getByRole('switch', {
      name: 'Email notifications',
    });

    await userEvent.tab();
    await expect(mail).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(mail).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{Enter}');
    await expect(mail).toHaveAttribute('aria-checked', 'false');
  },
};
