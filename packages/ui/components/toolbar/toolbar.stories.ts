import { CwButton } from '@cadenway/ui/components/button';
import {
  CwInputGroup,
  CwInputGroupAddon,
  CwInputGroupInput,
} from '@cadenway/ui/components/input-group';
import { CwToggleGroup, CwToggleGroupItem } from '@cadenway/ui/components/toggle-group';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorCalendarBlankBold,
  phosphorDownloadSimpleBold,
  phosphorFunnelSimpleBold,
  phosphorKanbanBold,
  phosphorListBulletsBold,
  phosphorMagnifyingGlassBold,
  phosphorPlusBold,
  phosphorSortAscendingBold,
  phosphorSquaresFourBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwToolbarGroup } from './toolbar-group/toolbar-group.component';
import { CwToolbarItem } from './toolbar-item/toolbar-item.directive';
import { CwToolbarOverflow } from './toolbar-overflow/toolbar-overflow.component';
import { CwToolbarSeparator } from './toolbar-separator/toolbar-separator.component';
import { CwToolbarSpacer } from './toolbar-spacer/toolbar-spacer.component';
import { CwToolbar } from './toolbar.component';

/**
 * Constant meta
 *
 * @description
 * Toolbar (Toolbar sheet of the Design System artifact), in the light and the dark theme: the
 * view bar of the mockup's List screen (`App.dc.html`, the view tools), in both sizes, then
 * narrowed so that the movable controls go into the “More” menu. Copy from the mockup and the
 * sheet's preview.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Toolbar',
  decorators: [
    moduleMetadata({
      imports: [
        CwToolbar,
        CwToolbarGroup,
        CwToolbarItem,
        CwToolbarOverflow,
        CwToolbarSeparator,
        CwToolbarSpacer,
        CwButton,
        CwInputGroup,
        CwInputGroupAddon,
        CwInputGroupInput,
        CwToggleGroup,
        CwToggleGroupItem,
        NgIcon,
      ],
    }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorCalendarBlankBold,
          phosphorDownloadSimpleBold,
          phosphorFunnelSimpleBold,
          phosphorKanbanBold,
          phosphorListBulletsBold,
          phosphorMagnifyingGlassBold,
          phosphorPlusBold,
          phosphorSortAscendingBold,
          phosphorSquaresFourBold,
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
 * Storybook story configuration for toolbar examples.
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

/* The filter count is hidden from screen readers: the number is in the button's name (sheet,
   "Accessibility"). */
/**
 * Constant COUNT
 *
 * @description
 * Classes for the decorative active-filter counter.
 *
 * @type {string}
 */
const COUNT: string =
  'inline-flex h-4 min-w-4 items-center justify-center rounded-sm bg-secondary px-1 text-[11px] leading-none font-semibold tabular-nums text-secondary-foreground';

/**
 * Function bar
 *
 * @description
 * Builds shared toolbar controls at the requested size and search width.
 *
 * @param {'default' | 'sm'} size - Control size for the toolbar.
 * @param {string} search - Classes controlling search field width.
 *
 * @returns {string} Markup for the shared toolbar controls.
 */
function bar(size: 'default' | 'sm', search: string): string {
  const button: 'sm' | 'default' = size === 'sm' ? 'sm' : 'default';
  return `
    <cw-toolbar-group ariaLabel="Display">
      <button cwButton variant="outline" size="${button}" cwToolbarItem pinned aria-label="Filter, 2 active filters">
        <ng-icon name="phosphorFunnelSimpleBold" /> Filter <span aria-hidden="true" class="${COUNT}">2</span>
      </button>
      <button cwButton variant="outline" size="${button}" cwToolbarItem overflowIcon="phosphorSortAscendingBold">
        <ng-icon name="phosphorSortAscendingBold" /> Sort
      </button>
      <button cwButton variant="outline" size="${button}" cwToolbarItem overflowIcon="phosphorSquaresFourBold">
        <ng-icon name="phosphorSquaresFourBold" /> Group
      </button>
    </cw-toolbar-group>
    <cw-toolbar-separator />
    <cw-toggle-group ariaLabel="View" size="${size}" [(value)]="view">
      <button cwToggleGroupItem value="list" aria-label="List"><ng-icon name="phosphorListBulletsBold" /></button>
      <button cwToggleGroupItem value="board" aria-label="Board"><ng-icon name="phosphorKanbanBold" /></button>
      <button cwToggleGroupItem value="calendar" aria-label="Calendar"><ng-icon name="phosphorCalendarBlankBold" /></button>
    </cw-toggle-group>
    <cw-toolbar-spacer />
    <cw-input-group size="${size}" class="${search}">
      <cw-input-group-addon><ng-icon name="phosphorMagnifyingGlassBold" aria-hidden="true" /></cw-input-group-addon>
      <input cwInputGroupInput placeholder="Search" aria-label="Search the list" />
    </cw-input-group>`;
}

/**
 * Function CREATE
 *
 * @description
 * Builds the overflow control and pinned creation button for a given size.
 *
 * @param {'default' | 'sm'} size - Size of the creation button.
 * @returns {string} Markup for the overflow and creation controls.
 */
const CREATE: (size: 'default' | 'sm') => string = (size: 'default' | 'sm'): string => `
  <cw-toolbar-overflow />
  <button cwButton size="${size}" cwToolbarItem pinned><ng-icon name="phosphorPlusBold" /> Create a task</button>`;

/** Default size, 32 px: a group, a separator, the active view, the search and the primary action. */
export const Default: Story = {
  render: () => ({
    props: { view: 'list' },
    template: `
      <cw-toolbar ariaLabel="List view">
        ${bar('default', 'w-56')}
        ${CREATE('default')}
      </cw-toolbar>`,
  }),
};

/** Size `sm`, 28 px for every control: the task panel and the dashboard widgets. */
export const Small: Story = {
  render: () => ({
    props: { view: 'list' },
    template: `
      <cw-toolbar ariaLabel="Task panel" size="sm">
        ${bar('sm', 'w-44')}
        ${CREATE('sm')}
      </cw-toolbar>`,
  }),
};

/** A disabled control: 50 % opacity, skipped by the arrows. */
export const Disabled: Story = {
  render: () => ({
    template: `
      <cw-toolbar ariaLabel="Board view">
        <cw-toolbar-group ariaLabel="Display">
          <button cwButton variant="outline" cwToolbarItem pinned><ng-icon name="phosphorFunnelSimpleBold" /> Filter</button>
          <button cwButton variant="outline" cwToolbarItem><ng-icon name="phosphorSortAscendingBold" /> Sort</button>
          <button cwButton variant="outline" cwToolbarItem disabled><ng-icon name="phosphorSquaresFourBold" /> Columns</button>
        </cw-toolbar-group>
        <cw-toolbar-spacer />
        ${CREATE('default')}
      </cw-toolbar>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    scope.getByRole('button', { name: 'Sort' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(scope.getByRole('button', { name: 'Create a task' })).toHaveFocus();
  },
};

/** Narrow width (500 px): Group, Export and the search go into “More”; Filter and Create a task
 *  are pinned. The menu opens aligned on the button's right edge. */
export const Overflow: Story = {
  render: () => ({
    props: { view: 'list', count: 0 },
    template: `
      <cw-toolbar ariaLabel="List view, narrow" class="w-[500px]" (overflowChange)="count = $event">
        <cw-toolbar-group ariaLabel="Display">
          <button cwButton variant="outline" cwToolbarItem pinned><ng-icon name="phosphorFunnelSimpleBold" /> Filter</button>
          <button cwButton variant="outline" cwToolbarItem overflowIcon="phosphorSortAscendingBold"><ng-icon name="phosphorSortAscendingBold" /> Sort</button>
          <button cwButton variant="outline" cwToolbarItem overflowIcon="phosphorSquaresFourBold"><ng-icon name="phosphorSquaresFourBold" /> Group</button>
        </cw-toolbar-group>
        <cw-toolbar-separator />
        <cw-toggle-group ariaLabel="View" [(value)]="view">
          <button cwToggleGroupItem value="list" aria-label="List"><ng-icon name="phosphorListBulletsBold" /></button>
          <button cwToggleGroupItem value="board" aria-label="Board"><ng-icon name="phosphorKanbanBold" /></button>
          <button cwToggleGroupItem value="calendar" aria-label="Calendar"><ng-icon name="phosphorCalendarBlankBold" /></button>
        </cw-toggle-group>
        <cw-toolbar-spacer />
        <button cwButton variant="outline" cwToolbarItem overflowIcon="phosphorMagnifyingGlassBold"><ng-icon name="phosphorMagnifyingGlassBold" /> Search</button>
        <button cwButton variant="outline" cwToolbarItem overflowIcon="phosphorDownloadSimpleBold" overflowLabel="Export as CSV"><ng-icon name="phosphorDownloadSimpleBold" /> Export</button>
        ${CREATE('default')}
      </cw-toolbar>
      <p class="text-xs text-muted-foreground">{{ count }} item(s) in “More”</p>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole(role: string, options?: { name?: string }): HTMLElement;
      findByRole(role: string, options?: { name?: string }): Promise<HTMLElement>;
    } = within(light(canvasElement));
    const more: HTMLElement = await scope.findByRole('button', { name: 'More options' });
    await waitFor(() => expect(more).toBeVisible());
    await expect(scope.getByRole('toolbar')).toHaveAttribute('data-overflowing');
    await expect(scope.getByRole('button', { name: 'Filter' })).toBeVisible();

    await userEvent.click(more);
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    const menu: HTMLElement = await within(document.body).findByRole('menu', {
      name: 'More options',
    });
    await expect(within(menu).getByRole('menuitem', { name: 'Export as CSV' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await expect(more).toHaveFocus();
  },
};

/** `wrap`: the controls wrap onto new rows instead of moving into “More” (mockup `App.dc.html`,
 *  the list view row, `flex-wrap`); a group wider than the bar wraps its own controls. */
export const Wrap: Story = {
  render: () => ({
    template: `
      <cw-toolbar ariaLabel="List view, on two rows" wrap class="w-[240px]">
        <cw-toolbar-group ariaLabel="Display">
          <button cwButton variant="outline" cwToolbarItem><ng-icon name="phosphorFunnelSimpleBold" /> Filter</button>
          <button cwButton variant="outline" cwToolbarItem><ng-icon name="phosphorSortAscendingBold" /> Sort</button>
          <button cwButton variant="outline" cwToolbarItem><ng-icon name="phosphorSquaresFourBold" /> Group</button>
        </cw-toolbar-group>
        <button cwButton variant="outline" cwToolbarItem><ng-icon name="phosphorDownloadSimpleBold" /> Export</button>
      </cw-toolbar>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    await expect(within(scope).getByRole('toolbar')).not.toHaveAttribute('data-overflowing');
    await expect(within(scope).getByRole('button', { name: 'Export' })).toBeVisible();
    await expect(within(scope).queryByRole('button', { name: 'More options' })).toBeNull();
    // The group, wider than the bar, wraps inside it instead of running off its edge.
    const bar: DOMRect = within(scope).getByRole('toolbar').getBoundingClientRect();
    const group: DOMRect = within(scope)
      .getByRole('group', { name: 'Display' })
      .getBoundingClientRect();
    await expect(group.right).toBeLessThanOrEqual(bar.right + 0.5);
  },
};

/** Keyboard: one Tab stop for the buttons, ← → in a loop, Home and End; the view switch keeps
 *  its own stop and its own arrows. */
export const Keyboard: Story = {
  render: () => ({
    props: { view: 'list' },
    template: `
      <cw-toolbar ariaLabel="List view">
        <cw-toolbar-group ariaLabel="Display">
          <button cwButton variant="outline" cwToolbarItem pinned><ng-icon name="phosphorFunnelSimpleBold" /> Filter</button>
          <button cwButton variant="outline" cwToolbarItem><ng-icon name="phosphorSortAscendingBold" /> Sort</button>
        </cw-toolbar-group>
        <cw-toolbar-separator />
        <cw-toggle-group ariaLabel="View" [(value)]="view">
          <button cwToggleGroupItem value="list" aria-label="List"><ng-icon name="phosphorListBulletsBold" /></button>
          <button cwToggleGroupItem value="board" aria-label="Board"><ng-icon name="phosphorKanbanBold" /></button>
        </cw-toggle-group>
        <cw-toolbar-spacer />
        ${CREATE('default')}
      </cw-toolbar>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const filter: HTMLElement = scope.getByRole('button', { name: 'Filter' });
    const create: HTMLElement = scope.getByRole('button', { name: 'Create a task' });
    filter.focus();

    await userEvent.keyboard('{ArrowRight}');
    await expect(scope.getByRole('button', { name: 'Sort' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(create).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(filter).toHaveFocus();
    await expect(create).toHaveAttribute('tabindex', '-1');
    await expect(filter).toHaveAttribute('tabindex', '0');

    await userEvent.tab();
    await expect(scope.getByRole('radio', { name: 'List' })).toHaveFocus();
  },
};
