import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorCheckBold,
  phosphorCircleHalfBold,
  phosphorFlagBold,
  phosphorTextBBold,
  phosphorTextItalicBold,
  phosphorTextStrikethroughBold,
  phosphorTextUnderlineBold,
  phosphorUserBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwToggleGroupItem } from './toggle-group-item/toggle-group-item.component';
import { CwToggleGroup } from './toggle-group.component';

/**
 * Constant meta
 *
 * @description
 * Toggle Group, every state of its sheet in the Design System artifact, in the light and the dark
 * theme. Copy from the sheet's "Dans Cadenway" section (description editor, Affichage menu, Tableau
 * toolbar).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/ToggleGroup',
  decorators: [
    moduleMetadata({ imports: [CwToggleGroup, CwToggleGroupItem, NgIcon] }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorCheckBold,
          phosphorCircleHalfBold,
          phosphorFlagBold,
          phosphorTextBBold,
          phosphorTextItalicBold,
          phosphorTextStrikethroughBold,
          phosphorTextUnderlineBold,
          phosphorUserBold,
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
 * Storybook story configuration for toggle group examples.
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
} /** Multiple choice, `outline`, welded: the formatting of a description. */
export const Multiple: Story = {
  render: () => ({
    props: { marks: ['bold', 'italic'] },
    template: `
      <cw-toggle-group type="multiple" variant="outline" ariaLabel="Mise en forme" [(value)]="marks">
        <button cwToggleGroupItem value="bold" aria-label="Gras"><ng-icon name="phosphorTextBBold" /></button>
        <button cwToggleGroupItem value="italic" aria-label="Italique"><ng-icon name="phosphorTextItalicBold" /></button>
        <button cwToggleGroupItem value="underline" aria-label="Souligné"><ng-icon name="phosphorTextUnderlineBold" /></button>
        <button cwToggleGroupItem value="strike" aria-label="Barré"><ng-icon name="phosphorTextStrikethroughBold" /></button>
      </cw-toggle-group>`,
  }),
};

/** Single choice, `default`, spaced: the density of the Affichage menu. */
export const SingleSpaced: Story = {
  render: () => ({
    props: { density: 'compact' },
    template: `
      <cw-toggle-group spacing="1" ariaLabel="Densité" [(value)]="density">
        <button cwToggleGroupItem value="compact">Compacte</button>
        <button cwToggleGroupItem value="comfortable">Confortable</button>
      </cw-toggle-group>`,
  }),
};

/** Single choice, `outline`, icon and text: « Grouper par » of the Tableau toolbar. */
export const SingleOutline: Story = {
  render: () => ({
    props: { groupBy: 'status' },
    template: `
      <cw-toggle-group variant="outline" ariaLabel="Grouper par" [(value)]="groupBy">
        <button cwToggleGroupItem value="status"><ng-icon name="phosphorCircleHalfBold" /> Statut</button>
        <button cwToggleGroupItem value="priority"><ng-icon name="phosphorFlagBold" /> Priorité</button>
        <button cwToggleGroupItem value="assignee"><ng-icon name="phosphorUserBold" /> Assigné</button>
      </cw-toggle-group>`,
  }),
};

/**
 * Multiple choice, `outline`, `xs`, spaced and wrapping: the activity type chips of the mockup
 * (`App.dc.html`). A chosen chip is violet, its icon in the primary color.
 */
export const Chips: Story = {
  render: () => ({
    props: { kinds: ['status'] },
    template: `
      <cw-toggle-group type="multiple" variant="outline" size="xs" spacing="1" class="flex-wrap gap-1.5" ariaLabel="Types d’activité" [(value)]="kinds">
        <button cwToggleGroupItem value="status"><ng-icon name="phosphorCircleHalfBold" /> Statut</button>
        <button cwToggleGroupItem value="priority"><ng-icon name="phosphorFlagBold" /> Priorité</button>
        <button cwToggleGroupItem value="assignee"><ng-icon name="phosphorUserBold" /> Assignation</button>
      </cw-toggle-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const group: HTMLElement = within(canvasElement).getAllByRole('group', {
      name: 'Types d’activité',
    })[0];
    const priority: HTMLElement = within(group).getByRole('button', { name: 'Priorité' });
    await expect(Math.round(priority.getBoundingClientRect().height)).toBe(28);
    await userEvent.click(priority);
    await expect(priority).toHaveAttribute('aria-pressed', 'true');
    await expect(colorOf(priority.querySelector('ng-icon'))).toBe(
      tokenColor(light(canvasElement), 'primary'),
    );
  },
};

/**
 * `swatch`: 32 px color circles ringed in violet when chosen, wrapping 8 px apart (mockup
 * `App.dc.html`, the onboarding space colors).
 */
export const Swatches: Story = {
  render: () => ({
    props: {
      color: 'azur',
      colors: [
        { value: 'azur', label: 'Azur', swatch: 'bg-azur' },
        { value: 'jade', label: 'Jade', swatch: 'bg-jade' },
        { value: 'indigo', label: 'Indigo', swatch: 'bg-indigo' },
        { value: 'cornaline', label: 'Cornaline', swatch: 'bg-cornaline' },
        { value: 'fuchsia', label: 'Fuchsia', swatch: 'bg-fuchsia' },
      ],
    },
    template: `
      <cw-toggle-group variant="swatch" ariaLabel="Couleur" [(value)]="color">
        @for (c of colors; track c.value) {
          <button cwToggleGroupItem [value]="c.value" [attr.aria-label]="c.label">
            <span class="flex items-center justify-center text-background" [class]="c.swatch">
              @if (color === c.value) {
                <ng-icon name="phosphorCheckBold" size="0.875rem" />
              }
            </span>
          </button>
        }
      </cw-toggle-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const group: HTMLElement = within(canvasElement).getAllByRole('radiogroup', {
      name: 'Couleur',
    })[0];
    const jade: HTMLElement = within(group).getByRole('radio', { name: 'Jade' });
    await expect(Math.round(jade.getBoundingClientRect().width)).toBe(32);
    await userEvent.click(jade);
    await expect(jade).toHaveAttribute('aria-checked', 'true');
  },
};

/**
 * `segmented`: the compact value switch of the mockup (`App.dc.html`, the Gantt "Échelle de temps"),
 * a 28 px muted track of 24 px `text-xs` radios, the chosen one a raised pill. The track is a
 * bordered canvas in dark. The arrows move and select, wrapping at the ends.
 */
export const Segmented: Story = {
  render: () => ({
    props: { scale: 'week' },
    template: `
      <cw-toggle-group variant="segmented" ariaLabel="Échelle de temps" [(value)]="scale">
        <button cwToggleGroupItem value="day">Jour</button>
        <button cwToggleGroupItem value="week">Semaine</button>
        <button cwToggleGroupItem value="month">Mois</button>
      </cw-toggle-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const track: HTMLElement = scope.getByRole('radiogroup', { name: 'Échelle de temps' });
    const day: HTMLElement = scope.getByRole('radio', { name: 'Jour' });
    const week: HTMLElement = scope.getByRole('radio', { name: 'Semaine' });
    const month: HTMLElement = scope.getByRole('radio', { name: 'Mois' });

    await expect(Math.round(track.getBoundingClientRect().height)).toBe(28);
    await expect(Math.round(week.getBoundingClientRect().height)).toBe(24);
    await expect(track).toHaveClass(
      'bg-muted',
      'rounded-lg',
      'p-0.5',
      'dark:border',
      'dark:bg-canvas',
    );
    await expect(week).toHaveClass(
      'text-xs',
      'rounded-md',
      'border-transparent',
      'data-[state=on]:bg-background',
      'dark:data-[state=on]:bg-secondary',
    );
    await expect(week).toHaveAttribute('aria-checked', 'true');
    await expect(week).toHaveAttribute('data-state', 'on');
    await expect(day).toHaveAttribute('aria-checked', 'false');

    await userEvent.tab();
    await expect(week).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(month).toHaveFocus();
    await expect(month).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{ArrowRight}');
    await expect(day).toHaveFocus();
    await expect(day).toHaveAttribute('aria-checked', 'true');
    await expect(month).toHaveAttribute('aria-checked', 'false');
  },
};

/** The three sizes; `sm` items keep `rounded-md` corners. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-end gap-8">
        <cw-toggle-group type="multiple" variant="outline" size="sm" ariaLabel="Mise en forme (petit)" [value]="['bold']">
          <button cwToggleGroupItem value="bold" aria-label="Gras"><ng-icon name="phosphorTextBBold" /></button>
          <button cwToggleGroupItem value="italic" aria-label="Italique"><ng-icon name="phosphorTextItalicBold" /></button>
          <button cwToggleGroupItem value="underline" aria-label="Souligné"><ng-icon name="phosphorTextUnderlineBold" /></button>
        </cw-toggle-group>
        <cw-toggle-group type="multiple" variant="outline" ariaLabel="Mise en forme" [value]="['bold']">
          <button cwToggleGroupItem value="bold" aria-label="Gras"><ng-icon name="phosphorTextBBold" /></button>
          <button cwToggleGroupItem value="italic" aria-label="Italique"><ng-icon name="phosphorTextItalicBold" /></button>
          <button cwToggleGroupItem value="underline" aria-label="Souligné"><ng-icon name="phosphorTextUnderlineBold" /></button>
        </cw-toggle-group>
        <cw-toggle-group type="multiple" variant="outline" size="lg" ariaLabel="Mise en forme (grand)" [value]="['bold']">
          <button cwToggleGroupItem value="bold" aria-label="Gras"><ng-icon name="phosphorTextBBold" /></button>
          <button cwToggleGroupItem value="italic" aria-label="Italique"><ng-icon name="phosphorTextItalicBold" /></button>
          <button cwToggleGroupItem value="underline" aria-label="Souligné"><ng-icon name="phosphorTextUnderlineBold" /></button>
        </cw-toggle-group>
      </div>`,
  }),
};

/** Vertical: top and bottom corners, the arrows ↑ ↓. */
export const Vertical: Story = {
  render: () => ({
    template: `
      <cw-toggle-group variant="outline" orientation="vertical" ariaLabel="Densité" value="compact">
        <button cwToggleGroupItem value="compact">Compacte</button>
        <button cwToggleGroupItem value="comfortable">Confortable</button>
      </cw-toggle-group>`,
  }),
};

/** A disabled item (skipped by the arrows) and a disabled group. */
export const Disabled: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-end gap-8">
        <cw-toggle-group variant="outline" ariaLabel="Grouper par" value="status">
          <button cwToggleGroupItem value="status">Statut</button>
          <button cwToggleGroupItem value="priority" disabled>Priorité</button>
          <button cwToggleGroupItem value="assignee">Assigné</button>
        </cw-toggle-group>
        <cw-toggle-group spacing="1" ariaLabel="Densité" value="compact" disabled>
          <button cwToggleGroupItem value="compact">Compacte</button>
          <button cwToggleGroupItem value="comfortable">Confortable</button>
        </cw-toggle-group>
      </div>`,
  }),
};

/** Keyboard: Tab enters on the item that is on, the arrows move and select, skipping disabled items. */
export const Keyboard: Story = {
  render: () => ({
    props: { groupBy: 'status' },
    template: `
      <cw-toggle-group variant="outline" ariaLabel="Grouper par" [(value)]="groupBy">
        <button cwToggleGroupItem value="status">Statut</button>
        <button cwToggleGroupItem value="priority" disabled>Priorité</button>
        <button cwToggleGroupItem value="assignee">Assigné</button>
      </cw-toggle-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const status: HTMLElement = scope.getByRole('radio', { name: 'Statut' });
    const assignee: HTMLElement = scope.getByRole('radio', { name: 'Assigné' });

    await userEvent.tab();
    await expect(status).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(assignee).toHaveFocus();
    await expect(assignee).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{Home}');
    await expect(status).toHaveAttribute('aria-checked', 'true');
  },
};

/**
 * Items from a `@for`, the item that is on rendered third: the group renders (no NG0950) and Tab
 * enters on that item.
 */
export const FromLoop: Story = {
  render: () => ({
    props: {
      groupBy: 'assignee',
      options: [
        { value: 'status', label: 'Statut' },
        { value: 'priority', label: 'Priorité' },
        { value: 'assignee', label: 'Assigné' },
      ],
    },
    template: `
      <cw-toggle-group variant="outline" ariaLabel="Grouper par" [(value)]="groupBy">
        @for (option of options; track option.value) {
          <button cwToggleGroupItem [value]="option.value">{{ option.label }}</button>
        }
      </cw-toggle-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const assignee: HTMLElement = scope.getByRole('radio', { name: 'Assigné' });

    await expect(assignee).toHaveAttribute('aria-checked', 'true');
    await userEvent.tab();
    await expect(assignee).toHaveFocus();
  },
};
