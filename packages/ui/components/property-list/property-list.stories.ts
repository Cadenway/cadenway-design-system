import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwCombobox, CwComboboxOption } from '@cadenway/ui/components/combobox';
import { CwDatePicker } from '@cadenway/ui/components/date-picker';
import { CwInlineEdit } from '@cadenway/ui/components/inline-edit';
import { CwPriorityIcon } from '@cadenway/ui/components/priority-icon';
import { CwSelect, CwSelectOption } from '@cadenway/ui/components/select';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import { provideIcons } from '@ng-icons/core';
import {
  phosphorCalendarBlankBold,
  phosphorCellSignalHighBold,
  phosphorCircleHalfBold,
  phosphorHashBold,
  phosphorRepeatBold,
  phosphorTextTBold,
  phosphorTimerBold,
  phosphorUsersBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwProperty } from './property/property.component';
import { CwPropertyGroup } from './property-group/property-group.component';
import { CwPropertyList } from './property-list.component';
import { CwPropertyValue } from './property-value/property-value.directive';

/**
 * Constant meta
 *
 * @description
 * Property List, every state of its sheet in the Design System artifact, in the light and the dark
 * theme. Copy and values from the mockup (`App.dc.html`, the task panel properties).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/PropertyList',
  decorators: [
    moduleMetadata({
      imports: [
        CwPropertyList,
        CwPropertyGroup,
        CwProperty,
        CwPropertyValue,
        CwSelect,
        CwSelectOption,
        CwCombobox,
        CwComboboxOption,
        CwDatePicker,
        CwInlineEdit,
        CwStatusIcon,
        CwPriorityIcon,
        CwAvatar,
      ],
    }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorCalendarBlankBold,
          phosphorCellSignalHighBold,
          phosphorCircleHalfBold,
          phosphorHashBold,
          phosphorRepeatBold,
          phosphorTextTBold,
          phosphorTimerBold,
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
 * Storybook story for the property list examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Function light
 *
 * @description
 * Returns the light-theme story container.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing theme scopes.
 *
 * @returns {HTMLElement} Container for the light theme.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

/**
 * Constant PROPERTIES
 *
 * @description
 * Shared property controls used in the examples.
 *
 * @type {string}
 */
const PROPERTIES: string = `
  <cw-property label="Status" icon="phosphorCircleHalfBold">
    <cw-select cwPropertyValue [(value)]="status" ariaLabel="Status">
      <cw-select-option value="progress"><cw-status-icon status="progress" />In progress</cw-select-option>
      <cw-select-option value="review"><cw-status-icon status="review" />In review</cw-select-option>
      <cw-select-option value="done"><cw-status-icon status="done" />Done</cw-select-option>
    </cw-select>
  </cw-property>
  <cw-property label="Assignees" icon="phosphorUsersBold">
    <cw-combobox cwPropertyValue multiple [(value)]="people" ariaLabel="Assignees" placeholder="None"
      [summary]="peopleSummary">
      <cw-combobox-option value="lm"><span data-cw-combobox-label class="flex items-center gap-2"><cw-avatar name="Léa Martin" size="xs" />Léa Martin</span></cw-combobox-option>
      <cw-combobox-option value="kb"><span data-cw-combobox-label class="flex items-center gap-2"><cw-avatar name="Karim Benali" size="xs" />Karim Benali</span></cw-combobox-option>
    </cw-combobox>
  </cw-property>
  <cw-property label="Priority" icon="phosphorCellSignalHighBold">
    <cw-select cwPropertyValue [(value)]="priority" ariaLabel="Priority">
      <cw-select-option value="haute"><cw-priority-icon priority="haute" />High</cw-select-option>
      <cw-select-option value="moyenne"><cw-priority-icon priority="moyenne" />Medium</cw-select-option>
    </cw-select>
  </cw-property>
  <cw-property label="Due date" icon="phosphorCalendarBlankBold">
    <cw-date-picker cwPropertyValue [(value)]="due" placeholder="None" ariaLabel="Due date" />
  </cw-property>
  <cw-property label="Estimate" icon="phosphorTimerBold">
    <cw-inline-edit cwPropertyValue [(value)]="estimate" placeholder="None" ariaLabel="Estimate" />
  </cw-property>`;

/**
 * Constant PROPS
 *
 * @description
 * Initial values for the property list examples.
 *
 * @type {typeof PROPS}
 */
const PROPS: {
  status: string;
  people: string[];
  priority: string;
  due: Date;
  estimate: string;
  version: string;
  sprint: string;
  peopleSummary: (count: number) => string;
} = {
  status: 'progress',
  people: ['lm', 'kb'],
  priority: 'haute',
  due: new Date(2026, 10, 14),
  estimate: '3 h',
  version: '',
  sprint: 's14',
  peopleSummary: (count: number) => `${String(count)} people`,
};

/** Vertical: the task panel, “Properties” then “Custom fields”. */
export const Vertical: Story = {
  render: () => ({
    props: { ...PROPS },
    template: `
      <cw-property-list class="w-96">
        <cw-property-group label="Properties">${PROPERTIES}</cw-property-group>
        <cw-property-group label="Custom fields">
          <cw-property label="Client" icon="phosphorTextTBold">
            <cw-inline-edit cwPropertyValue value="Lyon City Hall" placeholder="None" ariaLabel="Client" />
          </cw-property>
          <cw-property label="Points" icon="phosphorHashBold">
            <cw-inline-edit cwPropertyValue value="5" placeholder="None" ariaLabel="Points" />
          </cw-property>
        </cw-property-group>
      </cw-property-list>`,
  }),
};

/** Empty values: “Empty”, folded behind “Empty fields 2”, and “Add field”. */
export const EmptyFolded: Story = {
  render: () => ({
    props: { ...PROPS, showEmpty: false },
    template: `
      <cw-property-list class="w-96" hideEmpty canAddField [(showEmpty)]="showEmpty">
        <cw-property-group label="Custom fields">
          <cw-property label="Client" icon="phosphorTextTBold">
            <cw-inline-edit cwPropertyValue value="Lyon City Hall" placeholder="None" ariaLabel="Client" />
          </cw-property>
          <cw-property label="Version" icon="phosphorHashBold">
            <cw-inline-edit cwPropertyValue [(value)]="version" placeholder="None" ariaLabel="Version" />
          </cw-property>
          <cw-property label="Sprint" icon="phosphorRepeatBold">
            <cw-select cwPropertyValue placeholder="None" ariaLabel="Sprint">
              <cw-select-option value="s14">Sprint 14</cw-select-option>
            </cw-select>
          </cw-property>
        </cw-property-group>
      </cw-property-list>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole: (role: string, options: { name: RegExp }) => HTMLElement } = within(
      light(canvasElement),
    );
    const toggle: HTMLElement = scope.getByRole('button', { name: /Empty fields/ });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  },
};

/** Inline: chips under a full-page task title; the label is in each chip's accessible name. */
export const Inline: Story = {
  render: () => ({
    props: { ...PROPS },
    template: `<cw-property-list orientation="inline" canAddField class="max-w-xl">${PROPERTIES}</cw-property-list>`,
  }),
};

/** Read-only: a computed field or a missing right; the value is text with a lock. */
export const ReadOnly: Story = {
  render: () => ({
    props: { ...PROPS },
    template: `<cw-property-list class="w-96" readonly>${PROPERTIES}</cw-property-list>`,
  }),
};

/** Error: the value refused, the field kept open with the message under it. */
export const Invalid: Story = {
  render: () => ({
    template: `
      <cw-property-list class="w-96">
        <cw-property label="Points" icon="phosphorHashBold" error="Enter a whole number.">
          <cw-inline-edit cwPropertyValue value="twelve" [editing]="true" ariaLabel="Points" />
        </cw-property>
      </cw-property-list>`,
  }),
};

/** Keyboard: Tab reaches the value, Enter opens its panel, Escape gives the focus back. */
export const Keyboard: Story = {
  render: () => ({
    props: { ...PROPS },
    template: `<cw-property-list class="w-96">${PROPERTIES}</cw-property-list>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole: (role: string, options: { name: RegExp }) => HTMLElement } = within(
      light(canvasElement),
    );
    const status: HTMLElement = scope.getByRole('combobox', { name: /^Status/ });

    await userEvent.tab();
    await expect(status).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(status).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await expect(status).toHaveAttribute('aria-expanded', 'false');
    await expect(status).toHaveFocus();
    await Promise.allSettled(document.getAnimations().map((animation) => animation.finished));
  },
};
