import { CwAvatar, CwAvatarGroup } from '@cadenway/ui/components/avatar';
import { CwButton } from '@cadenway/ui/components/button';
import { CwTab, CwTabs, CwTabsList } from '@cadenway/ui/components/tabs';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorCalendarBlankBold,
  phosphorCaretRightBold,
  phosphorChartBarHorizontalBold,
  phosphorDotsThreeBold,
  phosphorKanbanBold,
  phosphorListBulletsBold,
  phosphorPlusBold,
  phosphorPulseBold,
  phosphorUserPlusBold,
  phosphorUsersBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  phosphorCalendarBlankFill,
  phosphorChartBarHorizontalFill,
  phosphorKanbanFill,
  phosphorListBulletsFill,
  phosphorPulseFill,
} from '@ng-icons/phosphor-icons/fill';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwPageHeaderActions } from './page-header-actions/page-header-actions.component';
import { CwPageHeader } from './page-header.component';
import { CwPageHeaderDescription } from './page-header-description/page-header-description.component';
import { CwPageHeaderFavorite } from './page-header-favorite/page-header-favorite.component';
import { CwPageHeaderTabs } from './page-header-tabs/page-header-tabs.component';
import { CwPageHeaderTitle } from './page-header-title/page-header-title.component';

/**
 * Constant meta
 *
 * @description
 * Page Header, every variant of its sheet in the Design System artifact; each story renders in the
 * light and the dark theme (`.storybook/preview.ts`). Copy from the sheet (“Sprint 14”) and the
 * mockup's list header (`App.dc.html`). The breadcrumb is plain markup with the Breadcrumb preview's
 * classes; landmark names carry the theme so that the two copies stay distinct.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/PageHeader',
  decorators: [
    moduleMetadata({
      imports: [
        CwPageHeader,
        CwPageHeaderTitle,
        CwPageHeaderFavorite,
        CwPageHeaderDescription,
        CwPageHeaderActions,
        CwPageHeaderTabs,
        CwTabs,
        CwTabsList,
        CwTab,
        CwButton,
        CwAvatar,
        CwAvatarGroup,
        NgIcon,
      ],
    }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorCalendarBlankBold,
          phosphorCalendarBlankFill,
          phosphorCaretRightBold,
          phosphorChartBarHorizontalBold,
          phosphorChartBarHorizontalFill,
          phosphorDotsThreeBold,
          phosphorKanbanBold,
          phosphorKanbanFill,
          phosphorListBulletsBold,
          phosphorListBulletsFill,
          phosphorPlusBold,
          phosphorPulseBold,
          phosphorPulseFill,
          phosphorUserPlusBold,
          phosphorUsersBold,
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
 * Storybook configuration used for page-header examples and interactions.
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

/**
 * Function breadcrumb
 *
 * @description
 * Builds the mockup breadcrumb markup used in page-header examples with a theme-specific name.
 *
 * @param {'xs' | 'sm'} size - Text size for the breadcrumb trail.
 *
 * @returns {string} Angular template markup for the breadcrumb.
 */
function breadcrumb(size: 'xs' | 'sm'): string {
  const text: string = size === 'xs' ? 'text-xs' : 'text-sm';
  return `
    <nav cwBreadcrumb [attr.aria-label]="cwTheme === 'light' ? 'Breadcrumb' : 'Breadcrumb, dark theme'">
      <ol class="flex items-center gap-1 ${text} text-muted-foreground">
        <li class="flex items-center gap-1"><a href="#produit" class="rounded-sm transition-colors outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">Product</a></li>
        <li class="flex items-center gap-1"><ng-icon name="phosphorCaretRightBold" aria-hidden="true" class="shrink-0 [--ng-icon__size:0.75rem]" /><a href="#sprints" class="rounded-sm transition-colors outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">Sprints</a></li>
      </ol>
    </nav>`;
}

/**
 * Constant MEMBERS
 *
 * @description
 * Avatar-group markup representing the four sprint members in the header examples.
 *
 * @type {string}
 */
const MEMBERS: string = `
  <cw-avatar-group ariaLabel="4 members on this sprint">
    <cw-avatar name="Léa Martin" />
    <cw-avatar name="Karim Benali" />
    <cw-avatar name="Inès Duval" />
    <cw-avatar name="Samuel Roux" />
  </cw-avatar-group>`;

/**
 * Constant VIEW_TABS
 *
 * @description
 * Mockup list-view tab markup with active fill icons and an action to add a view.
 *
 * @type {string}
 */
const VIEW_TABS: string = `
  <cw-page-header-tabs>
    <cw-tabs [(value)]="view">
      <cw-tabs-list ariaLabel="Views">
        <button cwTab value="liste" #liste="cwTab">
          <ng-icon [name]="liste.isActive() ? 'phosphorListBulletsFill' : 'phosphorListBulletsBold'" />List</button>
        <button cwTab value="tableau" #tableau="cwTab">
          <ng-icon [name]="tableau.isActive() ? 'phosphorKanbanFill' : 'phosphorKanbanBold'" />Board</button>
        <button cwTab value="calendrier" #calendrier="cwTab">
          <ng-icon [name]="calendrier.isActive() ? 'phosphorCalendarBlankFill' : 'phosphorCalendarBlankBold'" />Calendar</button>
        <button cwTab value="gantt" #gantt="cwTab">
          <ng-icon [name]="gantt.isActive() ? 'phosphorChartBarHorizontalFill' : 'phosphorChartBarHorizontalBold'" />Gantt</button>
      </cw-tabs-list>
    </cw-tabs>
    <button cwButton variant="ghost" size="xs"><ng-icon name="phosphorPlusBold" />View</button>
  </cw-page-header-tabs>`;

/** Default: breadcrumb, title, favorite on, summary, people, actions, then the view tabs. */
export const Default: Story = {
  render: () => ({
    props: { favorite: true, view: 'liste' },
    template: `
      <cw-page-header class="w-full">
        ${breadcrumb('xs')}
        <cw-page-header-title>Sprint 14</cw-page-header-title>
        <cw-page-header-favorite [(favorite)]="favorite" />
        <cw-page-header-description>Nov 12 – 26 · 18 open tasks · 68% done</cw-page-header-description>
        <cw-page-header-actions>
          ${MEMBERS}
          <button cwButton variant="outline"><ng-icon name="phosphorUsersBold" />Share</button>
          <button cwButton><ng-icon name="phosphorPlusBold" />Create task</button>
          <button cwButton variant="ghost" size="icon" aria-label="Sprint actions"><ng-icon name="phosphorDotsThreeBold" /></button>
        </cw-page-header-actions>
        ${VIEW_TABS}
      </cw-page-header>`,
  }),
};

/** The mockup's view header: the list name, the view tabs and the create-task button. */
export const ListView: Story = {
  render: () => ({
    props: { favorite: false, view: 'tableau' },
    template: `
      <cw-page-header class="w-full">
        <cw-page-header-title>Sprint 14</cw-page-header-title>
        <cw-page-header-favorite [(favorite)]="favorite" />
        <cw-page-header-description>Nov 12 – 26 · 18 open tasks · 68% done</cw-page-header-description>
        <cw-page-header-actions>
          <button cwButton><ng-icon name="phosphorPlusBold" />Create task</button>
        </cw-page-header-actions>
        ${VIEW_TABS}
      </cw-page-header>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const views: HTMLElement = scope.getByRole('tablist', { name: 'Views' });
    const board: HTMLElement = within(views).getByRole('tab', { name: 'Board' });
    await expect(board).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(within(views).getByRole('tab', { name: 'Calendar' }));
    await expect(within(views).getByRole('tab', { name: 'Calendar' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await userEvent.keyboard('{ArrowLeft}');
    await expect(board).toHaveFocus();
    await expect(board).toHaveAttribute('aria-selected', 'true');
  },
};

/** Routed views: the tabs are links in a “Views” navigation, the active one the current page. */
export const RoutedViews: Story = {
  render: () => ({
    props: {
      route: 'liste',
      go(event: Event, route: string) {
        // Stands for `routerLink` and `routerLinkActive`: the story has no router.
        event.preventDefault();
        (this as { route: string }).route = route;
      },
    },
    template: `
      <cw-page-header class="w-full">
        <cw-page-header-title>Sprint 14</cw-page-header-title>
        <cw-page-header-actions>
          <button cwButton><ng-icon name="phosphorPlusBold" />Create task</button>
        </cw-page-header-actions>
        <cw-page-header-tabs>
          <cw-tabs>
            <cw-tabs-list [ariaLabel]="cwTheme === 'light' ? 'Views' : 'Views, dark theme'">
              <a cwTab value="liste" href="#liste" [active]="route === 'liste'" (click)="go($event, 'liste')">
                <ng-icon [name]="route === 'liste' ? 'phosphorListBulletsFill' : 'phosphorListBulletsBold'" />List</a>
              <a cwTab value="tableau" href="#tableau" [active]="route === 'tableau'" (click)="go($event, 'tableau')">
                <ng-icon [name]="route === 'tableau' ? 'phosphorKanbanFill' : 'phosphorKanbanBold'" />Board</a>
              <a cwTab value="activite" href="#activite" [active]="route === 'activite'" (click)="go($event, 'activite')">
                <ng-icon [name]="route === 'activite' ? 'phosphorPulseFill' : 'phosphorPulseBold'" />Activity</a>
            </cw-tabs-list>
          </cw-tabs>
        </cw-page-header-tabs>
      </cw-page-header>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const nav: HTMLElement = scope.getByRole('navigation', { name: 'Views' });
    await expect(within(nav).getByRole('link', { name: 'List' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await userEvent.click(within(nav).getByRole('link', { name: 'Activity' }));
    await expect(within(nav).getByRole('link', { name: 'Activity' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  },
};

/** Default without tabs: settings, a fixed title and one action; the header draws its rule. */
export const WithoutTabs: Story = {
  render: () => ({
    template: `
      <cw-page-header class="w-full">
        <nav cwBreadcrumb [attr.aria-label]="cwTheme === 'light' ? 'Breadcrumb' : 'Breadcrumb, dark theme'">
          <ol class="flex items-center gap-1 text-xs text-muted-foreground">
            <li class="flex items-center gap-1"><a href="#reglages" class="rounded-sm transition-colors outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">Settings</a></li>
          </ol>
        </nav>
        <cw-page-header-title>Members</cw-page-header-title>
        <cw-page-header-description>4 members · 2 pending invitations</cw-page-header-description>
        <cw-page-header-actions>
          <button cwButton><ng-icon name="phosphorUserPlusBold" />Invite</button>
        </cw-page-header-actions>
      </cw-page-header>`,
  }),
};

/** Compact: one 44 px row, breadcrumb › title, favorite, `sm` actions. */
export const Compact: Story = {
  render: () => ({
    props: { favorite: false },
    template: `
      <cw-page-header size="compact" class="w-full">
        ${breadcrumb('sm')}
        <cw-page-header-title>Sprint 14</cw-page-header-title>
        <cw-page-header-favorite [(favorite)]="favorite" />
        <cw-page-header-actions>
          <button cwButton variant="outline" size="sm"><ng-icon name="phosphorUsersBold" />Share</button>
          <button cwButton size="sm"><ng-icon name="phosphorPlusBold" />Create task</button>
          <button cwButton variant="ghost" size="icon-sm" aria-label="Sprint actions"><ng-icon name="phosphorDotsThreeBold" /></button>
        </cw-page-header-actions>
      </cw-page-header>`,
  }),
};

/** Compact with views: title, a vertical separator, the `bar` tabs over the row's full height. */
export const CompactWithViews: Story = {
  render: () => ({
    props: { favorite: true, view: 'tableau' },
    template: `
      <cw-page-header size="compact" class="w-full">
        <cw-page-header-title>
          <ng-icon name="phosphorKanbanBold" aria-hidden="true" class="[--ng-icon__color:var(--muted-foreground)] [--ng-icon__size:1rem]" />Sprint 14
        </cw-page-header-title>
        <cw-page-header-favorite [(favorite)]="favorite" />
        <cw-page-header-actions>
          <button cwButton size="sm"><ng-icon name="phosphorPlusBold" />Create task</button>
        </cw-page-header-actions>
        <cw-page-header-tabs>
          <cw-tabs [(value)]="view">
            <cw-tabs-list ariaLabel="Views">
              <button cwTab value="liste" #liste="cwTab">
                <ng-icon [name]="liste.isActive() ? 'phosphorListBulletsFill' : 'phosphorListBulletsBold'" />List</button>
              <button cwTab value="tableau" #tableau="cwTab">
                <ng-icon [name]="tableau.isActive() ? 'phosphorKanbanFill' : 'phosphorKanbanBold'" />Board</button>
              <button cwTab value="calendrier" #calendrier="cwTab">
                <ng-icon [name]="calendrier.isActive() ? 'phosphorCalendarBlankFill' : 'phosphorCalendarBlankBold'" />Calendar</button>
            </cw-tabs-list>
          </cw-tabs>
        </cw-page-header-tabs>
      </cw-page-header>`,
  }),
};

/** Favorite: Enter and click flip `aria-pressed`; the name stays “Favorite”. */
export const Favorite: Story = {
  render: () => ({
    props: { favorite: false },
    template: `
      <cw-page-header class="w-full">
        <cw-page-header-title>Sprint 14</cw-page-header-title>
        <cw-page-header-favorite [(favorite)]="favorite" />
      </cw-page-header>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const star: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Favorite',
    });
    await expect(star).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(star);
    await expect(star).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{Enter}');
    await expect(star).toHaveAttribute('aria-pressed', 'false');
  },
};
