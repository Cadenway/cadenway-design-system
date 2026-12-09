import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, waitFor, within } from 'storybook/test';

import { CwLoadingOverlay } from './loading-overlay/loading-overlay.directive';
import { CwSpinnerIndicator } from './spinner-indicator/spinner-indicator.component';
import { CwSpinner } from './spinner.component';

/**
 * Constant meta
 *
 * @description
 * Spinner sheet examples rendered in the light and dark themes in Storybook.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Spinner',
  decorators: [moduleMetadata({ imports: [CwSpinner, CwSpinnerIndicator, CwLoadingOverlay] })],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for the spinner examples and interactions.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/** The six sizes, muted. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex items-center gap-4 text-muted-foreground">
        <svg cwSpinner size="xs" label="Loading (extra small)"></svg>
        <svg cwSpinner size="sm" label="Loading (small)"></svg>
        <svg cwSpinner label="Loading"></svg>
        <svg cwSpinner size="lg" label="Loading (large)"></svg>
        <svg cwSpinner size="xl" label="Loading (extra large)"></svg>
        <svg cwSpinner size="page" label="Loading page"></svg>
      </div>`,
  }),
};

/** With its visible label, the wait described. */
export const WithLabel: Story = {
  render: () => ({
    template: `<cw-spinner label="Analyzing 128 tasks…" showLabel [delay]="0" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await waitFor(async () => {
      await expect(within(canvasElement).queryAllByText('Analyzing 128 tasks…')).toHaveLength(2);
    });
  },
};

/** An area refreshing under a veil, its old content still visible. */
export const Overlay: Story = {
  render: () => ({
    template: `
      <div class="relative w-72 rounded-xl border border-border bg-card p-4"
           [cwLoadingOverlay]="true" loadingLabel="Refreshing tasks">
        <p class="text-sm">Fix the task CSV export</p>
        <p class="text-xs text-muted-foreground">Due Nov 14</p>
      </div>`,
  }),
};
