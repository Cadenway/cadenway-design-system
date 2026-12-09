import { CwButton } from '@cadenway/ui/components/button';
import { CwCheckbox } from '@cadenway/ui/components/checkbox';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwCardAction } from './card-action/card-action.component';
import { CwCardContent } from './card-content/card-content.component';
import { CwCardDescription } from './card-description/card-description.component';
import { CwCardFooter } from './card-footer/card-footer.component';
import { CwCardHeader } from './card-header/card-header.component';
import { CwCardTitle } from './card-title/card-title.component';
import { CwCard } from './card.component';

/**
 * Constant meta
 *
 * @description
 * Card, every composition and state of its sheet in the Design System artifact, in the light and
 * the dark theme. Copy from the mockup (`App.dc.html`, settings). The task card of the board is
 * built by the web application, not here.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Card',
  decorators: [
    moduleMetadata({
      imports: [
        CwCard,
        CwCardHeader,
        CwCardTitle,
        CwCardDescription,
        CwCardAction,
        CwCardContent,
        CwCardFooter,
        CwButton,
        CwCheckbox,
      ],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for card examples and interactions.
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

/** Simple: content only, a block of information. */
export const Simple: Story = {
  render: () => ({
    template: `
      <cw-card class="w-80">
        <cw-card-content class="grid gap-1">
          <div class="text-sm font-medium">Product space</div>
          <p class="text-sm text-muted-foreground">23 open tasks · 4 members · sprint 14 running until Nov 20.</p>
        </cw-card-content>
      </cw-card>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const card: HTMLElement | null = light(canvasElement).querySelector('cw-card');
    if (!card) throw new Error('Card missing');
    // Without a footer, the card keeps its 16 px above and below.
    await expect(getComputedStyle(card).paddingTop).toBe('16px');
    await expect(getComputedStyle(card).paddingBottom).toBe('16px');
  },
};

/** Consumer spacing: `class="gap-2"` wins over the card's 16 px gap, its layout defaults sitting
 *  behind `:where()` (mockup `Compte.dc.html`, the notification matrix under its title). */
export const ConsumerSpacing: Story = {
  render: () => ({
    template: `
      <cw-card class="w-80 gap-2" aria-label="Notifications">
        <cw-card-content><div class="text-sm font-medium">Notifications</div></cw-card-content>
        <cw-card-content><p class="text-sm text-muted-foreground">Choose where you are notified.</p></cw-card-content>
      </cw-card>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const card: HTMLElement | null = light(canvasElement).querySelector('cw-card');
    if (!card) throw new Error('Card missing');
    await expect(getComputedStyle(card).rowGap).toBe('8px');
    // The default vertical padding stays.
    await expect(getComputedStyle(card).paddingTop).toBe('16px');
  },
};

/** Header with an action, content and a footer link: Settings › Space members. */
export const HeaderActionFooter: Story = {
  render: () => ({
    template: `
      <cw-card class="w-96">
        <cw-card-header>
          <cw-card-title>Space members</cw-card-title>
          <cw-card-description>4 people have access to Product.</cw-card-description>
          <cw-card-action><button cwButton variant="outline" size="sm">Invite</button></cw-card-action>
        </cw-card-header>
        <cw-card-content class="grid gap-2.5 text-sm">
          <div class="flex items-center gap-2.5"><span class="font-medium">Léa Martin</span><span class="ml-auto text-xs text-muted-foreground">Admin</span></div>
          <div class="flex items-center gap-2.5"><span class="font-medium">Karim Benali</span><span class="ml-auto text-xs text-muted-foreground">Member</span></div>
        </cw-card-content>
        <cw-card-footer><a cwButton variant="link" href="#access">Manage access</a></cw-card-footer>
      </cw-card>`,
  }),
};

/** Footer of actions: a block of settings saved as a whole, Cancel and Save on the right. */
export const ActionsFooter: Story = {
  render: () => ({
    template: `
      <cw-card class="w-96">
        <cw-card-header>
          <cw-card-title>Email notifications</cw-card-title>
          <cw-card-description>Sent to lea.martin&#64;example.com.</cw-card-description>
        </cw-card-header>
        <cw-card-content class="grid gap-2.5 text-sm">
          <label class="flex items-center gap-2.5"><cw-checkbox [checked]="true" /> A task is assigned to me</label>
          <label class="flex items-center gap-2.5"><cw-checkbox [checked]="true" /> Someone mentions me</label>
          <label class="flex items-center gap-2.5"><cw-checkbox /> A due date is near</label>
        </cw-card-content>
        <cw-card-footer class="justify-end">
          <button cwButton variant="outline" size="sm">Cancel</button>
          <button cwButton size="sm">Save</button>
        </cw-card-footer>
      </cw-card>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const card: HTMLElement | null = light(canvasElement).querySelector('cw-card');
    const footer: HTMLElement | null | undefined = card?.querySelector('cw-card-footer');
    if (!card || !footer) throw new Error('Card or footer missing');
    // Mockup Compte.dc.html: the card keeps its 16 px top, the footer frames itself 12 px above
    // and below, and the card adds nothing under it.
    await expect(getComputedStyle(card).paddingTop).toBe('16px');
    await expect(getComputedStyle(card).paddingBottom).toBe('0px');
    await expect(getComputedStyle(footer).paddingTop).toBe('12px');
    await expect(getComputedStyle(footer).paddingBottom).toBe('12px');
  },
};

/** `sm` and interactive: a tab stop with the hover veil and the focus ring. */
export const Interactive: Story = {
  render: () => ({
    props: { opened: 0 },
    template: `
      <div class="grid gap-2 rounded-xl bg-canvas p-2">
        <cw-card size="sm" interactive class="w-64" (click)="opened = opened + 1" (keydown.enter)="opened = opened + 1">
          <span class="font-mono text-xs text-muted-foreground">CAD-479</span>
          <p class="line-clamp-2 text-sm font-medium">Mock up the Calendar view</p>
        </cw-card>
        <span class="text-xs text-muted-foreground" role="status">{{ opened }} opening(s)</span>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByText(text: string): HTMLElement;
      getByRole(role: string): HTMLElement;
    } = within(light(canvasElement));
    await userEvent.tab();
    const card: Element | null = scope.getByText('Mock up the Calendar view').closest('cw-card');
    await expect(card).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(scope.getByRole('status')).toHaveTextContent('1 opening(s)');
  },
};

/** Selected: the selected veil and a `foreground/40` border; `aria-selected` on an option. */
export const Selected: Story = {
  render: () => ({
    template: `
      <div role="listbox" aria-label="Spaces" class="grid w-64 gap-2 rounded-xl bg-canvas p-2">
        <cw-card role="option" size="sm" interactive>Design space</cw-card>
        <cw-card role="option" size="sm" interactive selected>Product space</cw-card>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const option: HTMLElement = within(light(canvasElement)).getByRole('option', {
      name: 'Product space',
    });
    await expect(option).toHaveAttribute('aria-selected', 'true');
  },
};
