import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorDotsThreeBold } from '@ng-icons/phosphor-icons/bold';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwAvatar, CwAvatarGroup } from '@cadenway/ui/components/avatar';
import { CwBadge } from '@cadenway/ui/components/badge';
import { CwButton } from '@cadenway/ui/components/button';
import { CwMenu, CwMenuItem, CwMenuTriggerFor } from '@cadenway/ui/components/menu';
import {
  CW_PRIORITY_LABELS,
  CwPriorityIcon,
  type CwPriorityKey,
} from '@cadenway/ui/components/priority-icon';

import { CwKanban } from './kanban.component';
import { CwKanbanCardActionsDef } from './kanban-card-actions-def/kanban-card-actions-def.directive';
import { CwKanbanCardDef } from './kanban-card-def/kanban-card-def.directive';
import { CwKanbanColumnMenuDef } from './kanban-column-menu-def/kanban-column-menu-def.directive';
import { CwKanbanEmptyDef } from './kanban-empty-def/kanban-empty-def.directive';
import { CwKanbanLaneMarkerDef } from './kanban-lane-marker-def/kanban-lane-marker-def.directive';
import type { CwKanbanColumn, CwKanbanLane } from './kanban.types';

/**
 * Constant meta
 *
 * @description
 * Kanban board examples in both themes using mockup task data.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Kanban',
  decorators: [
    moduleMetadata({
      imports: [
        CwAvatar,
        CwAvatarGroup,
        CwBadge,
        CwButton,
        CwKanban,
        CwKanbanCardActionsDef,
        CwKanbanCardDef,
        CwKanbanColumnMenuDef,
        CwKanbanEmptyDef,
        CwKanbanLaneMarkerDef,
        CwMenu,
        CwMenuItem,
        CwMenuTriggerFor,
        CwPriorityIcon,
        NgIcon,
      ],
    }),
    applicationConfig({ providers: [provideIcons({ phosphorDotsThreeBold })] }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration for kanban examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Interface StoryTask
 *
 * @description
 * Task displayed by the board examples.
 */
interface StoryTask {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable task identifier.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property name
   *
   * @description
   * Displayed task name.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property status
   *
   * @description
   * Column identifier of the task.
   *
   * @type {string}
   * @readonly
   */
  readonly status: string;

  /**
   * Property priority
   *
   * @description
   * Task priority used for swimlanes.
   *
   * @type {CwPriorityKey}
   * @readonly
   */
  readonly priority: CwPriorityKey;

  /**
   * Property tags
   *
   * @description
   * Labels displayed on the card.
   *
   * @type {readonly string[]}
   * @readonly
   */
  readonly tags: readonly string[];

  /**
   * Property due
   *
   * @description
   * Displayed due date.
   *
   * @type {string}
   * @readonly
   */
  readonly due: string;

  /**
   * Property late
   *
   * @description
   * Whether the task is overdue.
   *
   * @type {boolean | undefined}
   * @readonly
   */
  readonly late?: boolean;

  /**
   * Property assignees
   *
   * @description
   * Names of assigned people.
   *
   * @type {readonly string[]}
   * @readonly
   */
  readonly assignees: readonly string[];
  // #endregion
}

/**
 * Function light
 *
 * @description
 * Finds the light theme section of the story canvas.
 *
 * @param {HTMLElement} canvasElement - Canvas containing the themed examples.
 * @returns {HTMLElement} Light theme section.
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
 * Constant columns
 *
 * @description
 * Columns displayed by the board.
 *
 * @type {CwKanbanColumn[]}
 */
const columns: CwKanbanColumn[] = [
  { id: 'todo', label: 'À faire', status: 'todo' },
  { id: 'progress', label: 'En cours', status: 'progress' },
  { id: 'blocked', label: 'Bloqué', status: 'blocked' },
  { id: 'done', label: 'Terminé', status: 'done' },
  { id: 'waiting', label: 'En attente', status: 'waiting' },
];

/**
 * Constant lanes
 *
 * @description
 * Priority swimlanes displayed by the board.
 *
 * @type {CwKanbanLane[]}
 */
const lanes: CwKanbanLane[] = [
  { id: 'urgente', label: 'Urgente' },
  { id: 'haute', label: 'Haute' },
  { id: 'moyenne', label: 'Normale' },
  { id: 'basse', label: 'Basse' },
];

/**
 * Constant tasks
 *
 * @description
 * Sample tasks displayed by the board.
 *
 * @type {StoryTask[]}
 */
const tasks: StoryTask[] = [
  {
    id: 'CAD-488',
    name: 'Importer les espaces depuis un export JSON',
    status: 'todo',
    priority: 'moyenne',
    tags: ['Import'],
    due: '26 nov.',
    assignees: ['Inès Duval', 'Léa Martin', 'Karim Benali', 'Samuel Roux'],
  },
  {
    id: 'CAD-485',
    name: 'Ajouter les notifications par e-mail',
    status: 'todo',
    priority: 'basse',
    tags: [],
    due: '24 nov.',
    assignees: [],
  },
  {
    id: 'CAD-482',
    name: "Corriger l'export CSV des tâches",
    status: 'progress',
    priority: 'haute',
    tags: ['API'],
    due: "Aujourd'hui",
    assignees: ['Léa Martin', 'Karim Benali'],
  },
  {
    id: 'CAD-479',
    name: 'Maquetter la vue Calendrier',
    status: 'progress',
    priority: 'moyenne',
    tags: ['Design'],
    due: '18 nov.',
    assignees: ['Inès Duval'],
  },
  {
    id: 'CAD-471',
    name: 'Migrer les pièces jointes vers un stockage compatible S3',
    status: 'progress',
    priority: 'urgente',
    tags: [],
    due: '9 nov.',
    late: true,
    assignees: ['Karim Benali'],
  },
  {
    id: 'CAD-466',
    name: "Rédiger la doc d'installation Docker",
    status: 'done',
    priority: 'basse',
    tags: ['Docs'],
    due: '7 nov.',
    assignees: ['Léa Martin'],
  },
  {
    id: 'CAD-462',
    name: 'Corriger le tri des sous-tâches',
    status: 'done',
    priority: 'moyenne',
    tags: [],
    due: '5 nov.',
    assignees: ['Samuel Roux'],
  },
  {
    id: 'CAD-458',
    name: 'Valider le contrat du stockage',
    status: 'waiting',
    priority: 'moyenne',
    tags: [],
    due: '30 nov.',
    assignees: ['Inès Duval'],
  },
];

/**
 * Constant accessors
 *
 * @description
 * Functions used to read task fields.
 *
 * @type {{ id: (task: StoryTask) => string; status: (task: StoryTask) => string; priority: (task: StoryTask) => string; label: (task: StoryTask) => string; done: (task: StoryTask) => boolean; }}
 */
const accessors: {
  id: (task: StoryTask) => string;
  status: (task: StoryTask) => string;
  priority: (task: StoryTask) => string;
  label: (task: StoryTask) => string;
  done: (task: StoryTask) => boolean;
} = {
  id: (task: StoryTask): string => task.id,
  status: (task: StoryTask): string => task.status,
  priority: (task: StoryTask): string => task.priority,
  label: (task: StoryTask): string => `${task.id} — ${task.name}`,
  done: (task: StoryTask): boolean => task.status === 'done',
};

/**
 * Constant props
 *
 * @description
 * Shared board data and task accessors.
 *
 * @type {typeof accessors & { columns: CwKanbanColumn[]; lanes: CwKanbanLane[]; tasks: StoryTask[]; limits: { progress: number }; priorityLabels: typeof CW_PRIORITY_LABELS; }}
 */
const props: typeof accessors & {
  columns: CwKanbanColumn[];
  lanes: CwKanbanLane[];
  tasks: StoryTask[];
  limits: { progress: number };
  priorityLabels: typeof CW_PRIORITY_LABELS;
} = {
  columns,
  lanes,
  tasks,
  ...accessors,
  limits: { progress: 2 },
  priorityLabels: CW_PRIORITY_LABELS,
};

/* The card content, as the webapp's task card draws it (mockup `App.dc.html`, vue Tableau). */
/**
 * Constant CARD
 *
 * @description
 * Projected card template with task details.
 *
 * @type {string}
 */
const CARD: string = `
  <ng-template cwKanbanCard [cwKanbanCardOf]="tasks" let-task let-density="density">
    @if (density === 'compact') {
      <p class="min-w-0 flex-1 truncate text-sm font-medium" [class.text-muted-foreground]="task.status === 'done'" [attr.title]="task.name">{{ task.name }}</p>
      <cw-priority-icon [priority]="task.priority" />
      @if (task.assignees[0]; as person) { <cw-avatar size="xs" [name]="person" /> }
    } @else {
      <div class="flex items-center justify-between gap-2">
        <span class="font-mono text-xs whitespace-nowrap text-muted-foreground">{{ task.id }}</span>
        <span class="flex items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground"><cw-priority-icon [priority]="task.priority" size="3.5" />{{ priorityLabels[task.priority] }}</span>
      </div>
      <p class="line-clamp-2 text-sm font-medium" [class.text-muted-foreground]="task.status === 'done'">{{ task.name }}</p>
      @if (task.tags.length) {
        <div class="flex flex-wrap gap-1">
          @for (tag of task.tags; track tag) { <span cwBadge variant="outline">{{ tag }}</span> }
        </div>
      }
      <div class="flex h-6 items-center gap-2 whitespace-nowrap">
        <span class="text-xs font-medium" [class.text-grenat-text]="task.late" [class.text-muted-foreground]="!task.late">
          {{ task.due }}@if (task.late) {<span class="sr-only"> (en retard)</span>}
        </span>
        <span class="flex-1"></span>
        @if (task.assignees.length) {
          <cw-avatar-group>
            @for (person of task.assignees; track person) { <cw-avatar [name]="person" /> }
          </cw-avatar-group>
        }
      </div>
    }
  </ng-template>`;

/* A region per theme: its name must be unique on the page. */
/**
 * Constant NAME
 *
 * @description
 * Theme-specific accessible name for the board.
 *
 * @type {string}
 */
const NAME: string = `[ariaLabel]="'Tableau de Sprint 14' + (cwTheme === 'dark' ? ', thème sombre' : '')"`;

/** Detailed board: limit of 2 exceeded on « En cours », an empty column, « En attente » folded. */
export const Detailed: Story = {
  render: () => ({
    props: { ...props, collapsed: ['waiting'] },
    template: `
      <cw-kanban ${NAME} [columns]="columns" [items]="tasks" [trackBy]="id" [groupBy]="status"
        [itemLabel]="label" [dimmedBy]="done" [wipLimits]="limits" [columnWidth]="236"
        [collapsedColumns]="collapsed" class="w-full">
        ${CARD}
        <ng-template cwKanbanEmpty><div class="text-sm font-medium">Aucune tâche bloquée</div></ng-template>
      </cw-kanban>`,
  }),
};

/** A lifted card keeps its content and pointer position while moving between columns. */
export const DragPreview: Story = {
  render: () => ({
    props,
    template: `
      <cw-kanban ${NAME} [columns]="columns.slice(0, 3)" [items]="tasks" [trackBy]="id"
        [groupBy]="status" [itemLabel]="label" [columnWidth]="236" class="w-full">
        ${CARD}
      </cw-kanban>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const theme of ['light', 'dark']) {
      const section: HTMLElement | null = canvasElement.querySelector<HTMLElement>(
        `[data-theme="${theme}"]`,
      );
      if (!section) throw new Error('Theme section missing');
      const card: HTMLElement = within(section).getByRole('article', { name: /^CAD-488/ });
      card.scrollIntoView({ block: 'center', inline: 'nearest' });
      await waitFor(() => expect(getComputedStyle(card).opacity).toBe('1'));
      const before: DOMRect = card.getBoundingClientRect();
      const start: { clientX: number; clientY: number } = {
        clientX: before.left + before.width / 2,
        clientY: before.top + before.height / 2,
      };
      const end: { clientX: number; clientY: number } = {
        clientX: Math.min(start.clientX + 260, window.innerWidth - 20),
        clientY: Math.min(start.clientY + 100, window.innerHeight - 20),
      };
      const mouse: (type: string, at: { clientX: number; clientY: number }) => MouseEvent = (
        type: string,
        at: { clientX: number; clientY: number },
      ): MouseEvent =>
        new MouseEvent(type, {
          bubbles: true,
          cancelable: true,
          button: 0,
          buttons: type === 'mouseup' ? 0 : 1,
          detail: 1,
          ...at,
        });
      const frame: () => Promise<void> = () =>
        new Promise((resolve) => {
          requestAnimationFrame(() => {
            resolve();
          });
        });
      try {
        card.dispatchEvent(mouse('mousedown', start));
        document.dispatchEvent(
          mouse('mousemove', { clientX: start.clientX + 12, clientY: start.clientY }),
        );
        await frame();
        document.dispatchEvent(mouse('mousemove', end));
        await frame();
        const preview: HTMLElement | null = section.querySelector<HTMLElement>('.cdk-drag-preview');
        const surface: HTMLElement | null =
          preview?.querySelector<HTMLElement>(':scope > article') ?? null;
        if (!preview || !surface) throw new Error('Card preview missing');
        await expect(preview.inert).toBe(true);
        const bounds: DOMRect = preview.getBoundingClientRect();
        await expect(Math.abs(bounds.width - before.width)).toBeLessThan(1);
        await expect(Math.abs(bounds.height - before.height)).toBeLessThan(1);
        await expect(Math.abs(bounds.left - (end.clientX - before.width / 2))).toBeLessThan(2);
        await expect(Math.abs(bounds.top - (end.clientY - before.height / 2))).toBeLessThan(2);
        await expect(getComputedStyle(preview).rotate).toBe('none');
        await expect(getComputedStyle(surface).rotate).toBe(
          window.matchMedia('(prefers-reduced-motion: reduce)').matches ? '0deg' : '1deg',
        );
        await expect(preview.textContent).toContain('CAD-488');
        await expect(preview.textContent).toContain('Importer les espaces depuis un export JSON');
      } finally {
        document.dispatchEvent(mouse('mouseup', end));
      }
      await waitFor(() => expect(section.querySelector('.cdk-drag-preview')).toBeNull());
    }
  },
};

/** The board in a 420 px high frame (`class="h-full"`): every column's track runs to its bottom,
 *  the cards scrolling inside it (mockup `App.dc.html`, the board view). */
export const FillsHeight: Story = {
  render: () => ({
    props,
    template: `
      <div class="flex h-[420px] w-full flex-col">
        <cw-kanban ${NAME} [columns]="columns" [items]="tasks" [trackBy]="id" [groupBy]="status"
          [itemLabel]="label" [columnWidth]="236" class="h-full w-full">
          ${CARD}
        </cw-kanban>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const groups: HTMLElement[] = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('cw-kanban-column[role="group"]'),
    );
    const heights: number[] = groups.map((group) =>
      Math.round(group.getBoundingClientRect().height),
    );
    await expect(new Set(heights).size).toBe(1);
  },
};

/** Compact density: one 34 px line per card. */
export const Compact: Story = {
  render: () => ({
    props,
    template: `
      <cw-kanban ${NAME} density="compact" [columns]="columns" [items]="tasks" [trackBy]="id"
        [groupBy]="status" [itemLabel]="label" [dimmedBy]="done" [wipLimits]="limits"
        [columnWidth]="220" class="w-full">
        ${CARD}
      </cw-kanban>`,
  }),
};

/** A selected card: selected veil and stronger border, its name ends with « sélectionnée ». */
export const Selected: Story = {
  render: () => ({
    props: { ...props, selection: ['CAD-482'] },
    template: `
      <cw-kanban ${NAME} [columns]="columns.slice(0, 2)" [items]="tasks" [trackBy]="id"
        [groupBy]="status" [itemLabel]="label" [(selection)]="selection" class="w-full">
        ${CARD}
      </cw-kanban>`,
  }),
};

/** Swimlanes by priority, compact; the « Haute » lane folded. */
export const Swimlanes: Story = {
  render: () => ({
    props: { ...props, folded: ['haute'] },
    template: `
      <cw-kanban ${NAME} density="compact" [columns]="columns.slice(0, 4)" [items]="tasks"
        [trackBy]="id" [groupBy]="status" [itemLabel]="label" [dimmedBy]="done"
        [lanes]="lanes" [swimlaneBy]="priority" [wipLimits]="limits" [columnWidth]="220"
        [collapsedLanes]="folded" class="w-full">
        ${CARD}
        <ng-template cwKanbanLaneMarker let-lane><cw-priority-icon [priority]="lane.id" /></ng-template>
      </cw-kanban>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      findByRole: (role: string, options?: { name?: string | RegExp }) => Promise<HTMLElement>;
      queryByRole: (role: string) => HTMLElement | null;
    } = within(light(canvasElement));
    const haute: HTMLElement = scope.getByRole('button', { name: /^Haute/ });
    await expect(haute).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(haute);
    await expect(haute).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(scope.getByRole('list', { name: 'En cours, Haute' })).toBeVisible());
    const chevron: HTMLElement | null = haute.querySelector('ng-icon');
    await expect(chevron).not.toBeNull();
    await expect(colorOf(chevron)).toBe(tokenColor(light(canvasElement), 'muted-foreground'));
  },
};

/** Read-only (guests, closed sprint): no dragging, no quick add; an empty column adds no tab stop. */
export const ReadOnly: Story = {
  render: () => ({
    props,
    template: `
      <cw-kanban ${NAME} readonly [columns]="columns.slice(0, 3)" [items]="tasks" [trackBy]="id"
        [groupBy]="status" [itemLabel]="label" class="w-full">
        ${CARD}
      </cw-kanban>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const emptyStates: NodeListOf<HTMLElement> =
      canvasElement.querySelectorAll('[data-kanban-empty]');
    await expect(emptyStates.length).toBeGreaterThan(0);
    for (const emptyState of emptyStates) {
      const column: HTMLElement | null = emptyState.closest('cw-kanban-column');
      if (!column) throw new Error('Empty column missing');
      await expect(column.querySelector('[data-kanban-add]')).toBeNull();
      await expect(column.querySelector('[role="list"]')).not.toHaveAttribute('tabindex');
    }
  },
};

/** The quick add opens from « + », creates on Enter, stays open and closes on Escape. */
export const QuickAdd: Story = {
  render: () => ({
    props: { ...props, created: [] as string[] },
    template: `
      <cw-kanban ${NAME} [columns]="columns.slice(0, 2)" [items]="tasks" [trackBy]="id"
        [groupBy]="status" [itemLabel]="label" (created)="created.push($event.title)" class="w-full">
        ${CARD}
      </cw-kanban>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      findByRole: (role: string, options?: { name?: string | RegExp }) => Promise<HTMLElement>;
      queryByRole: (role: string) => HTMLElement | null;
    } = within(light(canvasElement));
    await userEvent.click(scope.getByRole('button', { name: 'Ajouter une tâche dans À faire' }));
    const field: HTMLElement = await scope.findByRole('textbox', { name: 'Nom de la tâche' });
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.type(field, 'Préparer la démo du sprint{Enter}');
    await expect(field).toHaveValue('');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(scope.queryByRole('textbox')).toBeNull());
  },
};

/** Keyboard move: Space grabs, the arrows move, Space drops; the board shows the card moved. */
export const KeyboardMove: Story = {
  render: () => ({
    props,
    template: `
      <cw-kanban ${NAME} [columns]="columns.slice(0, 3)" [items]="tasks" [trackBy]="id"
        [groupBy]="status" [itemLabel]="label" [wipLimits]="limits" class="w-full">
        ${CARD}
      </cw-kanban>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      findByRole: (role: string, options?: { name?: string | RegExp }) => Promise<HTMLElement>;
      queryByRole: (role: string) => HTMLElement | null;
    } = within(light(canvasElement));
    const card: HTMLElement = scope.getByRole('article', { name: /^CAD-488/ });
    card.focus();
    await userEvent.keyboard(' ');
    await expect(card).toHaveAttribute('data-grabbed');
    await userEvent.keyboard('{ArrowRight}');
    const blocked: HTMLElement = scope.getByRole('list', { name: 'Bloqué' });
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() =>
      expect(within(blocked).getByRole('article', { name: /^CAD-488/ })).toHaveFocus(),
    );
    await userEvent.keyboard(' ');
    await expect(within(blocked).getByRole('article', { name: /^CAD-488/ })).not.toHaveAttribute(
      'data-grabbed',
    );
  },
};

/** Loading: a skeleton per column, named « Chargement du tableau ». */
export const Loading: Story = {
  render: () => ({
    props,
    template: `
      <cw-kanban ${NAME} loading [columns]="columns.slice(0, 4)" [items]="[]" [trackBy]="id"
        [groupBy]="status" [itemLabel]="label" class="w-full" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole: (role: string, options?: { name?: string }) => HTMLElement } = within(
      light(canvasElement),
    );
    await expect(scope.getByRole('status', { name: 'Chargement du tableau' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
  },
};

/**
 * Add requests without the quick add (`quickAdd=false`): « + », the footer and N emit
 * `addRequest`, so the application opens its own creation dialog with the column's status.
 */
export const AddRequest: Story = {
  render: () => ({
    props: { ...props, requested: '' },
    template: `
      <cw-kanban ${NAME} [quickAdd]="false" [columns]="columns.slice(0, 2)" [items]="tasks"
        [trackBy]="id" [groupBy]="status" [itemLabel]="label" class="w-full"
        (addRequest)="requested = $event.column">
        <p cwKanbanToolbar class="text-sm text-muted-foreground" aria-live="polite">Requested: {{ requested || '—' }}</p>
        ${CARD}
      </cw-kanban>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      getByText: (text: string) => HTMLElement;
      queryByRole: (role: string) => HTMLElement | null;
    } = within(light(canvasElement));
    await userEvent.click(scope.getByRole('button', { name: 'Ajouter une tâche dans En cours' }));
    await waitFor(() => expect(scope.getByText('Requested: progress')).toBeVisible());
    await expect(scope.queryByRole('textbox')).toBeNull();
  },
};

/**
 * Card and column menus (mockup `App.dc.html`, task menu and column menu): a right click,
 * Shift + F10 or the Menu key on a card opens the card menu; a right click in a column opens the
 * column menu, also reached from the « … » button of the `cwKanbanColumnMenu` header slot.
 */
export const ContextMenus: Story = {
  render: () => ({
    props: { ...props, picked: '' },
    template: `
      <cw-kanban ${NAME} [columns]="columns.slice(0, 3)" [items]="tasks" [trackBy]="id"
        [groupBy]="status" [itemLabel]="label" [cardMenu]="cardMenu" [columnMenu]="columnMenu"
        class="w-full">
        <p cwKanbanToolbar class="text-sm text-muted-foreground" aria-live="polite">Last action: {{ picked || '—' }}</p>
        ${CARD}
        <ng-template cwKanbanColumnMenu let-column>
          <button cwButton variant="ghost" size="icon-xs" class="text-muted-foreground"
            [attr.aria-label]="'Actions de la colonne ' + column.label" [cwMenuTriggerFor]="columnMenu">
            <ng-icon name="phosphorDotsThreeBold" aria-hidden="true" />
          </button>
        </ng-template>
      </cw-kanban>
      <cw-menu #cardMenu ariaLabel="Actions de la tâche">
        <button cwMenuItem (triggered)="picked = 'Ouvrir ' + cardMenu.data()?.id">Ouvrir</button>
        <button cwMenuItem (triggered)="picked = 'Copier le lien ' + cardMenu.data()?.id">Copier le lien</button>
      </cw-menu>
      <cw-menu #columnMenu ariaLabel="Actions de la colonne">
        <button cwMenuItem (triggered)="picked = 'Nouvelle tâche dans « ' + columnMenu.data()?.label + ' »'">Nouvelle tâche dans la colonne</button>
        <button cwMenuItem (triggered)="picked = 'Masquer ' + columnMenu.data()?.label">Masquer la colonne</button>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      getByText: (text: string) => HTMLElement;
    } = within(light(canvasElement));
    const page: {
      findByRole: (role: string, options?: { name?: string }) => Promise<HTMLElement>;
    } = within(document.body);
    const card: HTMLElement = scope.getByRole('article', { name: /^CAD-482/ });
    card.focus();
    await userEvent.keyboard('{Shift>}{F10}{/Shift}');
    const open: HTMLElement = await page.findByRole('menuitem', { name: 'Ouvrir' });
    await waitFor(() => expect(open).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(scope.getByText('Last action: Ouvrir CAD-482')).toBeVisible());
  },
};

/**
 * Card actions slot (`cwKanbanCardActions`): a « … » button over each card's top right corner,
 * shown on hover or focus and always on a touch screen, that opens the card menu on its card
 * (`openMenu`). It sits beside the focusable card, so it is not a nested control and its click
 * does not open the card; only the card holding the tab stop puts it in the tab order.
 */
export const CardActions: Story = {
  render: () => ({
    props: { ...props, picked: '' },
    template: `
      <cw-kanban ${NAME} [columns]="columns.slice(0, 3)" [items]="tasks" [trackBy]="id"
        [groupBy]="status" [itemLabel]="label" [cardMenu]="cardMenu" class="w-full">
        <p cwKanbanToolbar class="text-sm text-muted-foreground" aria-live="polite">Last action: {{ picked || '—' }}</p>
        ${CARD}
        <ng-template cwKanbanCardActions let-task let-openMenu="openMenu" let-tabIndex="tabIndex">
          <button cwButton variant="ghost" size="icon-xs" class="text-muted-foreground"
            aria-haspopup="menu" [tabindex]="tabIndex" [attr.aria-label]="'Actions de ' + task.id"
            (click)="openMenu($any($event.currentTarget))"
            (keydown.enter)="$event.preventDefault(); openMenu($any($event.currentTarget), true)">
            <ng-icon name="phosphorDotsThreeBold" aria-hidden="true" />
          </button>
        </ng-template>
      </cw-kanban>
      <cw-menu #cardMenu ariaLabel="Actions de la tâche">
        <button cwMenuItem (triggered)="picked = 'Ouvrir ' + cardMenu.data()?.id">Ouvrir</button>
        <button cwMenuItem (triggered)="picked = 'Copier le lien ' + cardMenu.data()?.id">Copier le lien</button>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      getByText: (text: string) => HTMLElement;
    } = within(light(canvasElement));
    const page: {
      findByRole: (role: string, options?: { name?: string }) => Promise<HTMLElement>;
    } = within(document.body);
    const trigger: HTMLElement = scope.getByRole('button', { name: 'Actions de CAD-482' });
    // Escape gives the focus back to the « … » button, the element handed to `openMenu`.
    await userEvent.click(trigger);
    await page.findByRole('menuitem', { name: 'Ouvrir' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.click(trigger);
    await userEvent.click(await page.findByRole('menuitem', { name: 'Copier le lien' }));
    await waitFor(() =>
      expect(scope.getByText('Last action: Copier le lien CAD-482')).toBeVisible(),
    );
  },
};

/**
 * Constant longTasks
 *
 * @description
 * Tasks with names long enough to wrap and the longest priority words, for the card actions slot.
 *
 * @type {StoryTask[]}
 */
const longTasks: StoryTask[] = [
  {
    id: 'CAD-471',
    name: 'Migrer les pièces jointes vers un stockage compatible S3 et reprendre les envois interrompus',
    status: 'progress',
    priority: 'urgente',
    tags: ['API'],
    due: '9 nov.',
    assignees: ['Karim Benali', 'Léa Martin'],
  },
  {
    id: 'CAD-488',
    name: 'Importer les espaces, les listes et les tâches depuis un export JSON',
    status: 'todo',
    priority: 'moyenne',
    tags: ['Import'],
    due: '26 nov.',
    assignees: ['Inès Duval'],
  },
  {
    id: 'CAD-1482',
    name: "Corriger l'export CSV des tâches quand le nom contient un point-virgule",
    status: 'progress',
    priority: 'haute',
    tags: [],
    due: '28 nov.',
    assignees: [],
  },
];

/**
 * Function clipped
 *
 * @description
 * Cuts a box to the boxes of the ancestors, up to the card, that hide their overflow: a truncated
 * name (`truncate`) or a visually hidden text (`sr-only`) only draws inside them.
 *
 * @param {DOMRect} rect - Box of a text run or a graphic.
 * @param {Element} from - Element holding that text run or graphic.
 * @param {HTMLElement} card - Card frame where the walk up stops.
 * @returns {DOMRect} The part of the box that can be drawn, possibly empty.
 */
function clipped(rect: DOMRect, from: Element, card: HTMLElement): DOMRect {
  let left: number = rect.left;
  let top: number = rect.top;
  let right: number = rect.right;
  let bottom: number = rect.bottom;
  for (let element: Element | null = from; element && element !== card;) {
    if (getComputedStyle(element).overflowX !== 'visible') {
      const box: DOMRect = element.getBoundingClientRect();
      left = Math.max(left, box.left);
      top = Math.max(top, box.top);
      right = Math.min(right, box.right);
      bottom = Math.min(bottom, box.bottom);
    }
    element = element.parentElement;
  }
  return new DOMRect(left, top, Math.max(0, right - left), Math.max(0, bottom - top));
}

/**
 * Function contentRects
 *
 * @description
 * Collects the boxes a reader sees on a card: each run of text and each icon or image, without the
 * padding of the elements around them.
 *
 * @param {HTMLElement} card - Card frame (`article`) whose content is measured.
 * @returns {DOMRect[]} Boxes of the visible text and graphics of the card.
 */
function contentRects(card: HTMLElement): DOMRect[] {
  const rects: DOMRect[] = [];
  const walker: TreeWalker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
  for (let node: Node | null = walker.nextNode(); node; node = walker.nextNode()) {
    const parent: Element | null = node.parentElement;
    if (!node.textContent?.trim() || !parent) continue;
    const range: Range = document.createRange();
    range.selectNodeContents(node);
    for (const rect of Array.from(range.getClientRects())) rects.push(clipped(rect, parent, card));
  }
  card.querySelectorAll('svg, img').forEach((graphic) => {
    rects.push(clipped(graphic.getBoundingClientRect(), graphic, card));
  });
  // Visually hidden text (`sr-only`) is clipped to a 1 px box: nothing is drawn there.
  return rects.filter((rect) => rect.width > 1 && rect.height > 1);
}

/**
 * Function roomOverflows
 *
 * @description
 * Lists the parts of a card that sit on the actions button's band and may lay their content out
 * under the button: each direct child element whose content box, or each direct run of text whose
 * line box (the card's content box), reaches past the button's left edge. It catches what the
 * drawn text alone can miss, a line that happens to wrap before the button but could fill it.
 *
 * @param {HTMLElement} card - Card frame (`article`) holding the card template.
 * @param {DOMRect} button - Box of the actions button.
 * @returns {string[]} Descriptions of the parts without room, empty when every part keeps it.
 */
function roomOverflows(card: HTMLElement, button: DOMRect): string[] {
  const cardBox: DOMRect = card.getBoundingClientRect();
  const cardStyle: CSSStyleDeclaration = getComputedStyle(card);
  const cardRight: number =
    cardBox.right - parseFloat(cardStyle.paddingRight) - parseFloat(cardStyle.borderRightWidth);
  const overflows: string[] = [];
  for (const node of Array.from(card.childNodes)) {
    let band: DOMRect | null = null;
    let right: number = cardRight;
    if (node instanceof HTMLElement) {
      band = node.getBoundingClientRect();
      right = band.right - parseFloat(getComputedStyle(node).paddingRight);
    } else if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
      const range: Range = document.createRange();
      range.selectNodeContents(node);
      band = range.getBoundingClientRect();
    }
    if (!band || band.height === 0 || band.top >= button.bottom || band.bottom <= button.top) {
      continue;
    }
    if (right > button.left)
      overflows.push(`${node.nodeName} ends at ${String(right)}, button at ${String(button.left)}`);
  }
  return overflows;
}

/**
 * Function expectActionsBesideContent
 *
 * @description
 * Asserts that the actions button of every card in the canvas, in both themes, is drawn, covers
 * none of the card's text or icons, and that the card keeps room for it on the button's band.
 *
 * @param {HTMLElement} canvasElement - Canvas containing the themed boards.
 * @returns {Promise<void>} Resolves once every card has been checked.
 */
async function expectActionsBesideContent(canvasElement: HTMLElement): Promise<void> {
  const items: HTMLElement[] = Array.from(
    canvasElement.querySelectorAll<HTMLElement>('[role="listitem"]'),
  );
  await expect(items.length).toBe(longTasks.length * 2);
  for (const item of items) {
    const card: HTMLElement = within(item).getByRole('article');
    // The card slides in (`animate-item-in`) while its actions slot does not: measure at rest.
    await Promise.all(card.getAnimations().map((animation) => animation.finished));
    const button: DOMRect = within(item).getByRole('button').getBoundingClientRect();
    await expect(button.width).toBeGreaterThan(0);
    const covered: DOMRect[] = contentRects(card).filter(
      (rect) =>
        rect.left < button.right &&
        rect.right > button.left &&
        rect.top < button.bottom &&
        rect.bottom > button.top,
    );
    await expect(covered).toEqual([]);
    await expect(roomOverflows(card, button)).toEqual([]);
  }
}

/* The card actions template of the long-name stories. */
/**
 * Constant LONG_ACTIONS
 *
 * @description
 * Card actions slot with one ghost « … » button.
 *
 * @type {string}
 */
const LONG_ACTIONS: string = `
  <ng-template cwKanbanCardActions let-task let-openMenu="openMenu" let-tabIndex="tabIndex">
    <button cwButton variant="ghost" size="icon-xs" class="text-muted-foreground"
      aria-haspopup="menu" [tabindex]="tabIndex" [attr.aria-label]="'Actions de ' + task.id"
      (click)="openMenu($any($event.currentTarget))">
      <ng-icon name="phosphorDotsThreeBold" aria-hidden="true" />
    </button>
  </ng-template>`;

/**
 * Long names and the widest priority words in the narrowest columns (200 px) with the card actions
 * slot: the « … » button keeps its own room at the end of the first row, beside the priority.
 */
export const CardActionsLongNames: Story = {
  render: () => ({
    props: { ...props, tasks: longTasks },
    template: `
      <cw-kanban ${NAME} [columns]="columns.slice(0, 2)" [items]="tasks" [trackBy]="id"
        [groupBy]="status" [itemLabel]="label" [cardMenu]="cardMenu" [columnWidth]="200"
        class="w-full">
        ${CARD}
        ${LONG_ACTIONS}
      </cw-kanban>
      <cw-menu #cardMenu ariaLabel="Actions de la tâche">
        <button cwMenuItem>Ouvrir</button>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expectActionsBesideContent(canvasElement);
  },
};

/**
 * A detailed card template that is only text (`{{ task.name }}`), without an element to hold a
 * first row: the card keeps the button's room on its whole right side.
 */
export const CardActionsTextOnly: Story = {
  render: () => ({
    props: { ...props, tasks: longTasks },
    template: `
      <cw-kanban ${NAME} [columns]="columns.slice(0, 2)" [items]="tasks" [trackBy]="id"
        [groupBy]="status" [itemLabel]="label" [cardMenu]="cardMenu" [columnWidth]="200"
        class="w-full">
        <ng-template cwKanbanCard [cwKanbanCardOf]="tasks" let-task>{{ task.name }}</ng-template>
        ${LONG_ACTIONS}
      </cw-kanban>
      <cw-menu #cardMenu ariaLabel="Actions de la tâche">
        <button cwMenuItem>Ouvrir</button>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expectActionsBesideContent(canvasElement);
  },
};

/**
 * A detailed card template whose first element is empty or short (a one-letter marker) and is
 * followed by the long name, which then starts within the button's band: the room is kept on the
 * whole card, so the name still ends before the button.
 */
export const CardActionsShortFirstRow: Story = {
  render: () => ({
    props: { ...props, tasks: longTasks },
    template: `
      <cw-kanban ${NAME} [columns]="columns.slice(0, 2)" [items]="tasks" [trackBy]="id"
        [groupBy]="status" [itemLabel]="label" [cardMenu]="cardMenu" [columnWidth]="200"
        class="w-full">
        <ng-template cwKanbanCard [cwKanbanCardOf]="tasks" let-task>
          @if (task.status === 'todo') {
            <span class="font-mono text-xs text-muted-foreground">#</span>
          } @else {
            <span></span>
          }
          <p class="text-sm font-medium">{{ task.name }}</p>
        </ng-template>
        ${LONG_ACTIONS}
      </cw-kanban>
      <cw-menu #cardMenu ariaLabel="Actions de la tâche">
        <button cwMenuItem>Ouvrir</button>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expectActionsBesideContent(canvasElement);
  },
};

/** The same cards in compact density: the button keeps its room at the end of the line. */
export const CardActionsCompact: Story = {
  render: () => ({
    props: { ...props, tasks: longTasks },
    template: `
      <cw-kanban ${NAME} density="compact" [columns]="columns.slice(0, 2)" [items]="tasks"
        [trackBy]="id" [groupBy]="status" [itemLabel]="label" [cardMenu]="cardMenu"
        [columnWidth]="200" class="w-full">
        ${CARD}
        ${LONG_ACTIONS}
      </cw-kanban>
      <cw-menu #cardMenu ariaLabel="Actions de la tâche">
        <button cwMenuItem>Ouvrir</button>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expectActionsBesideContent(canvasElement);
  },
};

/**
 * Function expectEmptyStatesAtTop
 *
 * @description
 * Checks both themes for top-aligned empty content, a full-height drop list, and a footer aligned
 * with the populated column's add action.
 *
 * @param {HTMLElement} canvasElement - Canvas containing the themed boards.
 * @returns {Promise<void>} Resolves once every empty column has been checked.
 */
async function expectEmptyStatesAtTop(canvasElement: HTMLElement): Promise<void> {
  const layers: HTMLElement[] = Array.from(
    canvasElement.querySelectorAll<HTMLElement>('[data-kanban-empty]'),
  );
  await expect(layers.length).toBe(4);
  for (const layer of layers) {
    const list: HTMLElement | null = layer.parentElement;
    const body: HTMLElement | null = list?.parentElement ?? null;
    const group: HTMLElement | null = layer.closest<HTMLElement>('cw-kanban-column');
    const first: Element | null = layer.firstElementChild;
    const footer: HTMLElement | null =
      group?.querySelector(':scope > button[data-kanban-add]') ?? null;
    const populated: HTMLElement | null =
      group?.parentElement?.querySelector(
        'cw-kanban-column:has([data-kanban-card]) > button[data-kanban-add]',
      ) ?? null;
    if (!body || !group || !list || !first || !footer || !populated)
      throw new Error('Empty column parts missing');
    layer.scrollIntoView({ block: 'center' });
    const bodyRect: DOMRect = body.getBoundingClientRect();
    const listRect: DOMRect = list.getBoundingClientRect();
    const header: DOMRect = group.firstElementChild?.getBoundingClientRect() ?? bodyRect;
    await expect(bodyRect.height).toBeGreaterThan(0);
    await expect(header.bottom).toBeLessThanOrEqual(bodyRect.top + 1);
    const contentTop: number = first.getBoundingClientRect().top;
    await expect(contentTop).toBeGreaterThanOrEqual(bodyRect.top);
    await expect(contentTop - bodyRect.top).toBeLessThanOrEqual(24);
    await expect(
      Math.abs(footer.getBoundingClientRect().bottom - populated.getBoundingClientRect().bottom),
    ).toBeLessThanOrEqual(1);
    await expect(layer.querySelector('button')).toBeNull();
    await expect(Math.abs(listRect.top - bodyRect.top)).toBeLessThanOrEqual(1);
    await expect(Math.abs(listRect.bottom - bodyRect.bottom)).toBeLessThanOrEqual(1);
    await expect(Math.abs(listRect.width - bodyRect.width)).toBeLessThanOrEqual(1);
    const text: DOMRect =
      layer.querySelector<HTMLElement>('.text-sm')?.getBoundingClientRect() ?? bodyRect;
    const onText: Element | null = document.elementFromPoint(
      text.left + text.width / 2,
      text.top + text.height / 2,
    );
    await expect(onText?.closest('.cdk-drop-list')).toBe(list);
    const add: DOMRect = footer.getBoundingClientRect();
    const onButton: Element | null = document.elementFromPoint(
      add.left + add.width / 2,
      add.top + add.height / 2,
    );
    await expect(onButton?.closest('button')).toBe(footer);
  }
}

/**
 * Function expectDropIntoEmptyColumn
 *
 * @description
 * Grabs the first card of the light board with the keyboard, moves it one column to the right into
 * an empty column and drops it there.
 *
 * @param {HTMLElement} canvasElement - Canvas containing the themed boards.
 * @returns {Promise<void>} Resolves once the card sits in the formerly empty column.
 */
async function expectDropIntoEmptyColumn(canvasElement: HTMLElement): Promise<void> {
  const scope: {
    getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
  } = within(light(canvasElement));
  const card: HTMLElement = scope.getByRole('article', { name: /^CAD-488/ });
  card.focus();
  await userEvent.keyboard(' ');
  await expect(card).toHaveAttribute('data-grabbed');
  await userEvent.keyboard('{ArrowRight}');
  const blocked: HTMLElement = scope.getByRole('list', { name: 'Bloqué' });
  await waitFor(() =>
    expect(within(blocked).getByRole('article', { name: /^CAD-488/ })).toHaveFocus(),
  );
  await userEvent.keyboard(' ');
  await expect(within(blocked).getByRole('article', { name: /^CAD-488/ })).not.toHaveAttribute(
    'data-grabbed',
  );
}

/**
 * Constant emptyColumnsProps
 *
 * @description
 * Board data of the empty column stories: « À faire » keeps its cards, « Bloqué » and « Terminé » are empty.
 *
 * @type {typeof props & { emptyColumns: CwKanbanColumn[]; todoTasks: StoryTask[] }}
 */
const emptyColumnsProps: typeof props & {
  emptyColumns: CwKanbanColumn[];
  todoTasks: StoryTask[];
} = {
  ...props,
  emptyColumns: [columns[0], columns[2], columns[3]],
  todoTasks: tasks.filter((task: StoryTask): boolean => task.status === 'todo'),
};

/**
 * Function emptyColumnsTemplate
 *
 * @description
 * A board of one filled column and two empty ones in a frame whose height is substituted.
 *
 * @param {string} height - Tailwind height class of the frame.
 * @returns {string} Story template.
 */
function emptyColumnsTemplate(height: string): string {
  return `
  <div class="flex ${height} w-full flex-col">
    <cw-kanban ${NAME} [columns]="emptyColumns" [items]="todoTasks" [trackBy]="id"
      [groupBy]="status" [itemLabel]="label" [columnWidth]="236" class="h-full w-full">
      ${CARD}
    </cw-kanban>
  </div>`;
}

/** Empty columns in a short frame keep their message at the top and add action in the footer. */
export const EmptyColumnsShort: Story = {
  render: () => ({
    props: emptyColumnsProps,
    template: emptyColumnsTemplate('h-[300px]'),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expectEmptyStatesAtTop(canvasElement);
    const board: HTMLElement = light(canvasElement);
    const list: HTMLElement = within(board).getByRole('list', { name: 'Bloqué' });
    const footer: HTMLElement | null =
      list.closest('cw-kanban-column')?.querySelector(':scope > button[data-kanban-add]') ?? null;
    if (!footer) throw new Error('Empty column footer missing');
    await userEvent.click(footer);
    const field: HTMLElement = await within(board).findByRole('textbox', {
      name: 'Nom de la tâche',
    });
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(board).queryByRole('textbox')).toBeNull());
    await expectDropIntoEmptyColumn(canvasElement);
  },
};

/** Empty columns in a tall frame keep their message at the top and add action in the footer. */
export const EmptyColumnsTall: Story = {
  render: () => ({
    props: emptyColumnsProps,
    template: emptyColumnsTemplate('h-[720px]'),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expectEmptyStatesAtTop(canvasElement);
    await expectDropIntoEmptyColumn(canvasElement);
  },
};

/**
 * Function expectOverflowingEmptyStateReachable
 *
 * @description
 * Asserts, in both themes, that an empty state taller than its column body sits in the drop list
 * (the scroll container), starts below the header, leaves the list as the pointer target, scrolls
 * natively, and keeps the footer action reachable and clickable.
 *
 * @param {HTMLElement} canvasElement - Canvas containing the themed boards.
 * @returns {Promise<void>} Resolves once both boards have been checked.
 */
async function expectOverflowingEmptyStateReachable(canvasElement: HTMLElement): Promise<void> {
  const layers: HTMLElement[] = Array.from(
    canvasElement.querySelectorAll<HTMLElement>('[data-kanban-empty]'),
  );
  await expect(layers.length).toBe(2);
  for (const layer of layers) {
    const list: HTMLElement | null = layer.parentElement;
    const group: HTMLElement | null = layer.closest<HTMLElement>('cw-kanban-column');
    const first: Element | null = layer.firstElementChild;
    const button: HTMLElement | null =
      group?.querySelector(':scope > button[data-kanban-add]') ?? null;
    if (!list || !group || !first || !button) throw new Error('Empty column parts missing');
    await expect(list).toHaveClass('cdk-drop-list');
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    list.scrollIntoView({ block: 'center' });
    const header: DOMRect =
      group.firstElementChild?.getBoundingClientRect() ?? list.getBoundingClientRect();
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight + 40);
    await expect(list.scrollTop).toBe(0);
    await expect(list.getBoundingClientRect().top).toBeGreaterThanOrEqual(header.bottom - 1);
    await expect(first.getBoundingClientRect().top).toBeGreaterThanOrEqual(header.bottom);
    const title: DOMRect = first.getBoundingClientRect();
    const onTitle: Element | null = document.elementFromPoint(
      title.left + title.width / 2,
      title.top + title.height / 2,
    );
    await expect(onTitle?.closest('.cdk-drop-list')).toBe(list);
    await expect(button.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      list.getBoundingClientRect().bottom,
    );
    list.scrollTop = 40;
    await expect(list.scrollTop).toBe(40);
    list.scrollTop = 0;
    list.focus();
    await expect(list).toHaveFocus();
    const reach: DOMRect = button.getBoundingClientRect();
    const onButton: Element | null = document.elementFromPoint(
      reach.left + reach.width / 2,
      reach.top + reach.height / 2,
    );
    await expect(onButton?.closest('button')).toBe(button);
    list.scrollTop = 0;
  }
  const scope: { getByText: (text: string) => HTMLElement } = within(light(canvasElement));
  const lightButton: HTMLElement | null = light(canvasElement).querySelector<HTMLElement>(
    'cw-kanban-column > button[data-kanban-add]',
  );
  if (!lightButton) throw new Error('Add button missing');
  lightButton.scrollIntoView({ block: 'nearest' });
  await userEvent.click(lightButton);
  await waitFor(() => expect(scope.getByText('Requested: blocked')).toBeVisible());
}
/** An empty column shorter than its long empty text: the text starts below the header, the drop
 *  list scrolls natively and the footer action stays reachable. */
export const EmptyColumnShortFrame: Story = {
  render: () => ({
    props: { ...props, emptyColumns: [columns[2]], none: [] as StoryTask[], requested: '' },
    template: `
      <div class="flex h-[180px] w-full flex-col">
        <cw-kanban ${NAME} [columns]="emptyColumns" [items]="none" [trackBy]="id"
          [groupBy]="status" [itemLabel]="label" [columnWidth]="236" class="h-full w-full"
          (addRequest)="requested = $event.column">
          <p cwKanbanToolbar class="text-sm text-muted-foreground" aria-live="polite">Requested: {{ requested || '—' }}</p>
          ${CARD}
          <ng-template cwKanbanEmpty>
            <div class="text-sm font-medium">Aucune tâche bloquée pour le moment</div>
            <p class="text-xs/relaxed text-muted-foreground">Quand une tâche est bloquée par une autre, elle apparaît ici avec la raison du blocage et la personne à contacter. Glissez une carte ici ou créez-en une.</p>
            <p class="text-xs/relaxed text-muted-foreground">{{ 'IdentifiantNonSécable'.repeat(12) }}</p>
          </ng-template>
        </cw-kanban>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // Scrolling, the empty column is a Tab stop so a keyboard user can scroll it.
    const list: HTMLElement | null | undefined =
      light(canvasElement).querySelector('[data-kanban-empty]')?.parentElement;
    await waitFor(() => expect(list).toHaveAttribute('tabindex', '0'));
    await expectOverflowingEmptyStateReachable(canvasElement);
  },
};

/**
 * Function hoverBackgrounds
 *
 * @description
 * Lists the background colours that the page's `:hover` rules give an element, read from the
 * style sheets: a synthetic pointer event does not set `:hover`, so the rule is checked instead.
 *
 * @param {Element} element - Element whose hover rules are read.
 * @returns {string[]} Declared `background-color` values of the matching hover rules.
 */
function hoverBackgrounds(element: Element): string[] {
  const found: string[] = [];
  const visit: (rules: CSSRuleList, parent: string) => void = (
    rules: CSSRuleList,
    parent: string,
  ): void => {
    for (const rule of Array.from(rules)) {
      let selector: string = parent;
      if (rule instanceof CSSStyleRule) {
        selector = parent ? rule.selectorText.replaceAll('&', parent) : rule.selectorText;
        const base: string = selector.replaceAll(':hover', '');
        let matches: boolean;
        try {
          matches = selector.includes(':hover') && element.matches(base);
        } catch {
          matches = false;
        }
        const color: string = rule.style.getPropertyValue('background-color');
        if (matches && color) found.push(color.trim());
      }
      if ('cssRules' in rule) visit((rule as CSSGroupingRule).cssRules, selector);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      visit(sheet.cssRules, '');
    } catch {
      // A cross-origin sheet cannot be read; the theme sheets are local.
    }
  }
  return found;
}

/** A folded column takes the `hover` veil token at once on hover, like any transparent control
 *  (mockup `App.dc.html`: `hover:bg-accent` on the folded column), with no veil of its own. */
export const FoldedColumnHover: Story = {
  render: () => ({
    props: { ...props, folded: ['blocked'] },
    template: `
      <cw-kanban ${NAME} [columns]="columns.slice(0, 3)" [items]="tasks" [trackBy]="id"
        [groupBy]="status" [itemLabel]="label" [collapsedColumns]="folded" class="w-full">
        ${CARD}
      </cw-kanban>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const button: HTMLElement | null = light(canvasElement).querySelector<HTMLElement>(
      '[data-kanban-toggle="blocked"]',
    );
    if (!button) throw new Error('Folded column missing');
    // The `accent` alias of the `hover` token, as `@theme inline` writes it.
    await expect(hoverBackgrounds(button)).toContainEqual(
      expect.stringMatching(/var\(--(color-)?accent\)/),
    );
    await expect(getComputedStyle(button, '::before').content).toBe('none');
    await expect(getComputedStyle(button).transitionDuration).toBe('0s');
  },
};
/** A long column name stays readable when a short board is folded and unfolded. */
export const LongColumnName: Story = {
  render: () => ({
    props: {
      ...props,
      longName: 'DéploiementSansCoupure'.repeat(10),
      none: [] as StoryTask[],
    },
    template: `
      <div class="flex h-[180px] w-full flex-col">
        <cw-kanban ${NAME} [columns]="[{ id: 'todo', label: longName }]" [items]="none"
          [trackBy]="id" [groupBy]="status" [itemLabel]="label" [collapsedColumns]="['todo']"
          [columnWidth]="236" class="h-full w-full" />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options: { name: RegExp }) => HTMLElement;
      getByText: (text: RegExp) => HTMLElement;
    } = within(light(canvasElement));
    const folded: HTMLElement = scope.getByRole('button', {
      name: /Dépli.*DéploiementSansCoupure/,
    });
    const label: HTMLElement = within(folded).getByText(/DéploiementSansCoupure/);
    await expect(label.scrollHeight).toBeGreaterThan(label.clientHeight);
    await expect(getComputedStyle(label).textOverflow).toBe('ellipsis');
    await expect(label.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      folded.getBoundingClientRect().bottom,
    );
    await userEvent.click(folded);
    const openLabel: HTMLElement = scope.getByText(/DéploiementSansCoupure/);
    await expect(openLabel).toHaveAttribute('title', label.textContent);
  },
};
