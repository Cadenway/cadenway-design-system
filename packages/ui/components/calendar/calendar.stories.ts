import {
  applicationConfig,
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { CwButton } from '@cadenway/ui/components/button';
import { CwPopover, CwPopoverTrigger } from '@cadenway/ui/components/popover';
import { provideCwLocale } from '@cadenway/ui/core';

import { CwCalendar } from './calendar.component';
import type { CwDateDisabledFn } from './calendar.types';

/**
 * Constant meta
 *
 * @description
 * Calendar states from the design system sheet in the light and dark themes.
 * November 2026 as in the preview; 1 and 11 November are the instance's public holidays.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Calendar',
  decorators: [moduleMetadata({ imports: [CwCalendar] })],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration for calendar examples.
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
 * Function holidays
 *
 * @description
 * Disables the two November holidays used by the example instance.
 *
 * @param {Date} date - Day to check.
 * @returns {boolean} Whether the day is an example holiday.
 */
const holidays: CwDateDisabledFn = (date: Date): boolean =>
  date.getMonth() === 10 && [1, 11].includes(date.getDate());

/**
 * Constant november
 *
 * @description
 * Initial month shown by the calendar examples.
 *
 * @type {Date}
 */
const november: Date = new Date(2026, 10, 1);

/** One day, the public holidays disabled. */
export const Single: Story = {
  render: () => ({
    props: { holidays, november, due: new Date(2026, 10, 18) },
    template: `
      <div class="w-fit rounded-lg border">
        <cw-calendar [month]="november" [selected]="due" [disabledDates]="holidays" />
      </div>`,
  }),
};

/** A range: sprint 15, 16 → 27 November, the band rounded at the ends and at the end of each week. */
export const Range: Story = {
  render: () => ({
    props: {
      november,
      sprint: { start: new Date(2026, 10, 16), end: new Date(2026, 10, 27) },
    },
    template: `
      <div class="w-fit rounded-lg border">
        <cw-calendar mode="range" [month]="november" [selected]="sprint" />
      </div>`,
  }),
};

/** Month and year lists, ISO week numbers: sprint planning and distant dates. */
export const DropdownAndWeekNumbers: Story = {
  render: () => ({
    props: { november },
    template: `
      <div class="w-fit rounded-lg border">
        <cw-calendar [month]="november" captionLayout="dropdown" showWeekNumbers />
      </div>`,
  }),
};

/** Without the days of the neighbouring months, and bounded by `min` and `max`. */
export const BoundedWithoutOutsideDays: Story = {
  render: () => ({
    props: { november, min: new Date(2026, 10, 9), max: new Date(2026, 10, 25) },
    template: `
      <div class="w-fit rounded-lg border">
        <cw-calendar [month]="november" [min]="min" [max]="max" [showOutsideDays]="false" />
      </div>`,
  }),
};

/** The whole calendar disabled. */
export const Disabled: Story = {
  render: () => ({
    props: { november, due: new Date(2026, 10, 18) },
    template: `
      <div class="w-fit rounded-lg border">
        <cw-calendar [month]="november" [selected]="due" disabled />
      </div>`,
  }),
};

/** Arrows move the focus, Page Down changes month, Enter picks; the holiday is skipped. */
export const Keyboard: Story = {
  render: () => ({
    props: { holidays, november, due: new Date(2026, 10, 10) },
    template: `<cw-calendar [month]="november" [selected]="due" [disabledDates]="holidays" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole: (role: string, options: { name: string }) => HTMLElement } = within(
      light(canvasElement),
    );
    const tenth: HTMLElement = scope.getByRole('button', { name: 'November 10, 2026' });
    tenth.focus();
    await expect(tenth).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    await expect(scope.getByRole('button', { name: 'November 12, 2026' })).toHaveFocus();

    await userEvent.keyboard('{PageDown}');
    await expect(scope.getByRole('grid', { name: 'December 2026' })).toBeInTheDocument();
    const twelfth: HTMLElement = scope.getByRole('button', { name: 'December 12, 2026' });
    await expect(twelfth).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    await expect(twelfth.closest('td')).toHaveAttribute('aria-selected', 'true');
  },
};

/**
 * In a popover: `initialFocus` marks the picked day as the panel's initial focus, so the popover
 * opens on that day instead of the previous-month button; Escape gives the focus back.
 */
export const InPopover: Story = {
  decorators: [moduleMetadata({ imports: [CwButton, CwCalendar, CwPopover, CwPopoverTrigger] })],
  render: () => ({
    props: { holidays, due: new Date(2026, 10, 18) },
    template: `
      <button cwButton variant="outline" [cwPopoverTrigger]="duePicker">
        Due date
      </button>
      <cw-popover #duePicker ariaLabel="Due date">
        <cw-calendar initialFocus [selected]="due" [disabledDates]="holidays" />
      </cw-popover>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Due date',
    });
    await userEvent.click(trigger);
    const panel: HTMLElement = await within(document.body).findByRole('dialog', {
      name: 'Due date',
    });
    await waitFor(() =>
      expect(within(panel).getByRole('button', { name: 'November 18, 2026' })).toHaveFocus(),
    );
    await userEvent.keyboard('{ArrowRight}');
    await expect(within(panel).getByRole('button', { name: 'November 19, 2026' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

/**
 * `weekStartsOn` 6: weeks from Saturday to Friday, with their ISO week numbers (the week holding
 * most of a row's days). Home and End go to that Saturday and that Friday.
 */
export const SaturdayFirst: Story = {
  render: () => ({
    props: { november, due: new Date(2026, 10, 18) },
    template: `
      <div class="w-fit rounded-lg border">
        <cw-calendar [month]="november" [selected]="due" [weekStartsOn]="6" showWeekNumbers />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options: { name: string }) => HTMLElement;
      getAllByRole: (role: string) => HTMLElement[];
    } = within(light(canvasElement));
    // The first column header is the week-number column.
    const weekdays: (string | null)[] = scope
      .getAllByRole('columnheader')
      .slice(1)
      .map((header: HTMLElement) => header.getAttribute('aria-label'));
    await expect(weekdays).toEqual([
      'Saturday',
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
    ]);
    scope.getByRole('button', { name: 'November 18, 2026' }).focus();
    await userEvent.keyboard('{Home}');
    await expect(scope.getByRole('button', { name: 'November 14, 2026' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(scope.getByRole('button', { name: 'November 20, 2026' })).toHaveFocus();
  },
};

/** `weekStartsOn` 0: weeks from Sunday to Saturday; November 2026 opens on its first day. */
export const SundayFirst: Story = {
  render: () => ({
    props: { november, due: new Date(2026, 10, 18) },
    template: `
      <div class="w-fit rounded-lg border">
        <cw-calendar [month]="november" [selected]="due" [weekStartsOn]="0" />
      </div>`,
  }),
};

/** `provideCwLocale('de-DE')` around the calendar: German month, weekdays and day names. */
export const ProvidedLocale: Story = {
  decorators: [applicationConfig({ providers: [provideCwLocale('de-DE')] })],
  render: () => ({
    props: { november, due: new Date(2026, 10, 18) },
    template: `<cw-calendar [month]="november" [selected]="due" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole: (role: string, options: { name: string }) => HTMLElement } = within(
      light(canvasElement),
    );
    await expect(scope.getByRole('grid', { name: 'November 2026' })).toBeInTheDocument();
    await expect(scope.getByRole('button', { name: '18. November 2026' })).toBeInTheDocument();
  },
};
