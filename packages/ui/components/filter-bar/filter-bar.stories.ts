import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorCalendarBold,
  phosphorCellSignalHighBold,
  phosphorCircleHalfBold,
  phosphorTagBold,
  phosphorUserBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwFilterBar } from './filter-bar.component';
import type {
  CwFilter,
  CwFilterBarLabels,
  CwFilterField,
  CwFilterOperator,
  CwSavedFilter,
} from './filter-bar.types';
import { CwFilterChip } from './filter-chip/filter-chip.component';
import { CwFilterOptionDef } from './filter-option/filter-option.directive';

/**
 * Constant meta
 *
 * @description
 * Filter bar examples in light and dark themes with mockup fields and consumer-provided media.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/FilterBar',
  decorators: [
    moduleMetadata({
      imports: [CwFilterBar, CwFilterChip, CwFilterOptionDef, CwStatusIcon, CwAvatar, NgIcon],
    }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorCalendarBold,
          phosphorCellSignalHighBold,
          phosphorCircleHalfBold,
          phosphorTagBold,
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
 * Storybook configuration for filter bar examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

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
 * Constant IS
 *
 * @description
 * Equality operator used by the sample fields.
 *
 * @type {CwFilterOperator}
 */
const IS: CwFilterOperator = { value: 'is', label: 'is' };
/**
 * Constant IS_NOT
 *
 * @description
 * Inequality operator used by the sample fields.
 *
 * @type {CwFilterOperator}
 */
const IS_NOT: CwFilterOperator = { value: 'not', label: 'is not' };

/**
 * Constant FIELDS
 *
 * @description
 * Sample fields and their available filter operators and values.
 *
 * @type {CwFilterField[]}
 */
const FIELDS: CwFilterField[] = [
  {
    key: 'status',
    label: 'Status',
    icon: 'phosphorCircleHalfBold',
    type: 'status',
    operators: [IS, IS_NOT],
    options: [
      { value: 'todo', label: 'To do' },
      { value: 'progress', label: 'In progress' },
      { value: 'review', label: 'In review' },
      { value: 'waiting', label: 'Waiting' },
      { value: 'blocked', label: 'Blocked' },
      { value: 'done', label: 'Done' },
    ],
  },
  {
    key: 'priority',
    label: 'Priority',
    icon: 'phosphorCellSignalHighBold',
    type: 'select',
    operators: [IS, IS_NOT],
    options: [
      { value: 'urgent', label: 'Urgent' },
      { value: 'high', label: 'High' },
      { value: 'medium', label: 'Medium' },
      { value: 'low', label: 'Low' },
    ],
  },
  {
    key: 'people',
    label: 'Assignee',
    icon: 'phosphorUserBold',
    type: 'person',
    operators: [IS, IS_NOT],
    options: [
      { value: 'CM', label: 'Me' },
      { value: 'IR', label: 'Inès Robert' },
      { value: 'HD', label: 'Hugo Dubois' },
      { value: 'LP', label: 'Léa Petit' },
    ],
    manyLabel: (count) => `${String(count)} people`,
  },
  {
    key: 'due',
    label: 'Due date',
    icon: 'phosphorCalendarBold',
    type: 'date',
    operators: [
      { value: 'before', label: 'before' },
      { value: 'after', label: 'after' },
    ],
  },
  {
    key: 'labels',
    label: 'Label',
    icon: 'phosphorTagBold',
    type: 'select',
    operators: [IS, { value: 'empty', label: 'is empty', valueless: true }],
    options: [
      { value: 'bug', label: 'bug' },
      { value: 'design', label: 'design' },
    ],
  },
];

/**
 * Constant SPRINT
 *
 * @description
 * Active filters for the sample sprint view.
 *
 * @type {CwFilter[]}
 */
const SPRINT: CwFilter[] = [
  { field: 'status', operator: 'is', value: ['progress', 'blocked'] },
  { field: 'people', operator: 'is', value: ['CM'] },
  { field: 'due', operator: 'before', value: '2026-11-30' },
];

/**
 * Constant SAVED
 *
 * @description
 * Saved filter presets for the sample view.
 *
 * @type {CwSavedFilter[]}
 */
const SAVED: CwSavedFilter[] = [
  {
    id: 'late',
    label: 'My overdue tasks',
    filters: [{ field: 'people', operator: 'is', value: ['CM'] }],
  },
  { id: 'review', label: 'Sprint review', filters: SPRINT },
  {
    id: 'bugs',
    label: 'Urgent bugs',
    filters: [
      { field: 'labels', operator: 'is', value: ['bug'] },
      { field: 'priority', operator: 'is', value: ['urgent'] },
    ],
  },
];

/* The mockup counts tasks (“No filters · 64 tasks”); the region names differ per theme so
   the two copies of each story keep unique landmarks. */
/**
 * Function total
 *
 * @description
 * Formats the result count displayed by the filter bar.
 *
 * @param {number} count - Number of results.
 * @returns {string} Localized count label.
 */
const total: (count: number) => string = (count: number): string =>
  `${String(count)} ${count > 1 ? 'tasks' : 'task'}`;
/**
 * Constant LABELS
 *
 * @description
 * Labels for the light and dark theme examples.
 *
 * @type {Record<'light' | 'dark', Partial<CwFilterBarLabels>>}
 */
const LABELS: Record<'light' | 'dark', Partial<CwFilterBarLabels>> = {
  light: { total },
  dark: { total, region: 'Active filters, dark theme' },
};

/* Status icons and avatars: the consumer's media for its own fields. */
/**
 * Constant MEDIA
 *
 * @description
 * Consumer-provided status icons and avatars for filter options.
 *
 * @type {string}
 */
const MEDIA: string = `
  <ng-template cwFilterOption="status" let-option>
    <cw-status-icon [status]="option.value" size="3.5" />
  </ng-template>
  <ng-template cwFilterOption="people" let-option>
    <cw-avatar size="xs" [name]="option.label" />
  </ng-template>`;

/**
 * Function bar
 *
 * @description
 * Builds the filter bar template used by the stories.
 *
 * @param {string} attributes - Attributes applied to the filter bar.
 * @returns {string} Filter bar template markup.
 */
function bar(attributes: string): string {
  return `
    <cw-filter-bar class="w-full" [fields]="fields" [labels]="labels[cwTheme]" ${attributes}>
      ${MEDIA}
    </cw-filter-bar>`;
}

/** Active filters of the Sprint 14 list view, saved view modified: “Save view” shows. */
export const Active: Story = {
  render: () => ({
    props: { fields: FIELDS, filters: SPRINT, saved: SAVED, labels: LABELS },
    template: bar('[(filters)]="filters" [savedFilters]="saved" dirty'),
  }),
};

/** No filter: “Add a filter” and the total of the view. */
export const Empty: Story = {
  render: () => ({
    props: { fields: FIELDS, filters: [], labels: LABELS },
    template: bar('[(filters)]="filters" [total]="64"'),
  }),
};

/** Chips alone: at rest, an operator without value, several values summed up. */
export const Chips: Story = {
  render: () => ({
    props: {
      due: FIELDS[3],
      labelsField: FIELDS[4],
      people: FIELDS[2],
      dueFilter: { field: 'due', operator: 'before', value: '2026-11-30' },
      emptyFilter: { field: 'labels', operator: 'empty', value: null },
      peopleFilter: { field: 'people', operator: 'is', value: ['CM', 'IR', 'HD'] },
    },
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <cw-filter-chip [field]="due" [(filter)]="dueFilter" />
        <cw-filter-chip [field]="labelsField" [(filter)]="emptyFilter" />
        <cw-filter-chip [field]="people" [(filter)]="peopleFilter">
          <ng-template cwFilterOption="people" let-option>
            <cw-avatar size="xs" [name]="option.label" />
          </ng-template>
        </cw-filter-chip>
      </div>`,
  }),
};

/** “+ Filter” opens the menu of the fields; choosing one adds its chip and opens its values. */
export const AddFilter: Story = {
  render: () => ({
    props: { fields: FIELDS, filters: [SPRINT[0]], labels: LABELS },
    template: bar('[(filters)]="filters"'),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      findByRole: (role: string, options?: { name?: string | RegExp }) => Promise<HTMLElement>;
      queryByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement | null;
    } = within(light(canvasElement));
    await userEvent.click(scope.getByRole('button', { name: 'Filter' }));
    const fields: HTMLElement = await within(document.body).findByRole('menu', { name: 'Fields' });
    await userEvent.click(within(fields).getByRole('menuitem', { name: 'Priority' }));

    const chip: HTMLElement = await scope.findByRole('group', { name: 'Priority filter' });
    const values: HTMLElement = await within(document.body).findByRole('menu', {
      name: 'Priority filter values',
    });
    await waitFor(() =>
      expect(within(values).getByRole('menuitemcheckbox', { name: 'Urgent' })).toHaveFocus(),
    );
    await userEvent.keyboard(' ');
    await expect(within(chip).getByRole('button', { name: 'Urgent' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await expect(within(chip).getByRole('button', { name: 'Urgent' })).toHaveFocus();
  },
};

/** The values menu: ticking keeps it open, the segment reads the values in the field's order. */
export const Values: Story = {
  render: () => ({
    props: { fields: FIELDS, filters: [SPRINT[0]], labels: LABELS },
    template: bar('[(filters)]="filters"'),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const chip: HTMLElement = within(light(canvasElement)).getByRole('group', {
      name: 'Status filter',
    });
    const value: HTMLElement = within(chip).getByRole('button', { name: 'In progress, Blocked' });
    await userEvent.click(value);
    await expect(value).toHaveAttribute('aria-expanded', 'true');

    const menu: HTMLElement = await within(document.body).findByRole('menu', {
      name: 'Status filter values',
    });
    await userEvent.click(within(menu).getByRole('menuitemcheckbox', { name: 'To do' }));
    await expect(value).toHaveAttribute('aria-expanded', 'true');
    await expect(value).toHaveTextContent('To do, In progress, Blocked');
  },
};

/** Saved filters: the applied one checked; choosing another replaces the filters. */
export const SavedFilters: Story = {
  render: () => ({
    props: { fields: FIELDS, filters: SAVED[0].filters, saved: SAVED, labels: LABELS },
    template: bar('[(filters)]="filters" [savedFilters]="saved"'),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      findByRole: (role: string, options?: { name?: string | RegExp }) => Promise<HTMLElement>;
      queryByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement | null;
    } = within(light(canvasElement));
    await userEvent.click(scope.getByRole('button', { name: 'My overdue tasks' }));
    const menu: HTMLElement = await within(document.body).findByRole('menu', {
      name: 'Saved filters',
    });
    await expect(within(menu).getByRole('menuitem', { name: 'My overdue tasks' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    await userEvent.click(within(menu).getByRole('menuitem', { name: 'Sprint review' }));
    // The new chips enter with `animate-item-in`: present at once, visible once it ends.
    await expect(await scope.findByRole('group', { name: 'Due date filter' })).toBeInTheDocument();
    await expect(scope.getByRole('button', { name: 'Sprint review' })).toBeInTheDocument();
  },
};

/** Keyboard: Backspace on “remove” removes the filter and the focus goes to the next chip. */
export const Keyboard: Story = {
  render: () => ({
    props: { fields: FIELDS, filters: SPRINT, labels: LABELS },
    template: bar('[(filters)]="filters"'),
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement;
      findByRole: (role: string, options?: { name?: string | RegExp }) => Promise<HTMLElement>;
      queryByRole: (role: string, options?: { name?: string | RegExp }) => HTMLElement | null;
    } = within(light(canvasElement));
    scope.getByRole('button', { name: 'Remove Status filter' }).focus();
    await userEvent.keyboard('{Backspace}');

    await waitFor(() => expect(scope.queryByRole('group', { name: 'Status filter' })).toBeNull());
    const people: HTMLElement = scope.getByRole('group', { name: 'Assignee filter' });
    await expect(within(people).getByRole('button', { name: 'Operator: is' })).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    const operators: HTMLElement = await within(document.body).findByRole('menu');
    await waitFor(() =>
      expect(within(operators).getByRole('menuitem', { name: 'is' })).toHaveFocus(),
    );
    await userEvent.keyboard('{Escape}');
    await expect(within(people).getByRole('button', { name: 'Operator: is' })).toHaveFocus();
  },
};
