import { CwButton } from '@cadenway/ui/components/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorArrowClockwiseBold } from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwAlertActions } from './alert-actions/alert-actions.component';
import { CwAlertDescription } from './alert-description/alert-description.component';
import { CwAlertTitle } from './alert-title/alert-title.component';
import { CwAlert } from './alert.component';

/**
 * Constant meta
 *
 * @description
 * Alert, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * Copy from the sheet's "In Cadenway" section (settings and administration).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Alert',
  decorators: [
    moduleMetadata({
      imports: [CwAlert, CwAlertTitle, CwAlertDescription, CwAlertActions, CwButton, NgIcon],
    }),
    applicationConfig({ providers: [provideIcons({ phosphorArrowClockwiseBold })] }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for alert examples and interactions.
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

/** The four tones: information, success (dismissible), warning with an action, error. */
export const Tones: Story = {
  render: () => ({
    template: `
      <div class="grid w-full max-w-xl gap-3">
        <cw-alert>
          <cw-alert-title>Backup scheduled</cw-alert-title>
          <cw-alert-description>The next instance backup runs tonight at 02:00.</cw-alert-description>
        </cw-alert>
        <cw-alert variant="success" dismissible>
          <cw-alert-title>Backup complete</cw-alert-title>
          <cw-alert-description>2.4 GB copied to S3 storage in 3 min 12 s.</cw-alert-description>
        </cw-alert>
        <cw-alert variant="warning">
          <cw-alert-title>Storage almost full</cw-alert-title>
          <cw-alert-description>46 GB used of 50 GB. Attachment uploads will be blocked at 100%.</cw-alert-description>
          <cw-alert-actions>
            <button cwButton variant="outline" size="sm">Manage storage</button>
          </cw-alert-actions>
        </cw-alert>
        <cw-alert variant="destructive" dismissible>
          <cw-alert-title>Email delivery interrupted</cw-alert-title>
          <cw-alert-description>The SMTP server refuses the connection. Check the host and port.</cw-alert-description>
          <cw-alert-actions>
            <button cwButton variant="outline" size="sm">Open settings</button>
            <button cwButton variant="ghost" size="sm">Retry</button>
          </cw-alert-actions>
        </cw-alert>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getAllByRole(role: string): HTMLElement[] } = within(light(canvasElement));
    await expect(scope.getAllByRole('status')).toHaveLength(2);
    await expect(scope.getAllByRole('alert')).toHaveLength(2);
  },
};

/** Inset in a card: `class="mx-4 w-auto"` wins over the alert's full width, so it stays inside the
 *  card (mockup `Compte.dc.html`, two-step verification off). */
export const Inset: Story = {
  render: () => ({
    template: `
      <div class="w-96 rounded-xl border bg-card py-4">
        <cw-alert variant="warning" class="mx-4 w-auto">
          <cw-alert-title>Two-step verification is off</cw-alert-title>
        </cw-alert>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const alert: HTMLElement | null = light(canvasElement).querySelector('cw-alert');
    const frame: HTMLElement | null | undefined = alert?.parentElement;
    if (!alert || !frame) throw new Error('Alert missing');
    await expect(alert.getBoundingClientRect().right).toBeLessThanOrEqual(
      frame.getBoundingClientRect().right - 16,
    );
  },
};

/** Compact, the title alone: without action, with an action at the right, dismissible. */
export const Compact: Story = {
  render: () => ({
    template: `
      <div class="grid w-full max-w-xl gap-3">
        <cw-alert size="compact">
          <cw-alert-title>Cadenway 1.4.0 is available.</cw-alert-title>
          <cw-alert-actions>
            <button cwButton variant="ghost" size="sm">See what’s new</button>
          </cw-alert-actions>
        </cw-alert>
        <cw-alert variant="success" size="compact" dismissible>
          <cw-alert-title>46 tasks imported, 2 skipped.</cw-alert-title>
          <cw-alert-actions>
            <button cwButton variant="outline" size="sm">View details</button>
          </cw-alert-actions>
        </cw-alert>
        <cw-alert variant="warning" size="compact">
          <cw-alert-title>The TLS certificate expires in 12 days.</cw-alert-title>
        </cw-alert>
        <cw-alert variant="destructive" size="compact">
          <cw-alert-title>Sync failed.</cw-alert-title>
          <cw-alert-actions>
            <button cwButton variant="outline" size="sm"><ng-icon name="phosphorArrowClockwiseBold" /> Retry</button>
          </cw-alert-actions>
        </cw-alert>
      </div>`,
  }),
};

/** Keyboard: Tab reaches the action then “Close”; Escape closes and moves the focus on. */
export const Keyboard: Story = {
  render: () => ({
    props: { closed: 0 },
    template: `
      <div class="grid w-full max-w-xl gap-3">
        <cw-alert variant="destructive" dismissible (dismissed)="closed = closed + 1">
          <cw-alert-title>Email delivery interrupted</cw-alert-title>
          <cw-alert-description>The SMTP server refuses the connection. Check the host and port.</cw-alert-description>
          <cw-alert-actions>
            <button cwButton variant="outline" size="sm">Open settings</button>
          </cw-alert-actions>
        </cw-alert>
        <button cwButton variant="outline" class="justify-self-start">Test connection</button>
        <p class="text-sm text-muted-foreground">{{ closed }} dismissal(s)</p>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole(role: string, options?: { name?: string }): HTMLElement;
      queryByRole(role: string): HTMLElement | null;
      getByText(text: string): HTMLElement;
    } = within(light(canvasElement));
    await userEvent.tab();
    await expect(scope.getByRole('button', { name: 'Open settings' })).toHaveFocus();
    await userEvent.tab();
    await expect(scope.getByRole('button', { name: 'Close' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(scope.queryByRole('alert')).toBeNull();
    await expect(scope.getByRole('button', { name: 'Test connection' })).toHaveFocus();
    await expect(scope.getByText('1 dismissal(s)')).toBeVisible();
  },
};
