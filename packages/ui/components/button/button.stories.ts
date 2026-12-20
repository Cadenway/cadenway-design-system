import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorDotsThreeBold,
  phosphorFunnelSimpleBold,
  phosphorPlusBold,
  phosphorTrashBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwButton } from './button.component';

/**
 * Constant meta
 *
 * @description
 * Button, every state of its sheet in the Design System artifact; each story renders in the light
 * and the dark theme (`.storybook/preview.ts`). Copy from the mockup (`App.dc.html`).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Button',
  decorators: [
    moduleMetadata({ imports: [CwButton, NgIcon] }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorDotsThreeBold,
          phosphorFunnelSimpleBold,
          phosphorPlusBold,
          phosphorTrashBold,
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
 * Storybook story configuration used for the button examples and interactions.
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
 * @param {HTMLElement} canvasElement - Story canvas containing both theme examples.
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

/** The six variants at the default size; one `default` action per view. */
export const Variants: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <button cwButton><ng-icon name="phosphorPlusBold" /> Create task</button>
        <button cwButton variant="outline"><ng-icon name="phosphorFunnelSimpleBold" /> Filter</button>
        <button cwButton variant="secondary">Duplicate</button>
        <button cwButton variant="ghost">Cancel</button>
        <button cwButton variant="destructive"><ng-icon name="phosphorTrashBold" /> Delete list</button>
        <a cwButton variant="link" href="#help">View help</a>
      </div>`,
  }),
};

/** An outline toggle: pressed (`aria-pressed="true"`), it takes the `selected` veil (mockup `App.dc.html`, the
 *  “Milestones” filter of a list); a click flips it. */
export const PressedOutline: Story = {
  render: () => ({
    props: { pressed: true },
    template: `
      <button cwButton variant="outline" [attr.aria-pressed]="pressed" (click)="pressed = !pressed">
        <ng-icon name="phosphorFunnelSimpleBold" /> Milestones
      </button>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const toggle: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Milestones',
    });
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(getComputedStyle(toggle).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  },
};

/** Text sizes `xs` to `lg`, and the four icon sizes, each icon button named by `aria-label`. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <button cwButton variant="outline" size="xs">Extra small</button>
        <button cwButton variant="outline" size="sm">Small</button>
        <button cwButton variant="outline">Default</button>
        <button cwButton variant="outline" size="lg">Large</button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button cwButton variant="ghost" size="icon-xs" aria-label="More actions (extra small)"><ng-icon name="phosphorDotsThreeBold" /></button>
        <button cwButton variant="ghost" size="icon-sm" aria-label="More actions (small)"><ng-icon name="phosphorDotsThreeBold" /></button>
        <button cwButton variant="ghost" size="icon" aria-label="More actions"><ng-icon name="phosphorDotsThreeBold" /></button>
        <button cwButton variant="ghost" size="icon-lg" aria-label="More actions (large)"><ng-icon name="phosphorDotsThreeBold" /></button>
      </div>`,
  }),
};

/** Loading: the spinner replaces the leading icon, `aria-busy`, clicks ignored, focus kept. */
export const Loading: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <button cwButton loading><ng-icon name="phosphorPlusBold" /> Create task</button>
        <button cwButton variant="outline" loading>Save</button>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const button: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: /Save/,
    });

    await expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.tab();
    await expect(within(light(canvasElement)).getAllByRole('button')[0]).toHaveFocus();
  },
};

/** Disabled: native on `button`, `aria-disabled` and out of the tab order on `a`. */
export const Disabled: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <button cwButton disabled>Create task</button>
        <button cwButton variant="outline" disabled>Filter</button>
        <a cwButton variant="link" href="#help" disabled>View help</a>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement } =
      within(light(canvasElement));

    await expect(scope.getByRole('button', { name: 'Create task' })).toBeDisabled();
    await expect(scope.getByRole('link', { name: 'View help' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  },
};

/** Keyboard: Tab reaches each button, Enter activates it. */
export const Keyboard: Story = {
  render: () => ({
    props: { count: 0 },
    template: `
      <div class="flex items-center gap-3">
        <button cwButton (click)="count = count + 1">Create task</button>
        <span class="text-sm text-muted-foreground" role="status">{{ count }} created</span>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement } =
      within(light(canvasElement));
    await userEvent.tab();
    await expect(scope.getByRole('button', { name: 'Create task' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(scope.getByRole('status')).toHaveTextContent('1 created');
  },
};
