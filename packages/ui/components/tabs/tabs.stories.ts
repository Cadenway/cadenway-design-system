import { CwButton } from '@cadenway/ui/components/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorBellBold,
  phosphorCalendarBlankBold,
  phosphorChartBarHorizontalBold,
  phosphorChatCircleBold,
  phosphorFunnelSimpleBold,
  phosphorKanbanBold,
  phosphorListBulletsBold,
  phosphorListChecksBold,
  phosphorPlugsConnectedBold,
  phosphorPulseBold,
  phosphorShieldCheckBold,
  phosphorTextAlignLeftBold,
  phosphorTimerBold,
  phosphorUserCircleBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  phosphorBellFill,
  phosphorCalendarBlankFill,
  phosphorChartBarHorizontalFill,
  phosphorChatCircleFill,
  phosphorKanbanFill,
  phosphorListBulletsFill,
  phosphorListChecksFill,
  phosphorPlugsConnectedFill,
  phosphorPulseFill,
  phosphorShieldCheckFill,
  phosphorTextAlignLeftFill,
  phosphorTimerFill,
  phosphorUserCircleFill,
} from '@ng-icons/phosphor-icons/fill';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwTab } from './tab/tab.component';
import { CwTabPanel } from './tab-panel/tab-panel.component';
import { CwTabs } from './tabs.component';
import { CwTabsList } from './tabs-list/tabs-list.component';

/**
 * Constant meta
 *
 * @description
 * Tabs, every state of its sheet in the Design System artifact; each story renders in the light and
 * the dark theme (`.storybook/preview.ts`). Copy from the mockup (`App.dc.html`: view tabs, task
 * sections, settings). The active tab's icon swaps to its Fill glyph through `#tab="cwTab"`.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Tabs',
  decorators: [
    moduleMetadata({ imports: [CwTabs, CwTabsList, CwTab, CwTabPanel, CwButton, NgIcon] }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorBellBold,
          phosphorBellFill,
          phosphorCalendarBlankBold,
          phosphorCalendarBlankFill,
          phosphorChartBarHorizontalBold,
          phosphorChartBarHorizontalFill,
          phosphorChatCircleBold,
          phosphorChatCircleFill,
          phosphorFunnelSimpleBold,
          phosphorKanbanBold,
          phosphorKanbanFill,
          phosphorListBulletsBold,
          phosphorListBulletsFill,
          phosphorListChecksBold,
          phosphorListChecksFill,
          phosphorPlugsConnectedBold,
          phosphorPlugsConnectedFill,
          phosphorPulseBold,
          phosphorPulseFill,
          phosphorShieldCheckBold,
          phosphorShieldCheckFill,
          phosphorTextAlignLeftBold,
          phosphorTextAlignLeftFill,
          phosphorTimerBold,
          phosphorTimerFill,
          phosphorUserCircleBold,
          phosphorUserCircleFill,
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
 * Storybook story configuration for tab examples.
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

/* The counter is read after the label (“Board, 4”); the browser puts a space around the hidden
   comma, since the tab's children are flex items. */
/**
 * Constant COUNTED_BOARD
 *
 * @description
 * Accessible board-tab name including its counter.
 *
 * @type {RegExp}
 */
const COUNTED_BOARD: RegExp = /^Board\s*,\s*4$/;

/**
 * Constant VIEW_TABS
 *
 * @description
 * Shared view-tab markup for keyboard interaction examples.
 *
 * @type {string}
 */
const VIEW_TABS: string = `
  <cw-tabs-list ariaLabel="List views">
    <button cwTab value="list" #list="cwTab">
      <ng-icon [name]="list.isActive() ? 'phosphorListBulletsFill' : 'phosphorListBulletsBold'" />List</button>
    <button cwTab value="board" [count]="4" #board="cwTab">
      <ng-icon [name]="board.isActive() ? 'phosphorKanbanFill' : 'phosphorKanbanBold'" />Board</button>
    <button cwTab value="calendar" #calendar="cwTab">
      <ng-icon [name]="calendar.isActive() ? 'phosphorCalendarBlankFill' : 'phosphorCalendarBlankBold'" />Calendar</button>
    <button cwTab value="gantt" disabled>
      <ng-icon name="phosphorChartBarHorizontalBold" />Gantt</button>
  </cw-tabs-list>`;

/** `segmented`, the default, 32 px: icons, a counter, a disabled tab. */
export const Segmented: Story = {
  render: () => ({
    props: { view: 'list' },
    template: `<cw-tabs [(value)]="view">${VIEW_TABS}</cw-tabs>`,
  }),
};

/** `segmented` `sm`, 28 px: the calendar's period switch, words only. */
export const SegmentedSmall: Story = {
  render: () => ({
    props: { period: 'week' },
    template: `
      <cw-tabs size="sm" [(value)]="period">
        <cw-tabs-list ariaLabel="Period">
          <button cwTab value="day">Day</button>
          <button cwTab value="week">Week</button>
          <button cwTab value="month">Month</button>
        </cw-tabs-list>
      </cw-tabs>`,
  }),
};

/** In a toolbar: icon-only tabs, named by `aria-label`, aligned on the 32 px buttons. */
export const InToolbar: Story = {
  render: () => ({
    props: { view: 'list' },
    template: `
      <div class="flex items-center gap-2">
        <button cwButton variant="outline"><ng-icon name="phosphorFunnelSimpleBold" />Filter</button>
        <cw-tabs [(value)]="view">
          <cw-tabs-list ariaLabel="View">
            <button cwTab value="list" aria-label="List" #list="cwTab">
              <ng-icon [name]="list.isActive() ? 'phosphorListBulletsFill' : 'phosphorListBulletsBold'" />
            </button>
            <button cwTab value="board" aria-label="Board" #board="cwTab">
              <ng-icon [name]="board.isActive() ? 'phosphorKanbanFill' : 'phosphorKanbanBold'" />
            </button>
            <button cwTab value="calendar" aria-label="Calendar" #calendar="cwTab">
              <ng-icon [name]="calendar.isActive() ? 'phosphorCalendarBlankFill' : 'phosphorCalendarBlankBold'" />
            </button>
          </cw-tabs-list>
        </cw-tabs>
      </div>`,
  }),
};

/** `bar`, 36 px: the sections of a task, counters (the comments one read as “12 comments”
 *  through `countLabel`), a disabled tab and the panels. */
export const Bar: Story = {
  render: () => ({
    props: { section: 'details' },
    template: `
      <cw-tabs variant="bar" class="w-full max-w-xl" [(value)]="section">
        <cw-tabs-list ariaLabel="Task sections">
          <button cwTab value="details" #details="cwTab">
            <ng-icon [name]="details.isActive() ? 'phosphorTextAlignLeftFill' : 'phosphorTextAlignLeftBold'" />Details</button>
          <button cwTab value="subtasks" [count]="5" #subtasks="cwTab">
            <ng-icon [name]="subtasks.isActive() ? 'phosphorListChecksFill' : 'phosphorListChecksBold'" />Subtasks</button>
          <button cwTab value="comments" [count]="12" countLabel="12 comments" #comments="cwTab">
            <ng-icon [name]="comments.isActive() ? 'phosphorChatCircleFill' : 'phosphorChatCircleBold'" />Comments</button>
          <button cwTab value="activity" #activity="cwTab">
            <ng-icon [name]="activity.isActive() ? 'phosphorPulseFill' : 'phosphorPulseBold'" />Activity</button>
          <button cwTab value="time" disabled>
            <ng-icon name="phosphorTimerBold" />Time spent</button>
        </cw-tabs-list>
        <cw-tab-panel value="details" class="text-sm text-muted-foreground">The CSV export drops accents from column names.</cw-tab-panel>
        <cw-tab-panel value="subtasks" class="text-sm">5 subtasks</cw-tab-panel>
        <cw-tab-panel value="comments" class="text-sm">12 comments</cw-tab-panel>
        <cw-tab-panel value="activity" class="text-sm">Task activity</cw-tab-panel>
        <cw-tab-panel value="time" class="text-sm">Time spent</cw-tab-panel>
      </cw-tabs>`,
  }),
};

/** `bar` `sm`, 28 px: words only. */
export const BarSmall: Story = {
  render: () => ({
    props: { view: 'list' },
    template: `
      <cw-tabs variant="bar" size="sm" class="w-full max-w-md" [(value)]="view">
        <cw-tabs-list ariaLabel="Views">
          <button cwTab value="list">List</button>
          <button cwTab value="board">Board</button>
          <button cwTab value="calendar">Calendar</button>
          <button cwTab value="activity">Activity</button>
        </cw-tabs-list>
      </cw-tabs>`,
  }),
};

/** `bar` vertical: the settings pages, a counter pushed to the end, a disabled page. */
export const Vertical: Story = {
  render: () => ({
    props: { page: 'notifications' },
    template: `
      <cw-tabs variant="bar" orientation="vertical" class="w-full" [(value)]="page">
        <cw-tabs-list ariaLabel="Settings">
          <button cwTab value="profile" #profile="cwTab">
            <ng-icon [name]="profile.isActive() ? 'phosphorUserCircleFill' : 'phosphorUserCircleBold'" />Profile</button>
          <button cwTab value="notifications" [count]="3" #notifications="cwTab">
            <ng-icon [name]="notifications.isActive() ? 'phosphorBellFill' : 'phosphorBellBold'" />Notifications</button>
          <button cwTab value="security" #security="cwTab">
            <ng-icon [name]="security.isActive() ? 'phosphorShieldCheckFill' : 'phosphorShieldCheckBold'" />Security</button>
          <button cwTab value="integrations" disabled>
            <ng-icon name="phosphorPlugsConnectedBold" />Integrations</button>
        </cw-tabs-list>
        <cw-tab-panel value="profile" class="text-sm">Profile</cw-tab-panel>
        <cw-tab-panel value="notifications" class="text-sm">Task assigned to me</cw-tab-panel>
        <cw-tab-panel value="security" class="text-sm">Security</cw-tab-panel>
        <cw-tab-panel value="integrations" class="text-sm">Integrations</cw-tab-panel>
      </cw-tabs>`,
  }),
};

/* Baselines are read from the glyph boxes: a text Range's rectangle is the font's content area, so
   its bottom minus the font's descent (canvas `fontBoundingBoxDescent` for the same computed font)
   is the baseline, whatever the line-height or the flex alignment around it. */
/**
 * Function textBaseline
 *
 * @description
 * Measures the baseline of a text node in viewport pixels.
 *
 * @param {Text} text - Rendered text node.
 *
 * @returns {number} Baseline position from the top of the viewport.
 */
function textBaseline(text: Text): number {
  const range: Range = document.createRange();
  range.selectNodeContents(text);
  const box: DOMRect | null = range.getClientRects().item(0);
  const parent: HTMLElement | null = text.parentElement;
  const context: CanvasRenderingContext2D | null = document
    .createElement('canvas')
    .getContext('2d');
  if (!box || !parent || !context) throw new Error('Text not rendered');
  const style: CSSStyleDeclaration = getComputedStyle(parent);
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  return box.bottom - context.measureText(text.data.trim()).fontBoundingBoxDescent;
}

/**
 * Function visibleTexts
 *
 * @description
 * Lists the non-blank text nodes of a tab that are painted, leaving out its visually hidden parts.
 *
 * @param {HTMLElement} tab - Tab to read.
 *
 * @returns {Text[]} Painted text nodes, in document order.
 */
function visibleTexts(tab: HTMLElement): Text[] {
  const walker: TreeWalker = document.createTreeWalker(tab, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  for (let node: Node | null = walker.nextNode(); node; node = walker.nextNode()) {
    const text: Text = node as Text;
    const parent: HTMLElement | null = text.parentElement;
    if (!text.data.trim() || !parent || parent.getBoundingClientRect().width <= 1) continue;
    texts.push(text);
  }
  return texts;
}

/**
 * Function centreOffset
 *
 * @description
 * Measures how far a leading visual sits from the vertical centre of its tab's content box.
 *
 * @param {Element} visual - Icon or dot projected in the tab.
 * @param {HTMLElement} tab - Tab containing it.
 *
 * @returns {number} Absolute offset in pixels.
 */
function centreOffset(visual: Element, tab: HTMLElement): number {
  const style: CSSStyleDeclaration = getComputedStyle(tab);
  const box: DOMRect = tab.getBoundingClientRect();
  const top: number = box.top + parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop);
  const bottom: number =
    box.bottom - parseFloat(style.borderBottomWidth) - parseFloat(style.paddingBottom);
  const own: DOMRect = visual.getBoundingClientRect();
  return Math.abs((own.top + own.bottom) / 2 - (top + bottom) / 2);
}

/**
 * The counter shares its label's baseline in a `segmented` list (organization members, “All 1”),
 * with words only, a leading icon or a presence dot; the icon and the dot stay centred. A `bar`
 * pill stays centred on its tab.
 */
export const CountBaseline: Story = {
  render: () => ({
    props: { presence: 'all', view: 'list', state: 'all', section: 'subtasks' },
    template: `
      <div class="flex flex-col items-start gap-3">
        <cw-tabs [(value)]="presence">
          <cw-tabs-list ariaLabel="Presence">
            <button cwTab value="all" [count]="1">All</button>
            <button cwTab value="online" [count]="1">Online</button>
            <button cwTab value="offline" [count]="0">Offline</button>
          </cw-tabs-list>
        </cw-tabs>
        <cw-tabs [(value)]="view">
          <cw-tabs-list ariaLabel="Views">
            <button cwTab value="list" [count]="12"><ng-icon name="phosphorListBulletsBold" />List</button>
            <button cwTab value="board" [count]="4"><ng-icon name="phosphorKanbanBold" />Board</button>
          </cw-tabs-list>
        </cw-tabs>
        <cw-tabs size="sm" [(value)]="state">
          <cw-tabs-list ariaLabel="Status">
            <button cwTab value="all" [count]="18" countLabel="18 members">All</button>
            <button cwTab value="online" [count]="3" countLabel="3 members">
              <span aria-hidden="true" class="size-2 shrink-0 rounded-full bg-jade"></span>Online</button>
            <button cwTab value="offline" [count]="15" countLabel="15 members">
              <span aria-hidden="true" class="size-2 shrink-0 rounded-full bg-muted-foreground"></span>Offline</button>
          </cw-tabs-list>
        </cw-tabs>
        <cw-tabs variant="bar" [(value)]="section">
          <cw-tabs-list ariaLabel="Sections">
            <button cwTab value="subtasks" [count]="5"><ng-icon name="phosphorListChecksBold" />Subtasks</button>
            <button cwTab value="comments" [count]="12">Comments</button>
          </cw-tabs-list>
        </cw-tabs>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await document.fonts.ready;
    const segmented: HTMLElement[] = [
      ...canvasElement.querySelectorAll<HTMLElement>(
        '[role="tablist"]:not([aria-label="Sections"]) [role="tab"]',
      ),
    ];
    // Eight segmented tabs in each theme.
    await expect(segmented).toHaveLength(16);
    for (const tab of segmented) {
      const texts: Text[] = visibleTexts(tab);
      const label: Text | undefined = texts.at(0);
      const count: Text | undefined = texts.at(1);
      if (!label || !count) throw new Error('Label or counter missing');
      await expect(Math.abs(textBaseline(label) - textBaseline(count))).toBeLessThanOrEqual(0.5);
      const visual: Element | null = tab.querySelector(
        ':scope > ng-icon, :scope > span[aria-hidden="true"]:empty',
      );
      if (visual) await expect(centreOffset(visual, tab)).toBeLessThanOrEqual(0.5);
    }

    const bars: HTMLElement[] = [
      ...canvasElement.querySelectorAll<HTMLElement>('[aria-label="Sections"] [role="tab"]'),
    ];
    await expect(bars).toHaveLength(4);
    for (const tab of bars) {
      const count: Text | undefined = visibleTexts(tab).at(1);
      let pill: HTMLElement | null | undefined = count?.parentElement;
      while (pill && pill.parentElement !== tab) pill = pill.parentElement;
      if (!pill) throw new Error('Pill missing');
      await expect(centreOffset(pill, tab)).toBeLessThanOrEqual(0.5);
      const icon: Element | null = tab.querySelector('ng-icon');
      if (icon) await expect(centreOffset(icon, tab)).toBeLessThanOrEqual(0.5);
    }
  },
};

/** Links: the routed views of a page are a navigation, the active link the current page. */
export const Links: Story = {
  render: () => ({
    props: {
      route: 'board',
      go(event: Event, route: string) {
        // Stands for `routerLink`: the story has no router, so it only moves the active link.
        event.preventDefault();
        (this as { route: string }).route = route;
      },
    },
    template: `
      <cw-tabs variant="bar" class="w-full max-w-md">
        <cw-tabs-list [ariaLabel]="cwTheme === 'light' ? 'Views' : 'Views, dark theme'">
          <a cwTab value="list" href="#list" [active]="route === 'list'" (click)="go($event, 'list')">List</a>
          <a cwTab value="board" href="#board" [active]="route === 'board'" (click)="go($event, 'board')">Board</a>
          <a cwTab value="calendar" href="#calendar" [active]="route === 'calendar'" (click)="go($event, 'calendar')">Calendar</a>
          <a cwTab value="gantt" href="#gantt" disabled>Gantt</a>
        </cw-tabs-list>
      </cw-tabs>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement } =
      within(light(canvasElement));
    const nav: HTMLElement = scope.getByRole('navigation', { name: 'Views' });
    const table: HTMLElement = within(nav).getByRole('link', { name: 'Board' });
    await expect(table).toHaveAttribute('aria-current', 'page');

    await userEvent.click(within(nav).getByRole('link', { name: 'List' }));
    await expect(within(nav).getByRole('link', { name: 'List' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await userEvent.keyboard('{ArrowRight}');
    await expect(table).toHaveFocus();
    await expect(table).toHaveAttribute('aria-current', 'page');
  },
};

/** Arrows move and activate, skip the disabled tab and wrap; Home and End reach the ends. */
export const Keyboard: Story = {
  render: () => ({
    props: { view: 'list' },
    template: `<cw-tabs [(value)]="view">${VIEW_TABS}</cw-tabs>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement } =
      within(light(canvasElement));
    const list: HTMLElement = scope.getByRole('tab', { name: 'List' });
    const calendar: HTMLElement = scope.getByRole('tab', { name: 'Calendar' });

    await userEvent.tab();
    await expect(list).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    const board: HTMLElement = scope.getByRole('tab', { name: COUNTED_BOARD });
    await expect(board).toHaveFocus();
    await expect(board).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{End}');
    await expect(calendar).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(list).toHaveFocus();
    await expect(list).toHaveAttribute('aria-selected', 'true');
  },
};

/** `activation="manual"`: the arrows only move the focus, Enter activates. */
export const ManualActivation: Story = {
  render: () => ({
    props: { view: 'list' },
    template: `<cw-tabs activation="manual" [(value)]="view">${VIEW_TABS}</cw-tabs>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement } =
      within(light(canvasElement));
    const list: HTMLElement = scope.getByRole('tab', { name: 'List' });
    const board: HTMLElement = scope.getByRole('tab', { name: COUNTED_BOARD });

    await userEvent.click(list);
    await userEvent.keyboard('{ArrowRight}');
    await expect(board).toHaveFocus();
    await expect(board).toHaveAttribute('aria-selected', 'false');
    await userEvent.keyboard('{Enter}');
    await expect(board).toHaveAttribute('aria-selected', 'true');
  },
};

/**
 * A saved view becomes a tab and the active one in the same change (mockup `App.dc.html`,
 * “Save view”): the new tab is selected and holds the Tab stop.
 */
export const CreatedActive: Story = {
  render: () => ({
    props: {
      view: 'list',
      views: [] as string[],
      save() {
        const story: { views: string[]; view: string } = this as { views: string[]; view: string };
        const name: string = `View ${String(story.views.length + 1)}`;
        story.views = [...story.views, name];
        story.view = name;
      },
    },
    template: `
      <div class="flex w-full max-w-xl items-end gap-2">
        <cw-tabs variant="bar" class="min-w-0 flex-1" [(value)]="view">
          <cw-tabs-list ariaLabel="List views">
            <button cwTab value="list">List</button>
            @for (saved of views; track saved) {
              <button cwTab [value]="saved">{{ saved }}</button>
            }
          </cw-tabs-list>
          <cw-tab-panel value="list">List</cw-tab-panel>
          @for (saved of views; track saved) {
            <cw-tab-panel [value]="saved">{{ saved }}</cw-tab-panel>
          }
        </cw-tabs>
        <button cwButton variant="ghost" size="sm" (click)="save()">Save view</button>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement } =
      within(light(canvasElement));
    await userEvent.click(scope.getByRole('button', { name: 'Save view' }));
    const created: HTMLElement = scope.getByRole('tab', { name: 'View 1' });
    await expect(created).toHaveAttribute('aria-selected', 'true');
    await expect(created).toHaveAttribute('tabindex', '0');
    await expect(scope.getByRole('tabpanel', { name: 'View 1' })).toBeVisible();
    await expect(scope.getByRole('tab', { name: 'List' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  },
};
