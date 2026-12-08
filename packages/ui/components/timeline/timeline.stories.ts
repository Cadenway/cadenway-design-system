import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwButton } from '@cadenway/ui/components/button';
import {
  CwEmpty,
  CwEmptyContent,
  CwEmptyDescription,
  CwEmptyHeader,
  CwEmptyMedia,
  CwEmptyTitle,
} from '@cadenway/ui/components/empty';
import { CwToggle } from '@cadenway/ui/components/toggle';
import { CwToggleGroup, CwToggleGroupItem } from '@cadenway/ui/components/toggle-group';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorChartBarHorizontalBold,
  phosphorFunnelSimpleBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwTimelineBarLabelDef } from './timeline-bar-label/timeline-bar-label.directive';
import { CwTimelineNameDef } from './timeline-name/timeline-name.directive';
import { CwTimelineToolbar } from './timeline-toolbar/timeline-toolbar.directive';
import { CwTimeline } from './timeline.component';
import type {
  CwDependency,
  CwMilestone,
  CwTimelineGroup,
  CwTimelineItem,
  CwTimelineItemChange,
} from './timeline.types';

/**
 * Constant meta
 *
 * @description
 * Timeline, every state of its sheet in the Design System artifact; each story renders in the light
 * and the dark theme (`.storybook/preview.ts`). Copy from the sheet preview and the Gantt of the
 * mockup (`App.dc.html`). The stories apply every `itemChange`, as a consumer does.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Timeline',
  decorators: [
    moduleMetadata({
      imports: [
        CwAvatar,
        CwTimeline,
        CwTimelineBarLabelDef,
        CwTimelineNameDef,
        CwTimelineToolbar,
        CwButton,
        CwToggle,
        CwToggleGroup,
        CwToggleGroupItem,
        CwEmpty,
        CwEmptyContent,
        CwEmptyDescription,
        CwEmptyHeader,
        CwEmptyMedia,
        CwEmptyTitle,
        NgIcon,
      ],
    }),
    applicationConfig({
      providers: [provideIcons({ phosphorChartBarHorizontalBold, phosphorFunnelSimpleBold })],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook story configuration for timeline examples.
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
 * Function dependencyEnds
 *
 * @description
 * Reads where a dependency line starts and ends on screen: the start of its first piece and the
 * end of its last, with the transforms that place them.
 *
 * @param {HTMLElement} grid - Timeline grid holding the dependency.
 * @param {string} key - Dependency key, `from>to`.
 *
 * @returns {{ start: DOMPoint; end: DOMPoint }} Screen coordinates of both ends.
 */
function dependencyEnds(grid: HTMLElement, key: string): { start: DOMPoint; end: DOMPoint } {
  const line: Element | null = grid.querySelector(`[data-dependency="${key}"]`);
  const first: Element | null | undefined = line?.firstElementChild;
  const last: Element | null | undefined = line?.lastElementChild;
  if (!(first instanceof SVGPathElement) || !(last instanceof SVGPathElement)) {
    throw new Error(`Missing pieces of the ${key} dependency`);
  }
  const firstMatrix: DOMMatrix | null = first.getScreenCTM();
  const lastMatrix: DOMMatrix | null = last.getScreenCTM();
  if (!firstMatrix || !lastMatrix) throw new Error('Missing dependency coordinates');
  return {
    start: first.getPointAtLength(0).matrixTransform(firstMatrix),
    end: last.getPointAtLength(last.getTotalLength()).matrixTransform(lastMatrix),
  };
}

/**
 * Function day
 *
 * @description
 * Creates a local fixture date in 2026, defaulting to November.
 *
 * @param {number} date - Day of the month.
 * @param {number} [month] - Zero-based month, defaulting to November.
 *
 * @returns {Date} Local fixture date in 2026.
 */
function day(date: number, month: number = 10): Date {
  return new Date(2026, month, date);
}

/**
 * Constant TODAY
 *
 * @description
 * Current day used by the timeline examples.
 *
 * @type {Date}
 */
const TODAY: Date = day(12);

/**
 * Constant GROUPS
 *
 * @description
 * Sprint groups used by the timeline examples.
 *
 * @type {CwTimelineGroup[]}
 */
const GROUPS: CwTimelineGroup[] = [
  { id: 's14', label: 'Sprint 14', start: day(9), end: day(20), progress: 45 },
  { id: 's15', label: 'Sprint 15', start: day(23), end: day(4, 11) },
];

/**
 * Constant ITEMS
 *
 * @description
 * Dated and undated items used by the examples.
 *
 * @type {CwTimelineItem[]}
 */
const ITEMS: CwTimelineItem[] = [
  {
    id: 'CAD-466',
    name: 'Doc Docker',
    status: 'done',
    progress: 100,
    start: day(9),
    end: day(10),
    group: 's14',
    assignee: { name: 'Léa Martin' },
  },
  {
    id: 'CAD-471',
    name: 'Migrer vers S3',
    status: 'blocked',
    progress: 30,
    start: day(9),
    end: day(11),
    group: 's14',
    assignee: { name: 'Karim Benali' },
  },
  {
    id: 'CAD-482',
    name: "Corriger l'export CSV",
    status: 'progress',
    progress: 40,
    start: day(10),
    end: day(13),
    group: 's14',
    assignee: { name: 'Léa Martin' },
  },
  {
    id: 'CAD-479',
    name: 'Maquetter la vue Calendrier',
    status: 'progress',
    progress: 60,
    start: day(11),
    end: day(17),
    group: 's14',
    assignee: { name: 'Inès Duval' },
  },
  {
    id: 'CAD-488',
    name: 'Importer les espaces',
    status: 'todo',
    progress: 0,
    start: day(16),
    end: day(18),
    group: 's14',
    assignee: { name: 'Samuel Roux' },
  },
  {
    id: 'CAD-503',
    name: 'Notifications de mention',
    status: 'todo',
    progress: 0,
    start: day(16),
    end: day(19),
    group: 's14',
    assignee: { name: 'Léa Martin' },
  },
  {
    id: 'CAD-485',
    name: 'Notifications e-mail',
    status: 'todo',
    progress: 0,
    start: day(24),
    end: day(26),
    group: 's15',
  },
  { id: 'CAD-490', name: 'Raccourcis de la Liste', status: 'todo', group: 's15' },
];

/**
 * Constant DEPENDENCIES
 *
 * @description
 * Finish-to-start links used by the examples.
 *
 * @type {CwDependency[]}
 */
const DEPENDENCIES: CwDependency[] = [
  { from: 'CAD-482', to: 'CAD-488' },
  { from: 'CAD-479', to: 'CAD-503' },
];

/**
 * Constant MILESTONES
 *
 * @description
 * Sprint milestones used by the examples.
 *
 * @type {CwMilestone[]}
 */
const MILESTONES: CwMilestone[] = [
  { id: 'review-14', label: 'Revue de sprint 14', date: day(20), group: 's14' },
  { id: 'v09', label: 'Version 0.9', date: day(27), group: 's15' },
];

/**
 * Function move
 *
 * @description
 * Applies emitted item dates to the controlled example data.
 *
 * @param {readonly CwTimelineItem[]} items - Current controlled example items.
 * @param {CwTimelineItemChange} change - Emitted date change to apply.
 *
 * @returns {CwTimelineItem[]} Updated example items.
 */
function move(items: readonly CwTimelineItem[], change: CwTimelineItemChange): CwTimelineItem[] {
  return items.map((item) =>
    item.id === change.item.id ? { ...item, start: change.start, end: change.end } : item,
  );
}

/**
 * Function schedule
 *
 * @description
 * Applies a scheduling request to the controlled example data.
 *
 * @param {readonly CwTimelineItem[]} items - Current controlled example items.
 * @param {{ item: CwTimelineItem; start: Date; end: Date }} event - Scheduling request with the item and dates.
 *
 * @returns {CwTimelineItem[]} Updated example items.
 */
function schedule(
  items: readonly CwTimelineItem[],
  event: { item: CwTimelineItem; start: Date; end: Date },
): CwTimelineItem[] {
  return items.map((item) =>
    item.id === event.item.id ? { ...item, start: event.start, end: event.end } : item,
  );
}

/**
 * Constant PROPS
 *
 * @description
 * Shared fixture data and update handlers for timeline examples.
 *
 * @type {{ items: CwTimelineItem[]; groups: CwTimelineGroup[]; dependencies: CwDependency[]; milestones: CwMilestone[]; today: Date; move: typeof move; schedule: typeof schedule; }}
 */
const PROPS: {
  items: CwTimelineItem[];
  groups: CwTimelineGroup[];
  dependencies: CwDependency[];
  milestones: CwMilestone[];
  today: Date;
  move: typeof move;
  schedule: typeof schedule;
} = {
  items: ITEMS,
  groups: GROUPS,
  dependencies: DEPENDENCIES,
  milestones: MILESTONES,
  today: TODAY,
  move,
  schedule,
};

/**
 * Day scale by sprint with its toolbar: progress by status, milestones, dependencies, a conflict
 * (« Notifications de mention » starts before the end of « Maquetter la vue Calendrier »), a link
 * with overlap checking disabled, a late bar, an undated item with « Planifier », weekends and today.
 */
export const Default: Story = {
  render: () => ({
    props: {
      ...PROPS,
      dependencies: [...DEPENDENCIES, { from: 'CAD-479', to: 'CAD-488', checkOverlap: false }],
      scale: 'day',
      showDependencies: true,
      range: { start: day(9), end: day(29) },
    },
    template: `
      <cw-timeline class="w-full" ariaLabel="Timeline de Produit" [items]="items" [groups]="groups"
                   [dependencies]="dependencies" [milestones]="milestones" [today]="today"
                   [(scale)]="scale" [(range)]="range" [(showDependencies)]="showDependencies"
                   (itemChange)="items = move(items, $event)" (schedule)="items = schedule(items, $event)">
        <div cwTimelineToolbar class="flex flex-wrap items-center gap-2">
          <cw-toggle-group variant="outline" ariaLabel="Échelle" [(value)]="scale">
            <button cwToggleGroupItem value="day">Jour</button>
            <button cwToggleGroupItem value="week">Semaine</button>
            <button cwToggleGroupItem value="month">Mois</button>
          </cw-toggle-group>
          <button cwButton variant="outline" (click)="range = null">Aujourd'hui</button>
          <span class="flex-1"></span>
          <button cwToggle variant="outline" [(pressed)]="showDependencies">Dépendances</button>
        </div>
      </cw-timeline>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement } =
      within(light(canvasElement));
    const grid: HTMLElement = scope.getByRole('treegrid', { name: 'Timeline de Produit' });
    await expect(grid).toBeVisible();
    await expect(
      scope.getByRole('button', {
        name: 'Notifications de mention, 0 %, À faire, du 16 au 19 nov., commence avant la fin de Maquetter la vue Calendrier',
      }),
    ).toHaveAttribute('data-conflict', '');
    const uncheckedConnector: Element | null = grid.querySelector(
      '[data-dependency="CAD-479>CAD-488"]',
    );
    await expect(uncheckedConnector).toBeVisible();
    await expect(uncheckedConnector).toHaveClass('stroke-muted-foreground');
    await expect(scope.getByRole('button', { name: /^Importer les espaces/ })).not.toHaveAttribute(
      'data-conflict',
    );
  },
};

/** Week scale: one 76 px column per week, today's week in amethyst, no weekend columns. */
export const WeekScale: Story = {
  render: () => ({
    props: { ...PROPS, range: { start: day(2), end: day(13, 11) } },
    template: `
      <cw-timeline class="w-full" ariaLabel="Timeline de Produit, par semaine" scale="week" [items]="items"
                   [groups]="groups" [dependencies]="dependencies" [milestones]="milestones" [today]="today"
                   [range]="range" (itemChange)="items = move(items, $event)" />`,
  }),
};

/** Month scale for a roadmap: one 114 px column per month, release milestones. */
export const MonthScale: Story = {
  render: () => ({
    props: { ...PROPS, range: { start: day(1, 9), end: day(31, 0) } },
    template: `
      <cw-timeline class="w-full" ariaLabel="Feuille de route de Produit" scale="month" [items]="items"
                   [groups]="groups" [milestones]="milestones" [today]="today" [range]="range" />`,
  }),
};

/** Flat and read-only (« Mes tâches »): no group row, no move, no « Planifier », working days only. */
export const FlatReadonly: Story = {
  render: () => ({
    props: { ...PROPS, range: { start: day(9), end: day(22) } },
    template: `
      <cw-timeline class="w-full" ariaLabel="Mes tâches" readonly [showWeekends]="false" [items]="items"
                   [today]="today" [range]="range" />`,
  }),
};

/** Keyboard: ↓ reaches a bar, → moves it by a day, Space selects it. */
export const Keyboard: Story = {
  render: () => ({
    props: { ...PROPS, range: { start: day(9), end: day(29) }, selection: [] },
    template: `
      <cw-timeline class="w-full" ariaLabel="Timeline au clavier" [items]="items" [groups]="groups"
                   [dependencies]="dependencies" [milestones]="milestones" [today]="today" [range]="range"
                   [(selection)]="selection" (itemChange)="items = move(items, $event)" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement } =
      within(light(canvasElement));
    await userEvent.tab();
    await expect(scope.getByRole('row', { name: /Sprint 14/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    const bar: HTMLElement = scope.getByRole('button', { name: /^Doc Docker/ });
    await expect(bar).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(scope.getByRole('button', { name: /^Doc Docker/ })).toHaveAccessibleName(
      'Doc Docker, 100 %, Terminé, du 10 au 11 nov.',
    );
    await userEvent.keyboard(' ');
    await expect(scope.getByRole('button', { name: /^Doc Docker/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  },
};

/**
 * The Gantt of a list (mockup `App.dc.html`): a `cwTimelineName` cell with the task key, the
 * « Durée » column, milestones as dashed lines with a ruler marker, a chip for « Notifications
 * e-mail » outside the window, and « Ajuster » calling `fit()` from the toolbar.
 */
export const GanttPlanning: Story = {
  render: () => ({
    props: { ...PROPS, range: { start: day(9), end: day(22) }, scale: 'day' },
    template: `
      <cw-timeline #timeline class="w-full" ariaLabel="Diagramme de Gantt" showDuration showOffWindow
                   milestoneDisplay="lines" [items]="items" [dependencies]="dependencies"
                   [milestones]="milestones" [today]="today" [(scale)]="scale" [(range)]="range"
                   (itemChange)="items = move(items, $event)" (schedule)="items = schedule(items, $event)">
        <div cwTimelineToolbar class="flex flex-wrap items-center gap-2">
          <button cwButton variant="ghost" (click)="timeline.fit()">Ajuster</button>
          <button cwButton variant="outline" (click)="range = null">Aujourd'hui</button>
        </div>
        <ng-template cwTimelineName let-item>
          <span class="min-w-0 flex-1 truncate text-sm font-medium">{{ item.name }}</span>
          <span class="shrink-0 font-mono text-xs text-muted-foreground">{{ item.id }}</span>
        </ng-template>
      </cw-timeline>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      queryByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement | null;
    } = within(light(canvasElement));
    await expect(
      scope.getByRole('img', { name: 'Jalon Revue de sprint 14, 20 nov.' }),
    ).toBeVisible();
    await expect(
      scope.getByRole('button', { name: /^Afficher Notifications e-mail/ }),
    ).toBeVisible();
    for (const theme of canvasElement.querySelectorAll<HTMLElement>('[data-theme]')) {
      const completed: HTMLElement = within(theme).getByRole('button', { name: /^Doc Docker/ });
      const disc: Element | null = completed.querySelector('.cw-status-disc');
      const check: Element | null = completed.querySelector('.cw-status-check');
      if (!disc || !check) throw new Error('Missing completed status glyph');
      await expect(getComputedStyle(check).stroke).toBe(
        getComputedStyle(completed).backgroundColor,
      );
      await expect(getComputedStyle(check).stroke).not.toBe(getComputedStyle(disc).fill);
    }
    const grid: HTMLElement = scope.getByRole('treegrid');
    for (const [fromId, toId] of [
      ['CAD-482', 'CAD-488'],
      ['CAD-479', 'CAD-503'],
    ]) {
      const arrow: SVGGElement | null = grid.querySelector(`[data-dependency="${fromId}>${toId}"]`);
      const from: Element | null = grid.querySelector(`[data-bar-id="${fromId}"]`);
      const to: Element | null = grid.querySelector(`[data-bar-id="${toId}"]`);
      if (!arrow || !from || !to) throw new Error('Missing dependency endpoints');
      await expect(arrow).toBeVisible();
      await expect(getComputedStyle(arrow).stroke).not.toBe('none');
      const { start, end }: { start: DOMPoint; end: DOMPoint } = dependencyEnds(
        grid,
        `${fromId}>${toId}`,
      );
      await expect(start.x).toBeCloseTo(from.getBoundingClientRect().right, 0);
      await expect(end.x).toBeCloseTo(to.getBoundingClientRect().left, 0);
      await expect(end.y).toBeCloseTo(
        to.getBoundingClientRect().top + to.getBoundingClientRect().height / 2,
        0,
      );
    }
    await userEvent.click(scope.getByRole('button', { name: 'Ajuster' }));
    const animations: Animation[] = grid.getAnimations({ subtree: true });
    // The motion rule animates transform and opacity only: no transition redraws a path (`d`).
    await expect(
      animations.filter(
        (animation) => animation instanceof CSSTransition && animation.transitionProperty === 'd',
      ),
    ).toEqual([]);
    // Sample all geometry transitions at the same instant, including a reduced-motion run with none.
    const transitions: Animation[] = animations.filter(
      (animation) =>
        animation instanceof CSSTransition &&
        ['left', 'width', 'transform'].includes(animation.transitionProperty),
    );
    for (const transition of transitions) {
      transition.pause();
      transition.currentTime = 150;
    }
    const successor: Element | null = grid.querySelector('[data-bar-id="CAD-488"]');
    if (!successor) throw new Error('Missing moving dependency');
    const tip: DOMPoint = dependencyEnds(grid, 'CAD-482>CAD-488').end;
    await expect(tip.x).toBeCloseTo(successor.getBoundingClientRect().left, 0);
    for (const transition of transitions) transition.play();
    await expect(
      scope.queryByRole('button', { name: /^Afficher Notifications e-mail/ }),
    ).toBeNull();
  },
};

/**
 * A successor moved before the end of its predecessor: the dependency line turns back through the
 * gap between the rows. Its corners move and bend with its straight pieces, so the line stays one
 * line at every instant of the 300 ms transition. Under reduced motion it takes its new route at
 * once, joined as well.
 */
export const DependencyTurnsBack: Story = {
  render: () => ({
    props: {
      items: [
        {
          id: 'CAD-482',
          name: "Corriger l'export CSV",
          status: 'progress',
          start: day(10),
          end: day(13),
        },
        {
          id: 'CAD-488',
          name: 'Importer les espaces',
          status: 'todo',
          start: day(16),
          end: day(18),
        },
      ] as CwTimelineItem[],
      dependencies: [{ from: 'CAD-482', to: 'CAD-488', checkOverlap: false }] as CwDependency[],
      today: TODAY,
      range: { start: day(9), end: day(22) },
      // The successor now starts on the last day of its predecessor.
      advance: (items: CwTimelineItem[]): CwTimelineItem[] =>
        items.map((item) => (item.id === 'CAD-488' ? { ...item, start: day(13) } : item)),
    },
    template: `
      <cw-timeline class="w-full" ariaLabel="Diagramme de Gantt" scale="day" [range]="range"
                   [items]="items" [dependencies]="dependencies" [today]="today">
        <div cwTimelineToolbar class="flex items-center gap-2">
          <button cwButton variant="outline" (click)="items = advance(items)">
            Avancer « Importer les espaces »
          </button>
        </div>
      </cw-timeline>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
    } = within(light(canvasElement));
    const grid: HTMLElement = scope.getByRole('treegrid');
    const line: Element | null = grid.querySelector('[data-dependency="CAD-482>CAD-488"]');
    if (!line) throw new Error('Missing dependency line');
    const successor: Element | null = grid.querySelector('[data-bar-id="CAD-488"]');
    if (!successor) throw new Error('Missing successor bar');
    const expectJoined: () => Promise<void> = async (): Promise<void> => {
      const pieces: SVGPathElement[] = Array.from(line.children).filter(
        (piece): piece is SVGPathElement => piece instanceof SVGPathElement,
      );
      await expect(pieces).toHaveLength(7);
      for (let index: number = 1; index < pieces.length; index++) {
        const previous: SVGPathElement = pieces[index - 1];
        const next: SVGPathElement = pieces[index];
        const previousMatrix: DOMMatrix | null = previous.getScreenCTM();
        const nextMatrix: DOMMatrix | null = next.getScreenCTM();
        if (!previousMatrix || !nextMatrix) throw new Error('Missing dependency coordinates');
        const end: DOMPoint = previous
          .getPointAtLength(previous.getTotalLength())
          .matrixTransform(previousMatrix);
        const start: DOMPoint = next.getPointAtLength(0).matrixTransform(nextMatrix);
        await expect(Math.hypot(end.x - start.x, end.y - start.y)).toBeLessThan(0.25);
      }
    };
    const settled: () => Promise<void> = async (): Promise<void> => {
      await waitFor(async () => {
        await expect(dependencyEnds(grid, 'CAD-482>CAD-488').end.x).toBeCloseTo(
          successor.getBoundingClientRect().left,
          0,
        );
      });
    };
    await userEvent.click(scope.getByRole('button', { name: 'Avancer « Importer les espaces »' }));
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.hasAttribute('data-reduced-motion')
    ) {
      // No transition to sample under reduced motion: the line jumps to its new route, joined.
      await settled();
      await expectJoined();
      return;
    }
    // The new dates render on the next change detection; wait for the line to start moving.
    await waitFor(() => expect(line.getAnimations({ subtree: true }).length).toBeGreaterThan(0));
    const transitions: Animation[] = grid
      .getAnimations({ subtree: true })
      .filter(
        (animation) =>
          animation instanceof CSSTransition &&
          ['left', 'width', 'transform'].includes(animation.transitionProperty),
      );
    // Early in the transition, where the snap easing is still near the middle of the move and the
    // elbow crosses from a forward turn to a backward one.
    for (const transition of transitions) {
      transition.pause();
      transition.currentTime = 20;
    }
    try {
      await expectJoined();
    } finally {
      for (const transition of transitions) transition.play();
    }
    await settled();
    await expectJoined();
  },
};
/** In the Gantt of a list (mockup `App.dc.html`), a status group repeats its icon next to its label. */
export const StatusGroups: Story = {
  render: () => ({
    props: {
      ...PROPS,
      groups: [
        { id: 'todo', label: 'À faire', status: 'todo' },
        { id: 'progress', label: 'En cours', status: 'progress' },
      ] satisfies CwTimelineGroup[],
      todo: (items: readonly CwTimelineItem[]): CwTimelineItem[] =>
        items.map((item) =>
          item.id === 'CAD-482'
            ? { ...item, group: 'todo', status: 'todo', previousStatus: item.status }
            : item,
        ),
      items: ITEMS.filter(
        (item: CwTimelineItem): boolean => item.status === 'todo' || item.status === 'progress',
      ).map((item: CwTimelineItem): CwTimelineItem => ({ ...item, group: item.status })),
    },
    template: `
      <cw-timeline class="w-full" ariaLabel="Diagramme de Gantt par statut"
                   [items]="items" [groups]="groups" [today]="today">
        <div cwTimelineToolbar>
          <button cwButton variant="outline" (click)="items = todo(items)">Remettre CAD-482 à faire</button>
        </div>
      </cw-timeline>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const group: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'En cours',
    });
    await expect(group.querySelector('cw-status-icon[data-status="progress"]')).toBeVisible();
    const grid: HTMLElement = within(light(canvasElement)).getByRole('treegrid');
    const oldBar: Element | null = grid.querySelector('[data-bar-id="CAD-482"]');
    const animated: Set<Element> = new Set<Element>();
    const onTransition: (event: Event) => void = (event: Event): void => {
      const icon: Element | null = (event.target as Element).closest('cw-status-icon');
      if (icon) animated.add(icon);
    };
    grid.addEventListener('transitionrun', onTransition);
    try {
      await userEvent.click(
        within(light(canvasElement)).getByRole('button', { name: 'Remettre CAD-482 à faire' }),
      );
      const bar: Element | null = grid.querySelector('[data-bar-id="CAD-482"]');
      const icons: NodeListOf<Element> | undefined = bar
        ?.closest('[role="row"]')
        ?.querySelectorAll('cw-status-icon');
      await expect(bar).not.toBe(oldBar);
      if (icons?.length !== 2) throw new Error('Missing row and bar status icons');
      await waitFor(async () => {
        for (const icon of icons) await expect(icon).toHaveAttribute('data-status', 'todo');
      });
      if (
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
        !document.documentElement.hasAttribute('data-reduced-motion')
      ) {
        await waitFor(async () => {
          for (const icon of icons) await expect(animated.has(icon)).toBe(true);
        });
      }
    } finally {
      grid.removeEventListener('transitionrun', onTransition);
    }
    await userEvent.click(group);
    await expect(group).toHaveAttribute('aria-expanded', 'false');
  },
};

/** Loading: a skeleton of rows and bars named « Chargement du diagramme de Gantt »; the toolbar stays. */
export const Loading: Story = {
  render: () => ({
    props: PROPS,
    template: `
      <cw-timeline class="w-full" ariaLabel="Diagramme de Gantt" loading [items]="[]" [today]="today">
        <div cwTimelineToolbar><button cwButton variant="outline" disabled>Aujourd'hui</button></div>
      </cw-timeline>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole: (role: string, options?: { name?: string }) => HTMLElement } = within(
      light(canvasElement),
    );
    await expect(
      scope.getByRole('status', { name: 'Chargement du diagramme de Gantt' }),
    ).toHaveAttribute('aria-busy', 'true');
  },
};

/**
 * Function frame
 *
 * @description
 * Wraps a timeline in a fixed-height frame, as the Gantt page does, so the grid has a height to
 * fill: 420 px high, full width, or 375 px wide for the phone.
 *
 * @param {string} timeline - Timeline markup.
 * @param {boolean} [phone] - Whether the frame is 375 px wide.
 *
 * @returns {string} Framed markup.
 */
function frame(timeline: string, phone: boolean = false): string {
  return `<div data-frame class="flex h-[420px] flex-col ${phone ? 'w-[375px] max-w-full' : 'w-full'}">${timeline}</div>`;
}

/**
 * Constant MANY_ITEMS
 *
 * @description
 * Twenty-four dated items, more than the frame shows, for the scrolled grid.
 *
 * @type {CwTimelineItem[]}
 */
const MANY_ITEMS: CwTimelineItem[] = Array.from(
  { length: 24 },
  (_: unknown, index: number): CwTimelineItem => ({
    id: `CAD-${String(600 + index)}`,
    name: `Tâche ${String(index + 1)}`,
    status: index % 3 === 0 ? 'done' : index % 3 === 1 ? 'progress' : 'todo',
    progress: (index * 13) % 100,
    start: day(9 + (index % 10)),
    end: day(11 + (index % 10)),
  }),
);

/**
 * Constant EMPTY_FILTERED
 *
 * @description
 * The empty state of a filtered Gantt, with its way out, for `emptyTemplate`.
 *
 * @type {string}
 */
const EMPTY_FILTERED: string = `
  <ng-template #filteredEmpty>
  <cw-empty size="sm" role="status">
    <cw-empty-header>
      <cw-empty-media><ng-icon name="phosphorFunnelSimpleBold" aria-hidden="true" /></cw-empty-media>
      <cw-empty-title>Aucune tâche ne correspond à la recherche ou aux filtres.</cw-empty-title>
      <cw-empty-description>2 filtres actifs</cw-empty-description>
    </cw-empty-header>
    <cw-empty-content>
      <button cwButton variant="outline" size="sm">Effacer les filtres</button>
    </cw-empty-content>
  </cw-empty>
  </ng-template>`;

/**
 * Function checkFill
 *
 * @description
 * Checks in the light copy that the weekend and week columns and the today line reach the bottom
 * of the grid's visible area, whatever the number of rows.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing the themed examples.
 * @returns {Promise<void>} Resolves once the checks ran.
 */
async function checkFill(canvasElement: HTMLElement): Promise<void> {
  const scope: HTMLElement = light(canvasElement);
  const grid: HTMLElement = within(scope).getByRole('treegrid');
  const columns: HTMLElement | null = scope.querySelector<HTMLElement>('[data-timeline-columns]');
  const todayLine: SVGLineElement | null = scope.querySelector<SVGLineElement>('[data-today-line]');
  const visibleBottom: number = grid.getBoundingClientRect().top + grid.clientHeight;
  await expect(columns?.getBoundingClientRect().bottom ?? 0).toBeGreaterThanOrEqual(
    visibleBottom - 1,
  );
  await expect(todayLine?.getBoundingClientRect().bottom ?? 0).toBeGreaterThanOrEqual(
    visibleBottom - 1,
  );
}

/**
 * Function checkCentred
 *
 * @description
 * Checks in the light copy that the empty state is centred over the grid under the ruler.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing the themed examples.
 * @returns {Promise<void>} Resolves once the checks ran.
 */
async function checkCentred(canvasElement: HTMLElement): Promise<void> {
  const scope: HTMLElement = light(canvasElement);
  const grid: DOMRect = within(scope).getByRole('treegrid').getBoundingClientRect();
  const header: DOMRect = within(scope).getAllByRole('row')[0].getBoundingClientRect();
  const empty: DOMRect = within(scope).getByRole('status').getBoundingClientRect();
  await expect(
    Math.abs((empty.left + empty.right) / 2 - (grid.left + grid.right) / 2),
  ).toBeLessThanOrEqual(2);
  await expect(
    Math.abs((empty.top + empty.bottom) / 2 - (header.bottom + grid.bottom) / 2),
  ).toBeLessThanOrEqual(2);
}

/** Empty: no item, the ruler stays, the grid fills the frame and the `empty` title sits in its centre. */
export const Empty: Story = {
  render: () => ({
    props: { ...PROPS, range: { start: day(9), end: day(22) } },
    template: frame(`
      <cw-timeline class="min-h-0 flex-1" ariaLabel="Diagramme de Gantt" [items]="[]" [today]="today"
                   [range]="range" />`),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(within(light(canvasElement)).getByRole('status')).toHaveTextContent(
      'Aucune tâche ne correspond à la recherche ou aux filtres.',
    );
    await checkFill(canvasElement);
    await checkCentred(canvasElement);
  },
};

/** Empty and filtered: an `emptyTemplate` holding a `cw-empty` with its icon, description and « Effacer les filtres ». */
export const EmptyFiltered: Story = {
  render: () => ({
    props: { ...PROPS, range: { start: day(9), end: day(22) } },
    template: frame(`
      <cw-timeline class="min-h-0 flex-1" ariaLabel="Diagramme de Gantt" [items]="[]" [today]="today"
                   [range]="range" [emptyTemplate]="filteredEmpty" />${EMPTY_FILTERED}`),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(
      within(light(canvasElement)).getByRole('button', { name: 'Effacer les filtres' }),
    ).toBeVisible();
    await checkFill(canvasElement);
    await checkCentred(canvasElement);
  },
};

/** Empty on a 375 px phone: the empty state stays centred over the narrow grid. */
export const EmptyPhone: Story = {
  render: () => ({
    props: { ...PROPS, range: { start: day(9), end: day(22) } },
    template: frame(
      `
      <cw-timeline class="min-h-0 flex-1" ariaLabel="Diagramme de Gantt" [nameColumnWidth]="176"
                   [items]="[]" [today]="today" [range]="range" [emptyTemplate]="filteredEmpty" />${EMPTY_FILTERED}`,
      true,
    ),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await checkFill(canvasElement);
    await checkCentred(canvasElement);
  },
};

/**
 * Empty without a height from its container: the empty state, in the grid's flow, gives the
 * timeline its height, so the grid wraps it and the content that follows comes after it.
 */
export const EmptyAutoHeight: Story = {
  render: () => ({
    props: { ...PROPS, range: { start: day(9), end: day(22) } },
    template: `
      <div class="flex w-full flex-col gap-2">
        <cw-timeline ariaLabel="Diagramme de Gantt" [items]="[]" [today]="today" [range]="range"
                     [emptyTemplate]="filteredEmpty" />${EMPTY_FILTERED}
        <p data-after class="text-sm text-muted-foreground">Contenu suivant</p>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const grid: DOMRect = within(scope).getByRole('treegrid').getBoundingClientRect();
    const empty: DOMRect = within(scope).getByRole('status').getBoundingClientRect();
    const after: DOMRect | undefined = scope
      .querySelector<HTMLElement>('[data-after]')
      ?.getBoundingClientRect();
    await expect(empty.top).toBeGreaterThanOrEqual(grid.top + 60);
    await expect(empty.bottom).toBeLessThanOrEqual(grid.bottom);
    await expect(after?.top ?? 0).toBeGreaterThanOrEqual(grid.bottom);
    await checkFill(canvasElement);
    await checkCentred(canvasElement);
  },
};

/**
 * Empty on a phone, the ruler wider than the grid: the wheel over the empty state reaches the grid
 * (Ctrl + wheel zooms the timeline), and the empty state stays centred as the ruler scrolls.
 */
export const EmptyWheel: Story = {
  render: () => ({
    props: { ...PROPS, range: { start: day(9), end: day(22) } },
    template: frame(
      `
      <cw-timeline class="min-h-0 flex-1" ariaLabel="Diagramme de Gantt" [nameColumnWidth]="176"
                   [items]="[]" [today]="today" [range]="range" [emptyTemplate]="filteredEmpty" />${EMPTY_FILTERED}`,
      true,
    ),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const grid: HTMLElement = within(scope).getByRole('treegrid');
    const action: HTMLElement = within(scope).getByRole('button', { name: 'Effacer les filtres' });
    const box: DOMRect = action.getBoundingClientRect();
    const hit: Element | null = document.elementFromPoint(
      (box.left + box.right) / 2,
      (box.top + box.bottom) / 2,
    );
    await expect(hit !== null && grid.contains(hit)).toBe(true);
    const wheel: WheelEvent = new WheelEvent('wheel', {
      deltaY: -100,
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    action.dispatchEvent(wheel);
    await expect(wheel.defaultPrevented).toBe(true);
    grid.scrollLeft = 200;
    await expect(grid.scrollLeft).toBeGreaterThan(0);
    await checkCentred(canvasElement);
  },
};

/**
 * Constant EMPTY_TALL
 *
 * @description
 * An empty state taller than a short phone grid under the ruler, for `emptyTemplate`: icon, title,
 * a description on two lines and its way out.
 *
 * @type {string}
 */
const EMPTY_TALL: string = `
  <ng-template #tallEmpty>
  <cw-empty size="sm" role="status">
    <cw-empty-header>
      <cw-empty-media><ng-icon name="phosphorChartBarHorizontalBold" aria-hidden="true" /></cw-empty-media>
      <cw-empty-title>Aucune tâche ne correspond à la recherche ou aux filtres.</cw-empty-title>
      <cw-empty-description>Modifiez ou effacez les filtres pour retrouver les tâches de la liste.</cw-empty-description>
    </cw-empty-header>
    <cw-empty-content>
      <button cwButton variant="outline" size="sm">Effacer les filtres</button>
    </cw-empty-content>
  </cw-empty>
  </ng-template>`;

/**
 * Function checkInView
 *
 * @description
 * Checks that an element sits wholly in the grid's visible area under the ruler and receives the
 * pointer at its centre.
 *
 * @param {HTMLElement} grid - Timeline grid, the scroll container.
 * @param {HTMLElement} element - Element expected in view.
 * @returns {Promise<void>} Resolves once the checks ran.
 */
async function checkInView(grid: HTMLElement, element: HTMLElement): Promise<void> {
  const ruler: DOMRect = within(grid).getAllByRole('row')[0].getBoundingClientRect();
  const visibleBottom: number =
    grid.getBoundingClientRect().top + grid.clientTop + grid.clientHeight;
  const box: DOMRect = element.getBoundingClientRect();
  await expect(box.top).toBeGreaterThanOrEqual(ruler.bottom - 1);
  await expect(box.bottom).toBeLessThanOrEqual(visibleBottom + 1);
  const hit: Element | null = document.elementFromPoint(
    (box.left + box.right) / 2,
    (box.top + box.bottom) / 2,
  );
  await expect(hit !== null && element.contains(hit)).toBe(true);
}

/**
 * Empty on a short phone grid (240 px, as the Gantt under 768 px): the empty state is taller than
 * the grid under the ruler, so it starts under the ruler and the grid scrolls natively to its way
 * out, which then works; the wheel and the keys keep their 0.22.0 behavior over it.
 */
export const EmptyShort: Story = {
  render: () => ({
    props: { ...PROPS, range: { start: day(9), end: day(22) } },
    template: `
      <div data-frame class="flex h-[240px] w-[375px] max-w-full flex-col">
        <cw-timeline class="min-h-0 flex-1" ariaLabel="Diagramme de Gantt" [nameColumnWidth]="176"
                     [items]="[]" [today]="today" [range]="range" [emptyTemplate]="tallEmpty" />
      </div>${EMPTY_TALL}`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const grid: HTMLElement = within(scope).getByRole('treegrid');
    const ruler: DOMRect = within(grid).getAllByRole('row')[0].getBoundingClientRect();
    const empty: HTMLElement = within(scope).getByRole('status');
    const action: HTMLElement = within(scope).getByRole('button', { name: 'Effacer les filtres' });
    await expect(grid.scrollHeight).toBeGreaterThan(grid.clientHeight);
    await expect(grid.scrollTop).toBe(0);
    await expect(empty.getBoundingClientRect().top).toBeGreaterThanOrEqual(ruler.bottom);

    grid.scrollTop = grid.scrollHeight;
    await expect(grid.scrollTop).toBeGreaterThan(0);
    await checkInView(grid, action);
    let cleared: number = 0;
    action.addEventListener('click', () => {
      cleared += 1;
    });
    await userEvent.click(action);
    await expect(cleared).toBe(1);

    grid.scrollTop = 0;
    action.blur();
    action.scrollIntoView({ block: 'nearest' });
    await checkInView(grid, action);

    grid.scrollTop = 0;
    grid.focus();
    await userEvent.tab();
    await expect(action).toHaveFocus();
    await checkInView(grid, action);
    const key: KeyboardEvent = new KeyboardEvent('keydown', {
      key: 'PageDown',
      bubbles: true,
      cancelable: true,
    });
    action.dispatchEvent(key);
    await expect(key.defaultPrevented).toBe(false);

    const zoom: WheelEvent = new WheelEvent('wheel', {
      deltaY: -100,
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    action.dispatchEvent(zoom);
    await expect(zoom.defaultPrevented).toBe(true);
    const wheel: WheelEvent = new WheelEvent('wheel', {
      deltaY: 100,
      bubbles: true,
      cancelable: true,
    });
    action.dispatchEvent(wheel);
    await expect(wheel.defaultPrevented).toBe(false);
  },
};

/**
 * Empty with a field in its template: typing, the arrows and the keys the timeline uses as
 * shortcuts (Page Down, Ctrl + -, Escape) stay with the field instead of moving or zooming the
 * timeline.
 */
export const EmptyFieldKeys: Story = {
  render: () => ({
    props: { ...PROPS, range: { start: day(9), end: day(22) } },
    template: frame(`
      <cw-timeline class="min-h-0 flex-1" ariaLabel="Diagramme de Gantt" [items]="[]" [today]="today"
                   [range]="range" [emptyTemplate]="searchEmpty" />
      <ng-template #searchEmpty>
        <cw-empty size="sm" role="status">
          <cw-empty-header><cw-empty-title>Aucune tâche planifiée</cw-empty-title></cw-empty-header>
          <cw-empty-content>
            <input aria-label="Rechercher" class="rounded-md border px-2 py-1 text-sm" />
          </cw-empty-content>
        </cw-empty>
      </ng-template>`),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const field: HTMLInputElement = within(scope).getByRole<HTMLInputElement>('textbox', {
      name: 'Rechercher',
    });
    await userEvent.click(field);
    await userEvent.keyboard('abc{ArrowLeft}{ArrowLeft}-{Home}+');
    await expect(field).toHaveValue('+a-bc');
    for (const init of [
      { key: 'PageDown' },
      { key: '-', ctrlKey: true },
      { key: '0', ctrlKey: true },
      { key: 'Escape' },
    ]) {
      const event: KeyboardEvent = new KeyboardEvent('keydown', {
        ...init,
        bubbles: true,
        cancelable: true,
      });
      field.dispatchEvent(event);
      await expect(event.defaultPrevented).toBe(false);
    }
  },
};

/**
 * Loading, then empty: the empty state is centred on the first render after the skeleton, with
 * no resize of the timeline to remeasure it.
 */
export const LoadingThenEmpty: Story = {
  render: () => ({
    props: { ...PROPS, range: { start: day(9), end: day(22) }, loading: true },
    template: `
      <button data-finish type="button" class="mb-2 text-sm underline" (click)="loading = false">
        Terminer le chargement
      </button>
      ${frame(`
      <cw-timeline class="min-h-0 flex-1" ariaLabel="Diagramme de Gantt" [items]="[]" [today]="today"
                   [range]="range" [loading]="loading" [emptyTemplate]="filteredEmpty" />${EMPTY_FILTERED}`)}`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    await expect(within(scope).queryByRole('treegrid')).toBeNull();
    const finish: HTMLElement | null = scope.querySelector<HTMLElement>('[data-finish]');
    if (!finish) throw new Error('Finish button missing');
    await userEvent.click(finish);
    await new Promise<void>((resolve: () => void) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
    });
    await expect(within(scope).getByRole('treegrid')).toBeVisible();
    await checkCentred(canvasElement);
  },
};

/**
 * Function paint
 *
 * @description
 * Paints CSS colours on top of each other in a one-pixel canvas and reads the result, so that
 * any computed colour syntax (`rgb`, `oklab`, `color-mix`) and its alpha are resolved.
 *
 * @param {string[]} layers - Computed colours, bottom first.
 * @returns {number[]} Red, green and blue channels, 0 to 255.
 */
function paint(layers: string[]): number[] {
  const canvas: HTMLCanvasElement = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context: CanvasRenderingContext2D | null = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context missing');
  for (const layer of layers) {
    context.fillStyle = layer;
    context.fillRect(0, 0, 1, 1);
  }
  return Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3));
}

/**
 * Function luminance
 *
 * @description
 * Relative luminance of an sRGB colour (WCAG 2.2).
 *
 * @param {number[]} rgb - Red, green and blue channels, 0 to 255.
 * @returns {number} Relative luminance, 0 to 1.
 */
function luminance(rgb: number[]): number {
  const linear: number[] = rgb.map((channel: number): number => {
    const value: number = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

/**
 * Function contrast
 *
 * @description
 * Contrast ratio of two sRGB colours (WCAG 2.2).
 *
 * @param {number[]} a - First colour.
 * @param {number[]} b - Second colour.
 * @returns {number} Contrast ratio, 1 to 21.
 */
function contrast(a: number[], b: number[]): number {
  const high: number = Math.max(luminance(a), luminance(b));
  const low: number = Math.min(luminance(a), luminance(b));
  return (high + 0.05) / (low + 0.05);
}

/**
 * Every bar fill (in progress, done, blocked and the neutral one of the other statuses), one bar
 * selected: the resize handles take the bar's own ink, so they contrast with every fill in both
 * themes (at least 3:1, WCAG 1.4.11).
 */
export const BarHandles: Story = {
  render: () => ({
    props: {
      ...PROPS,
      items: [
        {
          id: 'p',
          name: 'En cours',
          status: 'progress',
          progress: 40,
          start: day(10),
          end: day(13),
        },
        { id: 'd', name: 'Terminée', status: 'done', progress: 100, start: day(10), end: day(13) },
        { id: 'b', name: 'Bloquée', status: 'blocked', progress: 30, start: day(10), end: day(13) },
        { id: 't', name: 'À faire', status: 'todo', progress: 0, start: day(10), end: day(13) },
        { id: 'r', name: 'En revue', status: 'review', progress: 80, start: day(10), end: day(13) },
      ],
      selection: ['d'],
      range: { start: day(9), end: day(22) },
    },
    template: `
      <cw-timeline class="w-full" ariaLabel="Poignées des barres" [items]="items" [today]="today"
                   [range]="range" [(selection)]="selection" (itemChange)="items = move(items, $event)" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const bars: HTMLElement[] = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('[data-bar-id]'),
    );
    await expect(bars).toHaveLength(10);
    await expect(canvasElement.querySelectorAll('[data-bar-id] [data-handle]')).toHaveLength(20);
    for (const bar of bars) {
      const fill: string = getComputedStyle(bar).backgroundColor;
      for (const handle of Array.from(bar.querySelectorAll<HTMLElement>('[data-handle]'))) {
        const ink: number[] = paint([fill, getComputedStyle(handle).backgroundColor]);
        await expect(contrast(ink, paint([fill]))).toBeGreaterThanOrEqual(3);
      }
    }
  },
};

/** A few rows: the day columns, weekends, week lines and today run down to the bottom of the frame. */
export const FewRows: Story = {
  render: () => ({
    props: { ...PROPS, items: ITEMS.slice(0, 3), range: { start: day(9), end: day(22) } },
    template: frame(`
      <cw-timeline class="min-h-0 flex-1" ariaLabel="Diagramme de Gantt" [items]="items" [today]="today"
                   [range]="range" (itemChange)="items = move(items, $event)" />`),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await checkFill(canvasElement);
  },
};

/** A few rows on a 375 px phone. */
export const FewRowsPhone: Story = {
  render: () => ({
    props: { ...PROPS, items: ITEMS.slice(0, 3), range: { start: day(9), end: day(22) } },
    template: frame(
      `
      <cw-timeline class="min-h-0 flex-1" ariaLabel="Diagramme de Gantt" [nameColumnWidth]="176"
                   [items]="items" [today]="today" [range]="range" />`,
      true,
    ),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await checkFill(canvasElement);
  },
};

/** More rows than the frame: the grid scrolls and the columns follow every row. */
export const ManyRows: Story = {
  render: () => ({
    props: { ...PROPS, items: MANY_ITEMS, range: { start: day(9), end: day(22) } },
    template: frame(`
      <cw-timeline class="min-h-0 flex-1" ariaLabel="Diagramme de Gantt" [items]="items" [today]="today"
                   [range]="range" (itemChange)="items = move(items, $event)" />`),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await checkFill(canvasElement);
  },
};

/** More rows than the frame on a 375 px phone. */
export const ManyRowsPhone: Story = {
  render: () => ({
    props: { ...PROPS, items: MANY_ITEMS, range: { start: day(9), end: day(22) } },
    template: frame(
      `
      <cw-timeline class="min-h-0 flex-1" ariaLabel="Diagramme de Gantt" [nameColumnWidth]="176"
                   [items]="items" [today]="today" [range]="range" />`,
      true,
    ),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await checkFill(canvasElement);
  },
};

/**
 * The Gantt of the mockup with subtasks, a milestone task and assignees: a subtask row one level
 * down (`depth`), « Jalon » and « — » in the duration column (`milestone`, an undated item), and
 * the assignees' avatars beside each bar (`cwTimelineBarLabel`). The bar label is decorative, so the
 * name template also gives the assignee to assistive technologies (`sr-only`), in the row's name cell.
 */
export const SubtasksAndBarLabels: Story = {
  render: () => ({
    props: {
      ...PROPS,
      range: { start: day(9), end: day(22) },
      items: [
        {
          id: 'CAD-482',
          name: 'Corriger l’export CSV',
          status: 'progress',
          progress: 40,
          start: day(10),
          end: day(13),
          assignee: { name: 'Camille Martin' },
        },
        {
          id: 'CAD-483',
          name: 'Écrire les tests de l’export',
          status: 'todo',
          start: day(12),
          end: day(13),
          depth: 1,
          assignee: { name: 'Inès Roux' },
        },
        {
          id: 'CAD-484',
          name: 'Relire l’export',
          status: 'todo',
          start: day(14),
          end: day(14),
          depth: 2,
          assignee: { name: 'Hugo Durand' },
        },
        {
          id: 'CAD-490',
          name: 'Mise en production',
          status: 'todo',
          end: day(18),
          milestone: true,
        },
        { id: 'CAD-491', name: 'Raccourcis de la Liste', status: 'todo' },
      ] satisfies CwTimelineItem[],
    },
    template: `
      <cw-timeline class="w-full" ariaLabel="Diagramme de Gantt" showDuration [items]="items"
                   [today]="today" [range]="range" (itemChange)="items = move(items, $event)">
        <ng-template cwTimelineName let-item>
          <span class="min-w-0 flex-1 truncate text-sm font-medium">{{ item.name }}</span>
          <span class="shrink-0 font-mono text-xs text-muted-foreground">{{ item.id }}</span>
          @if (item.assignee; as person) {
            <span class="sr-only">, {{ person.name }}</span>
          }
        </ng-template>
        <ng-template cwTimelineBarLabel let-item>
          @if (item.assignee; as person) {
            <cw-avatar size="xs" [name]="person.name" />
          }
        </ng-template>
      </cw-timeline>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getAllByRole: (role: string) => HTMLElement[];
    } = within(light(canvasElement));
    const rows: HTMLElement[] = scope.getAllByRole('row');
    const subtask: HTMLElement | undefined = rows.find((row) =>
      row.textContent.includes('Écrire les tests de l’export'),
    );
    await expect(subtask).toHaveAttribute('aria-level', '2');
    // The decorative bar label is hidden; the name cell carries the assignee instead.
    const task: HTMLElement | undefined = rows.find((row) =>
      row.textContent.includes('Corriger l’export CSV'),
    );
    const nameCell: HTMLElement | undefined = task
      ? within(task).getAllByRole('gridcell')[0]
      : undefined;
    await expect(nameCell).toHaveTextContent('Camille Martin');
    await expect(nameCell?.closest('[aria-hidden="true"]')).toBeNull();
  },
};

/**
 * Constant GANTT_NAME
 *
 * @description
 * Name cell of the Gantt page: the name, then the task key.
 *
 * @type {string}
 */
const GANTT_NAME: string = `
  <ng-template cwTimelineName let-item>
    <span class="min-w-0 flex-1 truncate text-sm font-medium">{{ item.name }}</span>
    <span class="shrink-0 font-mono text-xs text-muted-foreground">{{ item.id }}</span>
  </ng-template>`;

/**
 * Scrolled sideways, as on the Gantt page: the name column, its « Durée » included, stays pinned
 * at the same width in the header, the group rows and the task rows, opaque over the bars.
 */
export const StickyNameColumn: Story = {
  render: () => ({
    props: { ...PROPS, range: { start: day(16), end: new Date(2027, 1, 7) } },
    template: frame(`
      <cw-timeline class="min-h-0 flex-1" ariaLabel="Diagramme de Gantt" showDuration
                   [nameColumnWidth]="288" [items]="items" [groups]="groups" [today]="today"
                   [range]="range" (itemChange)="items = move(items, $event)">${GANTT_NAME}
      </cw-timeline>`),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const grid: HTMLElement = within(scope).getByRole('treegrid');
    grid.scrollLeft = 400;
    await waitFor(() => expect(grid.scrollLeft).toBeGreaterThan(0));
    const header: DOMRect = within(scope).getAllByRole('columnheader')[0].getBoundingClientRect();
    const rows: HTMLElement[] = within(scope).getAllByRole('row').slice(1);
    await expect(rows.length).toBeGreaterThan(2);
    for (const row of rows) {
      const cell: DOMRect = within(row).getAllByRole('gridcell')[0].getBoundingClientRect();
      await expect(Math.abs(cell.left - header.left)).toBeLessThanOrEqual(1);
      await expect(Math.abs(cell.width - header.width)).toBeLessThanOrEqual(1);
    }
  },
};

/**
 * `fillWidth`: a short period on a wide screen gets more weeks after its end, so the ruler and its
 * month labels run to the right edge with no empty strip; the bars keep their place.
 */
export const FillWidth: Story = {
  render: () => ({
    props: { ...PROPS, range: { start: day(16), end: day(29) } },
    template: frame(`
      <cw-timeline class="min-h-0 flex-1" ariaLabel="Diagramme de Gantt" scale="week" showDuration
                   fillWidth [nameColumnWidth]="288" [items]="items" [groups]="groups" [today]="today"
                   [range]="range" (itemChange)="items = move(items, $event)">${GANTT_NAME}
      </cw-timeline>`),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const grid: HTMLElement = within(light(canvasElement)).getByRole('treegrid');
    const ruler: HTMLElement = within(light(canvasElement)).getAllByRole('columnheader')[1];
    const right: number = grid.getBoundingClientRect().left + grid.clientLeft + grid.clientWidth;
    await waitFor(() =>
      expect(ruler.getBoundingClientRect().right).toBeGreaterThanOrEqual(right - 1),
    );
  },
};

/** Week and month labels stay legible and follow their gridlines when the timeline scrolls. */
export const ScrolledRulers: Story = {
  render: () => ({
    props: {
      ...PROPS,
      scales: ['week', 'month'] as const,
      range: { start: day(16), end: new Date(2027, 1, 7) },
    },
    template: frame(
      `@for (scale of scales; track scale) {
         <cw-timeline class="min-h-0 flex-1" ariaLabel="Diagramme de Gantt" [scale]="scale" [nameColumnWidth]="176"
                      [items]="items" [today]="today" [range]="range" />
       }`,
      true,
    ),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const grids: HTMLElement[] = within(light(canvasElement)).getAllByRole('treegrid');
    for (const [index, grid] of grids.entries()) {
      const [name, ruler]: HTMLElement[] = within(grid).getAllByRole('columnheader');
      const firstLabel: HTMLElement = within(ruler).getByTitle(
        index === 0 ? 'S47 16 nov.' : 'nov.',
      );
      const firstPeriod: HTMLElement = within(ruler).getByTitle(index === 0 ? 'nov. 2026' : '2026');
      const firstPeriodLabel: Element | null = firstPeriod.firstElementChild;
      const separators: NodeListOf<HTMLElement> = grid.querySelectorAll(
        '[data-timeline-columns] .bg-border',
      );
      const ticks: Element[] = Array.from(firstLabel.parentElement?.parentElement?.children ?? []);
      if (!firstPeriodLabel || separators.length === 0) throw new Error('Ruler geometry missing');

      const labelLeft: number = firstLabel.getBoundingClientRect().left;
      const periodLeft: number = firstPeriodLabel.getBoundingClientRect().left;
      grid.scrollLeft = 10;
      await expect(grid.scrollLeft).toBe(10);
      await expect(name.getBoundingClientRect().right).toBeLessThan(labelLeft);
      await expect(firstLabel.getBoundingClientRect().left).toBeCloseTo(labelLeft);
      await expect(firstPeriodLabel.getBoundingClientRect().left).toBeCloseTo(periodLeft);
      await expect(ticks[1].getBoundingClientRect().left).toBeCloseTo(
        separators[0].getBoundingClientRect().left,
      );

      if (index === 0) {
        const [week, date]: Element[] = Array.from(firstLabel.children);
        await expect(week.getBoundingClientRect().bottom).toBeLessThan(
          date.getBoundingClientRect().top,
        );
        await expect(date.getBoundingClientRect().right).toBeLessThan(
          ticks[0].getBoundingClientRect().right,
        );
      }
    }
  },
};

/** Long labels beside milestone items fit the time axis even at either end of a narrow chart. */
export const LongLabels: Story = {
  render: () => ({
    props: {
      ...PROPS,
      range: { start: day(1), end: day(30, 11) },
      milestones: [
        { id: 'phase-start', label: 'OuvertureDeLaPhaseDeValidation'.repeat(12), date: day(1) },
        { id: 'phase-end', label: 'ClôtureDeLaPhaseDeValidation'.repeat(12), date: day(30, 11) },
      ] satisfies CwMilestone[],
      items: [
        {
          id: 'release-start',
          name: 'Début de la mise en production '.repeat(12),
          end: day(1),
          milestone: true,
        },
        {
          id: 'release-end',
          name: 'FinDeLaMiseEnProduction'.repeat(12),
          end: day(30, 11),
          milestone: true,
        },
      ] satisfies CwTimelineItem[],
    },
    template: `
      <cw-timeline class="w-[320px] max-w-full" ariaLabel="Diagramme de Gantt"
        scale="month" [nameColumnWidth]="176" [items]="items" [milestones]="milestones"
        [today]="today" [range]="range" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const grid of within(canvasElement).getAllByRole('treegrid')) {
      const wrapper: HTMLElement | null = grid.firstElementChild as HTMLElement | null;
      if (!wrapper) throw new Error('Missing timeline track');
      await expect(grid.scrollWidth).toBeLessThanOrEqual(wrapper.offsetWidth + 1);
      const rows: HTMLElement[] = within(grid).getAllByRole('row').slice(1);
      await expect(rows).toHaveLength(4);
      for (const row of rows) {
        const [nameCell, track]: HTMLElement[] = within(row).getAllByRole('gridcell');
        const labelText: string | null =
          nameCell.querySelector('[title]')?.getAttribute('title') ?? null;
        if (!labelText) throw new Error('Missing complete milestone title');
        const marker: HTMLElement =
          within(track).queryByRole('button') ?? within(track).getByRole('img');
        const label: HTMLElement = within(track).getByText(labelText.trim(), { exact: true });
        const bounds: DOMRect = track.getBoundingClientRect();
        await expect(marker).toHaveAccessibleName(
          expect.stringContaining(label.textContent.trim()),
        );
        await expect(marker.getBoundingClientRect().left).toBeGreaterThanOrEqual(bounds.left - 1);
        await expect(marker.getBoundingClientRect().right).toBeLessThanOrEqual(bounds.right + 1);
        await expect(label.getBoundingClientRect().left).toBeGreaterThanOrEqual(bounds.left - 1);
        await expect(label.getBoundingClientRect().right).toBeLessThanOrEqual(bounds.right + 1);
        await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
      }
    }
  },
};
