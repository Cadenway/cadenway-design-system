import { CwBadge } from '@cadenway/ui/components/badge';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorFileBold,
  phosphorLightningBold,
  phosphorLinkBold,
  phosphorPaperclipBold,
  phosphorProhibitBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwAccordionContent } from './accordion-content/accordion-content.component';
import { CwAccordionItem } from './accordion-item/accordion-item.component';
import { CwAccordionTrigger } from './accordion-trigger/accordion-trigger.component';
import { CwAccordion } from './accordion.component';

/**
 * Constant meta
 *
 * @description
 * Accordion, every variant and state of its sheet in the Design System artifact, in the light and
 * the dark theme. Copy from the sheet's preview (task detail, help FAQ).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Accordion',
  decorators: [
    moduleMetadata({
      imports: [
        CwAccordion,
        CwAccordionItem,
        CwAccordionTrigger,
        CwAccordionContent,
        CwBadge,
        NgIcon,
      ],
    }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorFileBold,
          phosphorLightningBold,
          phosphorLinkBold,
          phosphorPaperclipBold,
          phosphorProhibitBold,
        }),
      ],
    }),
  ],
  parameters: {
    // Each open section is a `region` named by its trigger (Accordion sheet, accessibility section). The
    // stories render every accordion twice, once per theme, so each name exists twice on the page:
    // only that copy makes the regions' names repeat, never one accordion.
    a11y: {
      config: { rules: [{ id: 'landmark-unique', selector: '[role="region"]', enabled: false }] },
    },
  },
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook story configuration for accordion examples.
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
}
/**
 * Constant DETAIL_SECTIONS
 *
 * @description
 * Shared task detail sections used in single-mode examples.
 *
 * @type {string}
 */
const DETAIL_SECTIONS: string = `
  <cw-accordion-item value="fields">
    <button cwAccordionTrigger>Custom fields</button>
    <cw-accordion-content>
      <dl class="grid grid-cols-[7rem_1fr] gap-y-1.5">
        <dt class="text-muted-foreground">Client</dt><dd>City of Lyon</dd>
        <dt class="text-muted-foreground">Estimate</dt><dd>5 points</dd>
        <dt class="text-muted-foreground">Version</dt><dd>1.4.0</dd>
      </dl>
    </cw-accordion-content>
  </cw-accordion-item>
  <cw-accordion-item value="dependencies">
    <button cwAccordionTrigger>Dependencies</button>
    <cw-accordion-content>
      <p class="flex items-center gap-2">
        <ng-icon name="phosphorProhibitBold" class="[--ng-icon__color:var(--grenat)]" aria-hidden="true" />Blocked by
        <span class="font-mono text-xs text-muted-foreground">CAD-471</span>
      </p>
    </cw-accordion-content>
  </cw-accordion-item>
  <cw-accordion-item value="history">
    <button cwAccordionTrigger>History</button>
    <cw-accordion-content>
      <p class="text-muted-foreground">Created by Léa Martin on Nov 2 · 14 changes.</p>
    </cw-accordion-content>
  </cw-accordion-item>`;

/** `type="single"`: one section open at a time. */
export const Single: Story = {
  render: () => ({
    template: `<cw-accordion class="w-96" value="fields">${DETAIL_SECTIONS}</cw-accordion>`,
  }),
};

/** `type="multiple"`: icons, counts, and a disabled section (“Automations” without rights). */
export const Multiple: Story = {
  render: () => ({
    template: `
      <cw-accordion class="w-96" type="multiple" [value]="['dependencies', 'attachments']">
        <cw-accordion-item value="dependencies">
          <button cwAccordionTrigger>
            <ng-icon name="phosphorLinkBold" aria-hidden="true" />Dependencies<span cwBadge variant="secondary">1</span>
          </button>
          <cw-accordion-content>
            <p class="flex items-center gap-2">
              <ng-icon name="phosphorProhibitBold" class="[--ng-icon__color:var(--grenat)]" aria-hidden="true" />Blocked by
              <span class="font-mono text-xs text-muted-foreground">CAD-471</span>
            </p>
          </cw-accordion-content>
        </cw-accordion-item>
        <cw-accordion-item value="attachments">
          <button cwAccordionTrigger>
            <ng-icon name="phosphorPaperclipBold" aria-hidden="true" />Attachments<span cwBadge variant="secondary">2</span>
          </button>
          <cw-accordion-content>
            <ul class="grid gap-1">
              <li class="flex items-center gap-2 text-muted-foreground"><ng-icon name="phosphorFileBold" aria-hidden="true" />export-v2.csv · 18 KB</li>
              <li class="flex items-center gap-2 text-muted-foreground"><ng-icon name="phosphorFileBold" aria-hidden="true" />excel-screenshot.png · 240 KB</li>
            </ul>
          </cw-accordion-content>
        </cw-accordion-item>
        <cw-accordion-item value="automations" disabled>
          <button cwAccordionTrigger><ng-icon name="phosphorLightningBold" aria-hidden="true" />Automations</button>
          <cw-accordion-content />
        </cw-accordion-item>
      </cw-accordion>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const muted: string = tokenColor(scope, 'muted-foreground');
    const icons: HTMLElement[] = Array.from(
      scope.querySelectorAll<HTMLElement>('button[cwAccordionTrigger] > ng-icon'),
    );
    await expect(icons.length).toBeGreaterThan(1);
    await expect(icons.map((icon) => colorOf(icon))).toEqual(icons.map(() => muted));
  },
};

/** `card` variant: a framed FAQ, full-width triggers. */
export const Card: Story = {
  render: () => ({
    template: `
      <cw-accordion class="w-96" variant="card" value="backup">
        <cw-accordion-item value="backup">
          <button cwAccordionTrigger>How do I back up my instance?</button>
          <cw-accordion-content>
            <p class="text-pretty text-muted-foreground">An encrypted backup runs every night; start one by hand in Settings › Instance.</p>
          </cw-accordion-content>
        </cw-accordion-item>
        <cw-accordion-item value="import">
          <button cwAccordionTrigger>Can I import from another tool?</button>
          <cw-accordion-content />
        </cw-accordion-item>
      </cw-accordion>`,
  }),
};

/** Click opens a section and closes the other one; ↓ ↑ Home End move between the triggers. */
export const Keyboard: Story = {
  render: () => ({
    template: `<cw-accordion class="w-96" value="fields">${DETAIL_SECTIONS}</cw-accordion>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const fields: HTMLElement = scope.getByRole('button', { name: 'Custom fields' });
    const dependencies: HTMLElement = scope.getByRole('button', { name: 'Dependencies' });
    const history: HTMLElement = scope.getByRole('button', { name: 'History' });

    fields.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(dependencies).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(dependencies).toHaveAttribute('aria-expanded', 'true');
    await expect(fields).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{End}');
    await expect(history).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(fields).toHaveFocus();
    // The region is reachable again once open (it fades in over 300 ms).
    await expect(scope.getByRole('region', { name: 'Dependencies' }).closest('[inert]')).toBeNull();
  },
};

/**
 * Function contentOf
 *
 * @description
 * Finds the folding content element (`cw-accordion-content`) controlled by a trigger.
 *
 * @param {HTMLElement} trigger - Trigger whose `aria-controls` names the region.
 *
 * @returns {HTMLElement} Folding content element of that section.
 *
 * @throws {Error} When the trigger controls no region inside a folding content.
 */
function contentOf(trigger: HTMLElement): HTMLElement {
  const id: string = trigger.getAttribute('aria-controls') ?? '';
  const found: HTMLElement | null =
    document.getElementById(id)?.closest<HTMLElement>('cw-accordion-content') ?? null;
  if (!found) throw new Error('Folding content missing');
  return found;
}

/**
 * Closed answers stay searchable once hydrated: find in page and text fragment links (`#:~:text=`)
 * reach them through `hidden="until-found"`, and a match (`beforematch`) opens its section at once.
 */
export const FindInPage: Story = {
  render: () => ({
    template: `
      <cw-accordion class="w-96" variant="card" value="backup">
        <cw-accordion-item value="backup">
          <button cwAccordionTrigger>How do I back up my instance?</button>
          <cw-accordion-content>
            <p class="text-pretty text-muted-foreground">An encrypted backup runs every night; start one by hand in Settings › Instance.</p>
          </cw-accordion-content>
        </cw-accordion-item>
        <cw-accordion-item value="import">
          <button cwAccordionTrigger>Can I import from another tool?</button>
          <cw-accordion-content>
            <p class="text-pretty text-muted-foreground">Yes, from a CSV export. <a class="underline" href="#import-guide">Read the import guide</a>.</p>
          </cw-accordion-content>
        </cw-accordion-item>
      </cw-accordion>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const backup: HTMLElement = scope.getByRole('button', {
      name: 'How do I back up my instance?',
    });
    const importing: HTMLElement = scope.getByRole('button', {
      name: 'Can I import from another tool?',
    });
    const closed: HTMLElement = contentOf(importing);
    const guide: HTMLAnchorElement | null = closed.querySelector('a');
    if (!guide) throw new Error('Guide link missing');

    // Closed: searchable, yet neither rendered nor focusable, and not inert (which would hide it
    // from find in page).
    await expect(closed).toHaveAttribute('hidden', 'until-found');
    await expect(closed).not.toHaveAttribute('inert');
    await expect(getComputedStyle(closed).display).toBe('block');
    await expect(getComputedStyle(closed).contentVisibility).toBe('hidden');
    await expect(guide.checkVisibility()).toBe(false);
    guide.focus();
    await expect(guide).not.toHaveFocus();

    // On a match the browser fires `beforematch`, removes `hidden`, then scrolls to the match. The
    // panel must be laid out open in that same task, before Angular renders anything.
    closed.dispatchEvent(new Event('beforematch', { bubbles: true }));
    closed.removeAttribute('hidden');
    const revealed: CSSStyleDeclaration = getComputedStyle(closed);
    const layout: { display: string; opacity: string; height: number; animations: number } = {
      display: revealed.display,
      opacity: revealed.opacity,
      height: closed.getBoundingClientRect().height,
      animations: closed.getAnimations().length,
    };
    await expect(importing).toHaveAttribute('aria-expanded', 'false');
    await expect(layout).toEqual({
      display: 'grid',
      opacity: '1',
      height: closed.scrollHeight,
      animations: 0,
    });
    await expect(layout.height).toBeGreaterThan(0);

    // The model then follows: the section opens and the other one closes.
    await waitFor(() => expect(importing).toHaveAttribute('aria-expanded', 'true'));
    await expect(backup).toHaveAttribute('aria-expanded', 'false');
    await expect(closed).not.toHaveAttribute('hidden');
    await expect(guide.checkVisibility()).toBe(true);

    // The section closed by the match folds away, inert meanwhile, then becomes searchable again.
    const folded: HTMLElement = contentOf(backup);
    await waitFor(() => expect(folded).toHaveAttribute('hidden', 'until-found'));
    await expect(folded).not.toHaveAttribute('inert');

    // The panel sets no display of its own under `hidden`: a browser without `hidden="until-found"`
    // applies its `[hidden] { display: none }`, as to a plain `hidden`.
    folded.setAttribute('hidden', '');
    await expect(getComputedStyle(folded).display).toBe('none');

    // The server renders a closed panel `inert`; a supporting browser swaps it for
    // `hidden="until-found"` on hydration, without a transition or a change of height.
    folded.removeAttribute('hidden');
    folded.setAttribute('inert', '');
    const rendered: number = folded.getBoundingClientRect().height;
    folded.removeAttribute('inert');
    folded.setAttribute('hidden', 'until-found');
    await expect(rendered).toBe(0);
    await expect(folded.getBoundingClientRect().height).toBe(0);
    await expect(folded.getAnimations().length).toBe(0);

    // Opened by a click, a folded section still plays its 300 ms transition.
    await userEvent.click(backup);
    await expect(folded).not.toHaveAttribute('hidden');
    await expect(folded.getAnimations().length).toBeGreaterThan(0);
  },
};
