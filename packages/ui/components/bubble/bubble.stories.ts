import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwBubble } from './bubble.component';
import { CwBubbleGroup } from './bubble-group/bubble-group.component';
import { CwBubbleQuote } from './bubble-quote/bubble-quote.component';
import { CwBubbleReaction } from './bubble-reaction/bubble-reaction.component';
import { CwBubbleReactions } from './bubble-reactions/bubble-reactions.component';

/**
 * Constant meta
 *
 * @description
 * Bubble, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * Copy from the mockup (`App.dc.html`, comments tab).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Bubble',
  decorators: [
    moduleMetadata({
      imports: [CwBubble, CwBubbleGroup, CwBubbleQuote, CwBubbleReaction, CwBubbleReactions],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook story configuration for bubble examples.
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

/**
 * Function tokenColor
 *
 * @description
 * Resolves a design token to the `rgb()` color it paints inside a scope, so an icon color can be
 * compared with the token it is meant to show.
 *
 * @param {HTMLElement} scope - Themed container the token is resolved in.
 * @param {string} token - Token name without the leading dashes, such as `jade`.
 *
 * @returns {string} Computed `rgb()` value of the token.
 */
function tokenColor(scope: HTMLElement, token: string): string {
  const probe: HTMLSpanElement = document.createElement('span');
  probe.style.color = `var(--${token})`;
  scope.append(probe);
  const color: string = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

/**
 * Function colorOf
 *
 * @description
 * Reads the computed `color` of an element the story expects to exist.
 *
 * @param {Element | null} element - Element to read, typically an `ng-icon`.
 *
 * @returns {string} Computed `rgb()` color of the element.
 *
 * @throws {Error} When the element is missing.
 */
function colorOf(element: Element | null): string {
  if (!element) throw new Error('Element missing');
  return getComputedStyle(element).color;
} /** The five variants at both sizes: `muted` for the others, `secondary` for oneself. */
export const Variants: Story = {
  render: () => ({
    template: `
      <div class="grid gap-3">
        <div class="flex flex-wrap items-start gap-3">
          <cw-bubble variant="default">Create a subtask</cw-bubble>
          <cw-bubble variant="secondary">I’ll review it tonight.</cw-bubble>
          <cw-bubble variant="muted">Fix in review.</cw-bubble>
          <cw-bubble variant="outline">Forwarded message</cw-bubble>
          <cw-bubble variant="ghost">Pinned by Léa</cw-bubble>
        </div>
        <div class="flex flex-wrap items-start gap-3">
          <cw-bubble size="sm" variant="default">Create a subtask</cw-bubble>
          <cw-bubble size="sm" variant="secondary">I’ll review it tonight.</cw-bubble>
          <cw-bubble size="sm" variant="muted">Fix in review.</cw-bubble>
          <cw-bubble size="sm" variant="outline">Forwarded message</cw-bubble>
          <cw-bubble size="sm" variant="ghost">Pinned by Léa</cw-bubble>
        </div>
      </div>`,
  }),
};

/** Tones: information, success, warning, error, and warning at the `sm` size. */
export const Tones: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-start gap-3">
        <cw-bubble tone="info" title="Read-only">You are a guest in this thread.</cw-bubble>
        <cw-bubble tone="success" title="Subtask created">CAD-492 added to the sprint.</cw-bubble>
        <cw-bubble tone="warning" title="Truncated answer">Context limit reached.</cw-bubble>
        <cw-bubble tone="error" title="Action not allowed">Insufficient permissions on this list.</cw-bubble>
        <cw-bubble size="sm" tone="warning" title="Truncated answer">Context limit reached.</cw-bubble>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const tones: string[] = ['primary', 'jade', 'balise', 'destructive', 'balise'];
    const icons: (HTMLElement | null)[] = Array.from(scope.querySelectorAll('cw-bubble')).map(
      (bubble) => bubble.querySelector<HTMLElement>('ng-icon'),
    );
    await expect(icons).toHaveLength(tones.length);
    for (const [index, icon] of icons.entries()) {
      await expect(icon).not.toBeNull();
      await expect(colorOf(icon)).toBe(tokenColor(scope, tones[index]));
    }
  },
};

/** Alignment and groups: inner corners tighten, 2 px between bubbles. */
export const Groups: Story = {
  render: () => ({
    template: `
      <div class="grid max-w-md gap-4">
        <cw-bubble-group>
          <cw-bubble>The mockup is ready.</cw-bubble>
          <cw-bubble>Week view added.</cw-bubble>
          <cw-bubble>Feedback before Thursday?</cw-bubble>
        </cw-bubble-group>
        <cw-bubble-group>
          <cw-bubble variant="secondary" align="end">Seen, thanks.</cw-bubble>
          <cw-bubble variant="secondary" align="end">I’m looking at the week view.</cw-bubble>
          <cw-bubble variant="secondary" align="end">Feedback Thursday morning.</cw-bubble>
        </cw-bubble-group>
      </div>`,
  }),
};

/** A reply quoting a message, inline code, a mention. */
export const QuoteAndCode: Story = {
  render: () => ({
    template: `
      <div class="grid max-w-md gap-3">
        <div class="flex justify-end">
          <cw-bubble variant="secondary" align="end">
            <cw-bubble-quote author="Karim Benali">I reproduced the bug: Excel opens the CSV as Windows-1252.</cw-bubble-quote>
            Good catch. Shall we force UTF-8 with a BOM?
          </cw-bubble>
        </div>
        <cw-bubble><a href="#karim">@Karim Benali</a> add <code>charset=utf-8</code> to <code>Content-Type</code>.</cw-bubble>
        <cw-bubble variant="default">Run <code>cadenway export --bom</code></cw-bubble>
      </div>`,
  }),
};

/** Reactions: pressed, at rest, and the add button; Space toggles the focused one. */
export const Reactions: Story = {
  render: () => ({
    props: { liked: true, clapped: false },
    template: `
      <cw-bubble>
        Export fixed and deployed.
        <cw-bubble-reactions>
          <button cwBubbleReaction icon="thumbs-up" label="Agree" [count]="3" [(pressed)]="liked"></button>
          <button cwBubbleReaction icon="hands-clapping" label="Bravo" [count]="2" [(pressed)]="clapped"></button>
          <button cwBubbleReaction icon="eyes" label="Looking" [count]="1"></button>
          <button cwBubbleReaction icon="heart" label="Love" [count]="1"></button>
        </cw-bubble-reactions>
      </cw-bubble>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const bravo: HTMLElement = scope.getByRole('button', { name: 'Bravo: 2' });
    await expect(scope.getByRole('button', { name: 'Agree: 3, including you' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await userEvent.tab();
    await userEvent.tab();
    await expect(bravo).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(bravo).toHaveAttribute('aria-pressed', 'true');
  },
};
