import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwButton } from '@cadenway/ui/components/button';
import { CwCalendar } from '@cadenway/ui/components/calendar';

import { CwDatePicker } from './date-picker.component';
import { CwDatePickerTrigger } from './date-picker-trigger/date-picker-trigger.directive';
import type { CwDatePreset } from './date-picker.types';

/**
 * Constant meta
 *
 * @description
 * Date Picker states from the design system sheet in the light and dark
 * theme. The presets are the mockup's (`App.dc.html`, QUICK_DATES), computed by the consumer.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/DatePicker',
  decorators: [
    moduleMetadata({ imports: [CwDatePicker, CwDatePickerTrigger, CwCalendar, CwButton] }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration for date-picker examples.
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
 * Constant presets
 *
 * @description
 * Consumer-computed shortcuts used in the example picker.
 *
 * @type {CwDatePreset[]}
 */
const presets: CwDatePreset[] = [
  { label: 'Aujourd’hui', date: new Date(2026, 10, 12) },
  { label: 'Demain', date: new Date(2026, 10, 13) },
  { label: 'Vendredi', date: new Date(2026, 10, 13) },
  { label: 'Fin du sprint', date: new Date(2026, 10, 17) },
  { label: 'Sans échéance', date: null },
];

/**
 * Constant due
 *
 * @description
 * Selected due date used in the examples.
 *
 * @type {Date}
 */
const due: Date = new Date(2026, 10, 18);

/** Closed: empty, filled, range, disabled, error, and the typed variant. */
export const States: Story = {
  render: () => ({
    props: { due, sprint: { start: new Date(2026, 10, 16), end: new Date(2026, 10, 27) } },
    template: `
      <div class="grid w-full max-w-lg grid-cols-2 gap-x-4 gap-y-3">
        <cw-date-picker ariaLabel="Échéance" />
        <cw-date-picker ariaLabel="Échéance" [value]="due" />
        <cw-date-picker ariaLabel="Période du sprint" mode="range" [value]="sprint" />
        <cw-date-picker ariaLabel="Échéance" [value]="due" disabled />
        <div class="flex flex-col gap-1.5">
          <cw-date-picker ariaLabel="Échéance" [value]="due" invalid touched />
          <p class="text-xs font-medium text-destructive">L'échéance précède le début.</p>
        </div>
        <cw-date-picker ariaLabel="Échéance" variant="input" [value]="due" />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const icon: HTMLElement | null = within(scope)
      .getByRole('button', { name: 'Ouvrir le calendrier' })
      .querySelector('ng-icon');
    await expect(icon).not.toBeNull();
    await expect(colorOf(icon)).toBe(tokenColor(scope, 'muted-foreground'));
  },
};

/** The three trigger heights: 28 px (List cell), 32 px, 36 px. */
export const Sizes: Story = {
  render: () => ({
    props: { due, format: { day: 'numeric', month: 'short' } },
    template: `
      <div class="flex items-end gap-3">
        <cw-date-picker ariaLabel="Échéance (sm)" size="sm" [value]="due" [format]="format" />
        <cw-date-picker ariaLabel="Échéance (default)" [value]="due" [format]="format" />
        <cw-date-picker ariaLabel="Échéance (lg)" size="lg" [value]="due" [format]="format" />
      </div>`,
  }),
};

/**
 * The open panel drawn in place (the real one floats in an overlay outside the theme scopes):
 * presets, calendar, footer.
 */
export const OpenPanel: Story = {
  render: () => ({
    props: { due, november: new Date(2026, 10, 1) },
    template: `
      <div class="flex w-fit flex-col overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-md">
        <div class="flex">
          <div class="w-48 shrink-0 border-r p-1">
            <button type="button" class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent">Aujourd’hui<span class="ml-auto pl-2 text-xs text-muted-foreground">jeu. 12 nov.</span></button>
            <button type="button" class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent">Demain<span class="ml-auto pl-2 text-xs text-muted-foreground">ven. 13 nov.</span></button>
            <button type="button" class="flex w-full items-center gap-2 rounded-md bg-selected px-2 py-1.5 text-left text-sm">Fin du sprint<span class="ml-auto pl-2 text-xs text-muted-foreground">mar. 17 nov.</span></button>
            <button type="button" class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent">Sans échéance</button>
          </div>
          <cw-calendar [month]="november" [selected]="due" />
        </div>
        <div class="flex items-center justify-between gap-2 border-t p-2">
          <button cwButton variant="ghost" size="sm">Effacer</button>
          <button cwButton variant="ghost" size="sm">Ajouter une heure</button>
        </div>
      </div>`,
  }),
};

/** Click opens the panel on the picked day; Escape closes it and gives the focus back. */
export const OpenAndClose: Story = {
  render: () => ({
    props: { due, presets },
    template: `<cw-date-picker ariaLabel="Échéance" [value]="due" [presets]="presets" withTime />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Échéance, mer. 18 nov. 2026',
    });
    await userEvent.click(trigger);
    const panel: HTMLElement = await within(document.body).findByRole('dialog', {
      name: 'Choisir une date',
    });
    await waitFor(() =>
      expect(within(panel).getByRole('button', { name: '18 novembre 2026' })).toHaveFocus(),
    );

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/** `weekStartsOn` 6 and 0: the panel's calendar starts its weeks on Saturday, then on Sunday. */
export const WeekStart: Story = {
  render: () => ({
    props: { due },
    template: `
      <div class="flex gap-3">
        <cw-date-picker ariaLabel="Échéance (samedi)" [value]="due" [weekStartsOn]="6" />
        <cw-date-picker ariaLabel="Échéance (dimanche)" [value]="due" [weekStartsOn]="0" />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Échéance (samedi), mer. 18 nov. 2026',
    });
    await userEvent.click(trigger);
    const panel: HTMLElement = await within(document.body).findByRole('dialog');
    const headers: HTMLElement[] = within(panel).getAllByRole('columnheader');
    await expect(headers[0]).toHaveAccessibleName('samedi');
    await expect(headers[6]).toHaveAccessibleName('vendredi');
    await waitFor(() =>
      expect(within(panel).getByRole('button', { name: '18 novembre 2026' })).toHaveFocus(),
    );
    await userEvent.keyboard('{Home}');
    await expect(within(panel).getByRole('button', { name: '14 novembre 2026' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
  },
};

/** Arrows and Enter pick a day: the panel closes and the trigger shows the new date. */
export const KeyboardPick: Story = {
  render: () => ({
    props: { due },
    template: `<cw-date-picker ariaLabel="Échéance" [value]="due" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Échéance, mer. 18 nov. 2026',
    });
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    const panel: HTMLElement = await within(document.body).findByRole('dialog');
    await waitFor(() =>
      expect(within(panel).getByRole('button', { name: '18 novembre 2026' })).toHaveFocus(),
    );
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
    await expect(trigger).toHaveAccessibleName('Échéance, jeu. 19 nov. 2026');
  },
};

/**
 * Trigger template (`cwDatePickerTrigger`): the trigger reads « Demain · 19 nov. » (mockup
 * `App.dc.html`, task creation); named by `ariaLabel`, a comma, then that text.
 */
export const TriggerTemplate: Story = {
  render: () => ({
    props: { tomorrow: new Date(2026, 10, 19), format: { day: 'numeric', month: 'short' } },
    template: `
      <cw-date-picker ariaLabel="Échéance" size="sm" [value]="tomorrow" [format]="format">
        <ng-template cwDatePickerTrigger let-value let-text="text" let-placeholder="placeholder">
          <span class="truncate">{{ value ? 'Demain · ' + text : placeholder }}</span>
        </ng-template>
      </cw-date-picker>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(
      within(light(canvasElement)).getByRole('button', { name: /^Échéance, Demain · 19 nov/ }),
    ).toBeInTheDocument();
  },
};
