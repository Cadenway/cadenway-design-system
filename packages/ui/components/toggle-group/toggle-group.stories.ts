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
 * theme. Copy from the sheet's "In Cadenway" section (description editor, Display menu, Board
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
      <cw-toggle-group type="multiple" variant="outline" ariaLabel="Formatting" [(value)]="marks">
        <button cwToggleGroupItem value="bold" aria-label="Bold"><ng-icon name="phosphorTextBBold" /></button>
        <button cwToggleGroupItem value="italic" aria-label="Italic"><ng-icon name="phosphorTextItalicBold" /></button>
        <button cwToggleGroupItem value="underline" aria-label="Underline"><ng-icon name="phosphorTextUnderlineBold" /></button>
        <button cwToggleGroupItem value="strike" aria-label="Strikethrough"><ng-icon name="phosphorTextStrikethroughBold" /></button>
      </cw-toggle-group>`,
  }),
};

/** Single choice, `default`, spaced: the density of the Affichage menu. */
export const SingleSpaced: Story = {
  render: () => ({
    props: { density: 'compact' },
    template: `
      <cw-toggle-group spacing="1" ariaLabel="Density" [(value)]="density">
        <button cwToggleGroupItem value="compact">Compact</button>
        <button cwToggleGroupItem value="comfortable">Comfortable</button>
      </cw-toggle-group>`,
  }),
};

/** Single choice, `outline`, icon and text: “Group by” of the Board toolbar. */
export const SingleOutline: Story = {
  render: () => ({
    props: { groupBy: 'status' },
    template: `
      <cw-toggle-group variant="outline" ariaLabel="Group by" [(value)]="groupBy">
        <button cwToggleGroupItem value="status"><ng-icon name="phosphorCircleHalfBold" /> Status</button>
        <button cwToggleGroupItem value="priority"><ng-icon name="phosphorFlagBold" /> Priority</button>
        <button cwToggleGroupItem value="assignee"><ng-icon name="phosphorUserBold" /> Assignee</button>
      </cw-toggle-group>`,
  }),
};

/**
 * Multiple choice, `outline`, `xs`, spaced and wrapping: the activity type chips of the mockup
 * (`App.dc.html`). A chosen chip takes the `selected` veil, its icon in the primary color.
 */
export const Chips: Story = {
  render: () => ({
    props: { kinds: ['status'] },
    template: `
      <cw-toggle-group type="multiple" variant="outline" size="xs" spacing="1" class="gap-1.5" ariaLabel="Activity types" [(value)]="kinds">
        <button cwToggleGroupItem value="status"><ng-icon name="phosphorCircleHalfBold" /> Status</button>
        <button cwToggleGroupItem value="priority"><ng-icon name="phosphorFlagBold" /> Priority</button>
        <button cwToggleGroupItem value="assignee"><ng-icon name="phosphorUserBold" /> Assignment</button>
      </cw-toggle-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const group: HTMLElement = within(canvasElement).getAllByRole('group', {
      name: 'Activity types',
    })[0];
    const priority: HTMLElement = within(group).getByRole('button', { name: 'Priority' });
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
      <cw-toggle-group variant="swatch" ariaLabel="Color" [(value)]="color">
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
      name: 'Color',
    })[0];
    const jade: HTMLElement = within(group).getByRole('radio', { name: 'Jade' });
    await expect(Math.round(jade.getBoundingClientRect().width)).toBe(32);
    await userEvent.click(jade);
    await expect(jade).toHaveAttribute('aria-checked', 'true');
  },
};

/**
 * `segmented`: the compact value switch of the mockup (`App.dc.html`, the Gantt "Time scale"),
 * a 28 px muted track of 24 px `text-xs` radios, the chosen one a raised pill. The track is a
 * bordered in dark. The arrows move and select, wrapping at the ends.
 */
export const Segmented: Story = {
  render: () => ({
    props: { scale: 'week' },
    template: `
      <cw-toggle-group variant="segmented" ariaLabel="Time scale" [(value)]="scale">
        <button cwToggleGroupItem value="day">Day</button>
        <button cwToggleGroupItem value="week">Week</button>
        <button cwToggleGroupItem value="month">Month</button>
      </cw-toggle-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const track: HTMLElement = scope.getByRole('radiogroup', { name: 'Time scale' });
    const day: HTMLElement = scope.getByRole('radio', { name: 'Day' });
    const week: HTMLElement = scope.getByRole('radio', { name: 'Week' });
    const month: HTMLElement = scope.getByRole('radio', { name: 'Month' });

    await expect(Math.round(track.getBoundingClientRect().height)).toBe(28);
    await expect(Math.round(week.getBoundingClientRect().height)).toBe(24);
    await expect(track).toHaveClass('bg-muted', 'rounded-lg', 'p-0.5', 'dark:border');
    await expect(track).not.toHaveClass('dark:bg-canvas');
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

/**
 * `tile`: the text size tiles of the mockup's accessibility settings (`Vitrine.dc.html`), 76 px
 * tiles in equal columns 8 px apart that fill the group's width, each a decorative sample over its
 * label; the chosen one is `border-primary`, ringed in violet over a `primary/6` fill. The arrows
 * move and select, as in every single choice group.
 */
export const Tiles: Story = {
  render: () => ({
    props: {
      size: '100',
      sizes: [
        { value: '100', label: '100%', px: 15 },
        { value: '115', label: '115%', px: 17 },
        { value: '130', label: '130%', px: 20 },
      ],
    },
    template: `
      <cw-toggle-group variant="tile" class="w-full max-w-sm" ariaLabel="Text size" [(value)]="size">
        @for (z of sizes; track z.value) {
          <button cwToggleGroupItem [value]="z.value">
            <span aria-hidden="true" class="font-semibold leading-none tracking-tight text-foreground" [style.font-size.px]="z.px">Aa</span>
            <span>{{ z.label }}</span>
          </button>
        }
      </cw-toggle-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const theme of ['light', 'dark']) {
      const section: HTMLElement | null = canvasElement.querySelector<HTMLElement>(
        `[data-theme="${theme}"]`,
      );
      if (!section) throw new Error(`${theme} theme scope missing`);
      const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } =
        within(section);
      const group: HTMLElement = scope.getByRole('radiogroup', { name: 'Text size' });
      const tiles: HTMLElement[] = ['100%', '115%', '130%'].map((name) =>
        scope.getByRole('radio', { name }),
      );
      const widths: number[] = tiles.map((tile) => Math.round(tile.getBoundingClientRect().width));
      const primary: string = tokenColor(section, 'primary');

      await expect(Math.round(tiles[0].getBoundingClientRect().height)).toBe(76);
      await expect(new Set(widths).size).toBe(1);
      await expect(
        Math.round(tiles[1].getBoundingClientRect().left - tiles[0].getBoundingClientRect().right),
      ).toBe(8);
      await expect(Math.round(group.getBoundingClientRect().width)).toBe(
        Math.round(tiles[2].getBoundingClientRect().right - tiles[0].getBoundingClientRect().left),
      );
      // The chosen tile: a violet border ringed by a 1 px violet box shadow, in either theme.
      await expect(tiles[0]).toHaveAttribute('aria-checked', 'true');
      await expect(getComputedStyle(tiles[0]).borderTopColor).toBe(primary);
      await expect(getComputedStyle(tiles[0]).boxShadow).toContain(`${primary} 0px 0px 0px 1px`);
      await expect(getComputedStyle(tiles[1]).boxShadow).not.toContain(primary);
    }

    const scope: {
      getByRole(role: string, options?: { name?: string }): HTMLElement;
    } = within(light(canvasElement));
    const hundred: HTMLElement = scope.getByRole('radio', { name: '100%' });
    const more: HTMLElement = scope.getByRole('radio', { name: '115%' });
    const most: HTMLElement = scope.getByRole('radio', { name: '130%' });
    await userEvent.tab();
    await expect(hundred).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(more).toHaveFocus();
    await expect(more).toHaveAttribute('aria-checked', 'true');
    await expect(hundred).toHaveAttribute('aria-checked', 'false');
    await userEvent.keyboard('{End}');
    await expect(most).toHaveFocus();
    await expect(most).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{ArrowRight}');
    await expect(hundred).toHaveFocus();
    await expect(hundred).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(more);
    await expect(more).toHaveAttribute('aria-checked', 'true');
    await expect(more).toHaveAttribute('data-state', 'on');
  },
};

/**
 * `tile` in a 320 px column with long labels: the tiles keep 88 px at least, move onto a second row
 * and grow, and each label wraps inside its tile instead of overflowing it.
 */
export const TilesNarrow: Story = {
  render: () => ({
    props: {
      size: 'system',
      sizes: [
        { value: 'system', label: 'Use system setting' },
        { value: 'small', label: 'Smaller text' },
        { value: 'default', label: 'Default text' },
        { value: 'large', label: 'Larger text everywhere' },
      ],
    },
    template: `
      <div class="w-80">
        <cw-toggle-group variant="tile" class="w-full" ariaLabel="Text size" [(value)]="size">
          @for (z of sizes; track z.value) {
            <button cwToggleGroupItem [value]="z.value">
              <span aria-hidden="true" class="text-base font-semibold leading-none text-foreground">Aa</span>
              <span>{{ z.label }}</span>
            </button>
          }
        </cw-toggle-group>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const theme of ['light', 'dark']) {
      const section: HTMLElement | null = canvasElement.querySelector<HTMLElement>(
        `[data-theme="${theme}"]`,
      );
      if (!section) throw new Error(`${theme} theme scope missing`);
      const group: HTMLElement = within(section).getByRole('radiogroup', { name: 'Text size' });
      const tiles: HTMLElement[] = within(group).getAllByRole('radio');
      const rows: Set<number> = new Set<number>(
        tiles.map((tile) => Math.round(tile.getBoundingClientRect().top)),
      );

      await expect(Math.round(group.getBoundingClientRect().width)).toBe(320);
      await expect(rows.size).toBeGreaterThan(1);
      for (const tile of tiles) {
        await expect(tile.getBoundingClientRect().height).toBeGreaterThanOrEqual(76);
        await expect(tile.scrollWidth).toBeLessThanOrEqual(tile.clientWidth);
        for (const part of Array.from(tile.children)) {
          await expect(part.scrollWidth).toBeLessThanOrEqual(part.clientWidth);
          await expect(part.getBoundingClientRect().right).toBeLessThanOrEqual(
            tile.getBoundingClientRect().right,
          );
        }
      }
    }
  },
};

/** The three sizes; `sm` items keep `rounded-md` corners. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-end gap-8">
        <cw-toggle-group type="multiple" variant="outline" size="sm" ariaLabel="Formatting (small)" [value]="['bold']">
          <button cwToggleGroupItem value="bold" aria-label="Bold"><ng-icon name="phosphorTextBBold" /></button>
          <button cwToggleGroupItem value="italic" aria-label="Italic"><ng-icon name="phosphorTextItalicBold" /></button>
          <button cwToggleGroupItem value="underline" aria-label="Underline"><ng-icon name="phosphorTextUnderlineBold" /></button>
        </cw-toggle-group>
        <cw-toggle-group type="multiple" variant="outline" ariaLabel="Formatting" [value]="['bold']">
          <button cwToggleGroupItem value="bold" aria-label="Bold"><ng-icon name="phosphorTextBBold" /></button>
          <button cwToggleGroupItem value="italic" aria-label="Italic"><ng-icon name="phosphorTextItalicBold" /></button>
          <button cwToggleGroupItem value="underline" aria-label="Underline"><ng-icon name="phosphorTextUnderlineBold" /></button>
        </cw-toggle-group>
        <cw-toggle-group type="multiple" variant="outline" size="lg" ariaLabel="Formatting (large)" [value]="['bold']">
          <button cwToggleGroupItem value="bold" aria-label="Bold"><ng-icon name="phosphorTextBBold" /></button>
          <button cwToggleGroupItem value="italic" aria-label="Italic"><ng-icon name="phosphorTextItalicBold" /></button>
          <button cwToggleGroupItem value="underline" aria-label="Underline"><ng-icon name="phosphorTextUnderlineBold" /></button>
        </cw-toggle-group>
      </div>`,
  }),
};

/**
 * A spaced row in a narrow column: five `outline` chips wrap onto a second line instead of
 * overflowing; the joined row below keeps one line.
 */
export const SpacedWrap: Story = {
  render: () => ({
    template: `
      <div class="w-56">
        <cw-toggle-group type="multiple" variant="outline" size="sm" spacing="1" ariaLabel="Views" [value]="['list']">
          <button cwToggleGroupItem value="list">List</button>
          <button cwToggleGroupItem value="board">Board</button>
          <button cwToggleGroupItem value="calendar">Calendar</button>
          <button cwToggleGroupItem value="timeline">Timeline</button>
          <button cwToggleGroupItem value="table">Table</button>
        </cw-toggle-group>
        <cw-toggle-group class="mt-3" variant="outline" size="sm" ariaLabel="Density" value="compact">
          <button cwToggleGroupItem value="compact">Compact</button>
          <button cwToggleGroupItem value="comfortable">Comfortable</button>
        </cw-toggle-group>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const views: HTMLElement = within(scope).getByRole('group', { name: 'Views' });
    const column: HTMLElement | null = views.parentElement;
    const list: HTMLElement = within(views).getByRole('button', { name: 'List' });
    const table: HTMLElement = within(views).getByRole('button', { name: 'Table' });
    await expect(table.getBoundingClientRect().top).toBeGreaterThan(
      list.getBoundingClientRect().bottom,
    );
    await expect(views.getBoundingClientRect().right).toBeLessThanOrEqual(
      column?.getBoundingClientRect().right ?? 0,
    );
    const density: HTMLElement = within(scope).getByRole('radiogroup', { name: 'Density' });
    const compact: HTMLElement = within(density).getByRole('radio', { name: 'Compact' });
    const comfortable: HTMLElement = within(density).getByRole('radio', { name: 'Comfortable' });
    await expect(comfortable.getBoundingClientRect().top).toBe(compact.getBoundingClientRect().top);
  },
};

/** Vertical: top and bottom corners, the arrows ↑ ↓. */
export const Vertical: Story = {
  render: () => ({
    template: `
      <cw-toggle-group variant="outline" orientation="vertical" ariaLabel="Density" value="compact">
        <button cwToggleGroupItem value="compact">Compact</button>
        <button cwToggleGroupItem value="comfortable">Comfortable</button>
      </cw-toggle-group>`,
  }),
};

/** A disabled item (skipped by the arrows) and a disabled group. */
export const Disabled: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-end gap-8">
        <cw-toggle-group variant="outline" ariaLabel="Group by" value="status">
          <button cwToggleGroupItem value="status">Status</button>
          <button cwToggleGroupItem value="priority" disabled>Priority</button>
          <button cwToggleGroupItem value="assignee">Assignee</button>
        </cw-toggle-group>
        <cw-toggle-group spacing="1" ariaLabel="Density" value="compact" disabled>
          <button cwToggleGroupItem value="compact">Compact</button>
          <button cwToggleGroupItem value="comfortable">Comfortable</button>
        </cw-toggle-group>
      </div>`,
  }),
};

/** Keyboard: Tab enters on the item that is on, the arrows move and select, skipping disabled items. */
export const Keyboard: Story = {
  render: () => ({
    props: { groupBy: 'status' },
    template: `
      <cw-toggle-group variant="outline" ariaLabel="Group by" [(value)]="groupBy">
        <button cwToggleGroupItem value="status">Status</button>
        <button cwToggleGroupItem value="priority" disabled>Priority</button>
        <button cwToggleGroupItem value="assignee">Assignee</button>
      </cw-toggle-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const status: HTMLElement = scope.getByRole('radio', { name: 'Status' });
    const assignee: HTMLElement = scope.getByRole('radio', { name: 'Assignee' });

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
        { value: 'status', label: 'Status' },
        { value: 'priority', label: 'Priority' },
        { value: 'assignee', label: 'Assignee' },
      ],
    },
    template: `
      <cw-toggle-group variant="outline" ariaLabel="Group by" [(value)]="groupBy">
        @for (option of options; track option.value) {
          <button cwToggleGroupItem [value]="option.value">{{ option.label }}</button>
        }
      </cw-toggle-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const assignee: HTMLElement = scope.getByRole('radio', { name: 'Assignee' });

    await expect(assignee).toHaveAttribute('aria-checked', 'true');
    await userEvent.tab();
    await expect(assignee).toHaveFocus();
  },
};
