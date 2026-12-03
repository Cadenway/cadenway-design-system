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

/* The counter is read after the label (« Tableau, 4 »); the browser puts a space around the hidden
   comma, since the tab's children are flex items. */
/**
 * Constant COUNTED_BOARD
 *
 * @description
 * Accessible board-tab name including its counter.
 *
 * @type {RegExp}
 */
const COUNTED_BOARD: RegExp = /^Tableau\s*,\s*4$/;

/**
 * Constant VIEW_TABS
 *
 * @description
 * Shared view-tab markup for keyboard interaction examples.
 *
 * @type {string}
 */
const VIEW_TABS: string = `
  <cw-tabs-list ariaLabel="Vues de la liste">
    <button cwTab value="liste" #liste="cwTab">
      <ng-icon [name]="liste.isActive() ? 'phosphorListBulletsFill' : 'phosphorListBulletsBold'" />Liste</button>
    <button cwTab value="tableau" [count]="4" #tableau="cwTab">
      <ng-icon [name]="tableau.isActive() ? 'phosphorKanbanFill' : 'phosphorKanbanBold'" />Tableau</button>
    <button cwTab value="calendrier" #calendrier="cwTab">
      <ng-icon [name]="calendrier.isActive() ? 'phosphorCalendarBlankFill' : 'phosphorCalendarBlankBold'" />Calendrier</button>
    <button cwTab value="gantt" disabled>
      <ng-icon name="phosphorChartBarHorizontalBold" />Gantt</button>
  </cw-tabs-list>`;

/** `segmented`, the default, 32 px: icons, a counter, a disabled tab. */
export const Segmented: Story = {
  render: () => ({
    props: { view: 'liste' },
    template: `<cw-tabs [(value)]="view">${VIEW_TABS}</cw-tabs>`,
  }),
};

/** `segmented` `sm`, 28 px: the calendar's period switch, words only. */
export const SegmentedSmall: Story = {
  render: () => ({
    props: { period: 'semaine' },
    template: `
      <cw-tabs size="sm" [(value)]="period">
        <cw-tabs-list ariaLabel="Période">
          <button cwTab value="jour">Jour</button>
          <button cwTab value="semaine">Semaine</button>
          <button cwTab value="mois">Mois</button>
        </cw-tabs-list>
      </cw-tabs>`,
  }),
};

/** In a toolbar: icon-only tabs, named by `aria-label`, aligned on the 32 px buttons. */
export const InToolbar: Story = {
  render: () => ({
    props: { view: 'liste' },
    template: `
      <div class="flex items-center gap-2">
        <button cwButton variant="outline"><ng-icon name="phosphorFunnelSimpleBold" />Filtrer</button>
        <cw-tabs [(value)]="view">
          <cw-tabs-list ariaLabel="Vue">
            <button cwTab value="liste" aria-label="Liste" #liste="cwTab">
              <ng-icon [name]="liste.isActive() ? 'phosphorListBulletsFill' : 'phosphorListBulletsBold'" />
            </button>
            <button cwTab value="tableau" aria-label="Tableau" #tableau="cwTab">
              <ng-icon [name]="tableau.isActive() ? 'phosphorKanbanFill' : 'phosphorKanbanBold'" />
            </button>
            <button cwTab value="calendrier" aria-label="Calendrier" #calendrier="cwTab">
              <ng-icon [name]="calendrier.isActive() ? 'phosphorCalendarBlankFill' : 'phosphorCalendarBlankBold'" />
            </button>
          </cw-tabs-list>
        </cw-tabs>
      </div>`,
  }),
};

/** `bar`, 36 px: the sections of a task, counters (the comments one read as « 12 commentaires »
 *  through `countLabel`), a disabled tab and the panels. */
export const Bar: Story = {
  render: () => ({
    props: { section: 'details' },
    template: `
      <cw-tabs variant="bar" class="w-full max-w-xl" [(value)]="section">
        <cw-tabs-list ariaLabel="Sections de la tâche">
          <button cwTab value="details" #details="cwTab">
            <ng-icon [name]="details.isActive() ? 'phosphorTextAlignLeftFill' : 'phosphorTextAlignLeftBold'" />Détails</button>
          <button cwTab value="sous-taches" [count]="5" #subtasks="cwTab">
            <ng-icon [name]="subtasks.isActive() ? 'phosphorListChecksFill' : 'phosphorListChecksBold'" />Sous-tâches</button>
          <button cwTab value="commentaires" [count]="12" countLabel="12 commentaires" #comments="cwTab">
            <ng-icon [name]="comments.isActive() ? 'phosphorChatCircleFill' : 'phosphorChatCircleBold'" />Commentaires</button>
          <button cwTab value="activite" #activity="cwTab">
            <ng-icon [name]="activity.isActive() ? 'phosphorPulseFill' : 'phosphorPulseBold'" />Activité</button>
          <button cwTab value="temps" disabled>
            <ng-icon name="phosphorTimerBold" />Temps passé</button>
        </cw-tabs-list>
        <cw-tab-panel value="details" class="text-sm text-muted-foreground">L'export CSV perd les accents dans les noms de colonnes.</cw-tab-panel>
        <cw-tab-panel value="sous-taches" class="text-sm">5 sous-tâches</cw-tab-panel>
        <cw-tab-panel value="commentaires" class="text-sm">12 commentaires</cw-tab-panel>
        <cw-tab-panel value="activite" class="text-sm">Activité de la tâche</cw-tab-panel>
        <cw-tab-panel value="temps" class="text-sm">Temps passé</cw-tab-panel>
      </cw-tabs>`,
  }),
};

/** `bar` `sm`, 28 px: words only. */
export const BarSmall: Story = {
  render: () => ({
    props: { view: 'liste' },
    template: `
      <cw-tabs variant="bar" size="sm" class="w-full max-w-md" [(value)]="view">
        <cw-tabs-list ariaLabel="Vues">
          <button cwTab value="liste">Liste</button>
          <button cwTab value="tableau">Tableau</button>
          <button cwTab value="calendrier">Calendrier</button>
          <button cwTab value="activite">Activité</button>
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
        <cw-tabs-list ariaLabel="Réglages">
          <button cwTab value="profil" #profile="cwTab">
            <ng-icon [name]="profile.isActive() ? 'phosphorUserCircleFill' : 'phosphorUserCircleBold'" />Profil</button>
          <button cwTab value="notifications" [count]="3" #notifications="cwTab">
            <ng-icon [name]="notifications.isActive() ? 'phosphorBellFill' : 'phosphorBellBold'" />Notifications</button>
          <button cwTab value="securite" #security="cwTab">
            <ng-icon [name]="security.isActive() ? 'phosphorShieldCheckFill' : 'phosphorShieldCheckBold'" />Sécurité</button>
          <button cwTab value="integrations" disabled>
            <ng-icon name="phosphorPlugsConnectedBold" />Intégrations</button>
        </cw-tabs-list>
        <cw-tab-panel value="profil" class="text-sm">Profil</cw-tab-panel>
        <cw-tab-panel value="notifications" class="text-sm">Tâche assignée à moi</cw-tab-panel>
        <cw-tab-panel value="securite" class="text-sm">Sécurité</cw-tab-panel>
        <cw-tab-panel value="integrations" class="text-sm">Intégrations</cw-tab-panel>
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
 * The counter shares its label's baseline in a `segmented` list (organization members, « Tous 1 »),
 * with words only, a leading icon or a presence dot; the icon and the dot stay centred. A `bar`
 * pill stays centred on its tab.
 */
export const CountBaseline: Story = {
  render: () => ({
    props: { presence: 'tous', view: 'liste', state: 'tous', section: 'sous-taches' },
    template: `
      <div class="flex flex-col items-start gap-3">
        <cw-tabs [(value)]="presence">
          <cw-tabs-list ariaLabel="Présence">
            <button cwTab value="tous" [count]="1">Tous</button>
            <button cwTab value="en-ligne" [count]="1">En ligne</button>
            <button cwTab value="hors-ligne" [count]="0">Hors ligne</button>
          </cw-tabs-list>
        </cw-tabs>
        <cw-tabs [(value)]="view">
          <cw-tabs-list ariaLabel="Vues">
            <button cwTab value="liste" [count]="12"><ng-icon name="phosphorListBulletsBold" />Liste</button>
            <button cwTab value="tableau" [count]="4"><ng-icon name="phosphorKanbanBold" />Tableau</button>
          </cw-tabs-list>
        </cw-tabs>
        <cw-tabs size="sm" [(value)]="state">
          <cw-tabs-list ariaLabel="État">
            <button cwTab value="tous" [count]="18" countLabel="18 membres">Tous</button>
            <button cwTab value="en-ligne" [count]="3" countLabel="3 membres">
              <span aria-hidden="true" class="size-2 shrink-0 rounded-full bg-jade"></span>En ligne</button>
            <button cwTab value="hors-ligne" [count]="15" countLabel="15 membres">
              <span aria-hidden="true" class="size-2 shrink-0 rounded-full bg-muted-foreground"></span>Hors ligne</button>
          </cw-tabs-list>
        </cw-tabs>
        <cw-tabs variant="bar" [(value)]="section">
          <cw-tabs-list ariaLabel="Sections">
            <button cwTab value="sous-taches" [count]="5"><ng-icon name="phosphorListChecksBold" />Sous-tâches</button>
            <button cwTab value="commentaires" [count]="12">Commentaires</button>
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
      route: 'tableau',
      go(event: Event, route: string) {
        // Stands for `routerLink`: the story has no router, so it only moves the active link.
        event.preventDefault();
        (this as { route: string }).route = route;
      },
    },
    template: `
      <cw-tabs variant="bar" class="w-full max-w-md">
        <cw-tabs-list [ariaLabel]="cwTheme === 'light' ? 'Vues' : 'Vues, thème sombre'">
          <a cwTab value="liste" href="#liste" [active]="route === 'liste'" (click)="go($event, 'liste')">Liste</a>
          <a cwTab value="tableau" href="#tableau" [active]="route === 'tableau'" (click)="go($event, 'tableau')">Tableau</a>
          <a cwTab value="calendrier" href="#calendrier" [active]="route === 'calendrier'" (click)="go($event, 'calendrier')">Calendrier</a>
          <a cwTab value="gantt" href="#gantt" disabled>Gantt</a>
        </cw-tabs-list>
      </cw-tabs>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement } =
      within(light(canvasElement));
    const nav: HTMLElement = scope.getByRole('navigation', { name: 'Vues' });
    const table: HTMLElement = within(nav).getByRole('link', { name: 'Tableau' });
    await expect(table).toHaveAttribute('aria-current', 'page');

    await userEvent.click(within(nav).getByRole('link', { name: 'Liste' }));
    await expect(within(nav).getByRole('link', { name: 'Liste' })).toHaveAttribute(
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
    props: { view: 'liste' },
    template: `<cw-tabs [(value)]="view">${VIEW_TABS}</cw-tabs>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement } =
      within(light(canvasElement));
    const list: HTMLElement = scope.getByRole('tab', { name: 'Liste' });
    const calendar: HTMLElement = scope.getByRole('tab', { name: 'Calendrier' });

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
    props: { view: 'liste' },
    template: `<cw-tabs activation="manual" [(value)]="view">${VIEW_TABS}</cw-tabs>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement } =
      within(light(canvasElement));
    const list: HTMLElement = scope.getByRole('tab', { name: 'Liste' });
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
 * « Enregistrer la vue »): the new tab is selected and holds the Tab stop.
 */
export const CreatedActive: Story = {
  render: () => ({
    props: {
      view: 'liste',
      views: [] as string[],
      save() {
        const story: { views: string[]; view: string } = this as { views: string[]; view: string };
        const name: string = `Vue ${String(story.views.length + 1)}`;
        story.views = [...story.views, name];
        story.view = name;
      },
    },
    template: `
      <div class="flex w-full max-w-xl items-end gap-2">
        <cw-tabs variant="bar" class="min-w-0 flex-1" [(value)]="view">
          <cw-tabs-list ariaLabel="Vues de la liste">
            <button cwTab value="liste">Liste</button>
            @for (saved of views; track saved) {
              <button cwTab [value]="saved">{{ saved }}</button>
            }
          </cw-tabs-list>
          <cw-tab-panel value="liste">Liste</cw-tab-panel>
          @for (saved of views; track saved) {
            <cw-tab-panel [value]="saved">{{ saved }}</cw-tab-panel>
          }
        </cw-tabs>
        <button cwButton variant="ghost" size="sm" (click)="save()">Enregistrer la vue</button>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement } =
      within(light(canvasElement));
    await userEvent.click(scope.getByRole('button', { name: 'Enregistrer la vue' }));
    const created: HTMLElement = scope.getByRole('tab', { name: 'Vue 1' });
    await expect(created).toHaveAttribute('aria-selected', 'true');
    await expect(created).toHaveAttribute('tabindex', '0');
    await expect(scope.getByRole('tabpanel', { name: 'Vue 1' })).toBeVisible();
    await expect(scope.getByRole('tab', { name: 'Liste' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  },
};
