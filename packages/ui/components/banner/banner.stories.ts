import { CwButton } from '@cadenway/ui/components/button';
import { provideIcons } from '@ng-icons/core';
import { phosphorArchiveBold, phosphorWrenchBold } from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwBannerActions } from './banner-actions/banner-actions.component';
import { CwBanner } from './banner.component';

/**
 * Constant meta
 *
 * @description
 * Banner, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * Copy from the sheet's "In Cadenway" section (instance messages, archived copy, import).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Banner',
  decorators: [
    moduleMetadata({ imports: [CwBanner, CwBannerActions, CwButton] }),
    applicationConfig({ providers: [provideIcons({ phosphorArchiveBold, phosphorWrenchBold })] }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for banner examples and interactions.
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

/** The five tones, inline, with their actions and the close button. */
export const Tones: Story = {
  render: () => ({
    template: `
      <div class="grid w-full max-w-3xl gap-2">
        <cw-banner title="Cadenway 1.5.0 is available." description="Gantt view and scheduled automations.">
          <cw-banner-actions>
            <button cwButton variant="ghost" size="sm">What’s new</button>
            <button cwButton variant="outline" size="sm">Update</button>
          </cw-banner-actions>
        </cw-banner>
        <cw-banner tone="success" title="Import complete." description="248 tasks added to the Product space.">
          <cw-banner-actions>
            <button cwButton variant="outline" size="sm">View space</button>
          </cw-banner-actions>
        </cw-banner>
        <cw-banner tone="warning" title="Storage almost full." description="46 GB of 50 GB used.">
          <cw-banner-actions>
            <button cwButton variant="outline" size="sm">Manage storage</button>
          </cw-banner-actions>
        </cw-banner>
        <cw-banner tone="error" title="Last night’s backup failed." description="Not enough disk space on the server." [dismissible]="false">
          <cw-banner-actions>
            <button cwButton variant="outline" size="sm">View log</button>
          </cw-banner-actions>
        </cw-banner>
        <cw-banner tone="neutral" icon="phosphorWrenchBold" title="Maintenance on Sunday, Nov 15, 2:00 – 3:00 AM." description="The instance will be read-only." />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getAllByRole(role: string): HTMLElement[];
      getByRole(role: string): HTMLElement;
    } = within(light(canvasElement));
    await expect(scope.getAllByRole('status')).toHaveLength(4);
    await expect(scope.getByRole('alert')).toHaveTextContent('Last night’s backup failed.');
  },
};

/** A title alone, without action or close button (archived copy). */
export const TitleOnly: Story = {
  render: () => ({
    template: `
      <div class="w-full max-w-xl">
        <cw-banner tone="neutral" icon="phosphorArchiveBold" title="Archived copy of “Sprint 12”: editing disabled." [dismissible]="false" />
      </div>`,
  }),
};

/** A long message on several lines: the title on its own line, the actions at the top. */
export const Multiline: Story = {
  render: () => ({
    template: `
      <div class="w-full max-w-md">
        <cw-banner multiline title="New password policy." description="From December 1: at least 12 characters, to change at the next sign-in.">
          <cw-banner-actions>
            <button cwButton variant="ghost" size="sm">Learn more</button>
          </cw-banner-actions>
        </cw-banner>
      </div>`,
  }),
};

/** `top`: flat, across the window, above the application. */
export const Top: Story = {
  render: () => ({
    template: `
      <div class="w-full max-w-3xl overflow-hidden rounded-lg border">
        <cw-banner placement="top" tone="warning" title="Storage almost full." description="46 GB of 50 GB used.">
          <cw-banner-actions>
            <button cwButton variant="outline" size="sm">Manage storage</button>
          </cw-banner-actions>
        </cw-banner>
        <div class="grid h-24 content-start gap-1 p-4">
          <p class="text-base font-semibold">Sprint 14</p>
          <p class="text-sm text-muted-foreground">Nov 12 – 26 · 18 open tasks · 68% done</p>
        </div>
      </div>`,
  }),
};

/** Keyboard: Tab reaches the action then “Dismiss banner”; Enter hides the banner. */
export const Dismiss: Story = {
  render: () => ({
    props: { hidden: 0 },
    template: `
      <div class="grid w-full max-w-3xl gap-3">
        <cw-banner tone="success" title="Import complete." description="248 tasks added to the Product space." (dismissed)="hidden = hidden + 1">
          <cw-banner-actions>
            <button cwButton variant="outline" size="sm">View space</button>
          </cw-banner-actions>
        </cw-banner>
        <p class="text-sm text-muted-foreground">{{ hidden }} banner(s) hidden</p>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole(role: string, options?: { name?: string }): HTMLElement;
      queryByRole(role: string): HTMLElement | null;
      getByText(text: string): HTMLElement;
    } = within(light(canvasElement));
    await userEvent.tab();
    await expect(scope.getByRole('button', { name: 'View space' })).toHaveFocus();
    await userEvent.tab();
    await expect(scope.getByRole('button', { name: 'Dismiss banner' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(scope.queryByRole('status')).toBeNull();
    await expect(scope.getByText('1 banner(s) hidden')).toBeVisible();
  },
};
