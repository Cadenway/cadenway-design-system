import { signal, type WritableSignal } from '@angular/core';
import {
  CwInputGroup,
  CwInputGroupAddon,
  CwInputGroupInput,
} from '@cadenway/ui/components/input-group';
import { provideIcons } from '@ng-icons/core';
import {
  phosphorAirplaneBold,
  phosphorBarbellBold,
  phosphorBookBold,
  phosphorBugBold,
  phosphorCalendarBold,
  phosphorCarBold,
  phosphorChatCircleBold,
  phosphorCodeBold,
  phosphorCoffeeBold,
  phosphorFlagBold,
  phosphorForkKnifeBold,
  phosphorGearBold,
  phosphorHeadphonesBold,
  phosphorHouseBold,
  phosphorLightbulbBold,
  phosphorLightningBold,
  phosphorMegaphoneBold,
  phosphorMoonBold,
  phosphorPaintBrushBold,
  phosphorPencilSimpleBold,
  phosphorRocketBold,
  phosphorSunHorizonBold,
  phosphorTargetBold,
  phosphorThermometerBold,
  phosphorTrainBold,
  phosphorUsersThreeBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwIconPicker } from './icon-picker.component';
import type { CwIconPickerOption } from './icon-picker.types';

/**
 * Constant meta
 *
 * @description
 * Icon Picker states, in the light and the dark theme (the preview renders each story in both).
 * Options from the mockup: the status message pictograms (`App.dc.html`, STATUS_ICONS) and the
 * space icons (`App.dc.html`, LOOK_ICONS), given by the consumer.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/IconPicker',
  decorators: [
    moduleMetadata({
      imports: [CwIconPicker, CwInputGroup, CwInputGroupAddon, CwInputGroupInput],
    }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorAirplaneBold,
          phosphorBarbellBold,
          phosphorBookBold,
          phosphorBugBold,
          phosphorCalendarBold,
          phosphorCarBold,
          phosphorChatCircleBold,
          phosphorCodeBold,
          phosphorCoffeeBold,
          phosphorFlagBold,
          phosphorForkKnifeBold,
          phosphorGearBold,
          phosphorHeadphonesBold,
          phosphorHouseBold,
          phosphorLightbulbBold,
          phosphorLightningBold,
          phosphorMegaphoneBold,
          phosphorMoonBold,
          phosphorPaintBrushBold,
          phosphorPencilSimpleBold,
          phosphorRocketBold,
          phosphorSunHorizonBold,
          phosphorTargetBold,
          phosphorThermometerBold,
          phosphorTrainBold,
          phosphorUsersThreeBold,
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
 * Storybook story configuration for icon picker examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Constant STATUS_ICONS
 *
 * @description
 * The 18 status message pictograms of the mockup, the icon name as the value.
 *
 * @type {readonly CwIconPickerOption[]}
 */
const STATUS_ICONS: readonly CwIconPickerOption[] = [
  { value: 'phosphorChatCircleBold', label: 'Message' },
  { value: 'phosphorUsersThreeBold', label: 'Meeting' },
  { value: 'phosphorAirplaneBold', label: 'Travel' },
  { value: 'phosphorCarBold', label: 'Commute' },
  { value: 'phosphorTrainBold', label: 'Train' },
  { value: 'phosphorHouseBold', label: 'Remote work' },
  { value: 'phosphorHeadphonesBold', label: 'Focus' },
  { value: 'phosphorCodeBold', label: 'Development' },
  { value: 'phosphorPencilSimpleBold', label: 'Writing' },
  { value: 'phosphorLightbulbBold', label: 'Idea' },
  { value: 'phosphorCalendarBold', label: 'Calendar' },
  { value: 'phosphorCoffeeBold', label: 'Pause' },
  { value: 'phosphorForkKnifeBold', label: 'Meal' },
  { value: 'phosphorBarbellBold', label: 'Sport' },
  { value: 'phosphorBookBold', label: 'Training' },
  { value: 'phosphorThermometerBold', label: 'Sick' },
  { value: 'phosphorSunHorizonBold', label: 'Time off' },
  { value: 'phosphorMoonBold', label: 'Rest' },
];

/**
 * Constant SPACE_ICONS
 *
 * @description
 * Space icons of the mockup: the initial of the space (no icon, `null`) and the first eight icons,
 * whose value is a key and not the icon name.
 *
 * @type {readonly CwIconPickerOption[]}
 */
const SPACE_ICONS: readonly CwIconPickerOption[] = [
  { value: null, label: 'Initial', text: 'P' },
  { value: 'rocket', label: 'Rocket', icon: 'phosphorRocketBold' },
  { value: 'paint', label: 'Brush', icon: 'phosphorPaintBrushBold' },
  { value: 'megaphone', label: 'Megaphone', icon: 'phosphorMegaphoneBold' },
  { value: 'gear', label: 'Gear', icon: 'phosphorGearBold' },
  { value: 'code', label: 'Code', icon: 'phosphorCodeBold' },
  { value: 'bug', label: 'Bug', icon: 'phosphorBugBold' },
  { value: 'lightning', label: 'Lightning', icon: 'phosphorLightningBold' },
  { value: 'target', label: 'Target', icon: 'phosphorTargetBold' },
  { value: 'flag', label: 'Flag', icon: 'phosphorFlagBold' },
];

/**
 * Function light
 *
 * @description
 * Selects the light theme copy for interaction checks.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing the themed examples.
 * @returns {HTMLElement} Light theme section.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

/** No value yet: the trigger shows a neutral pictogram and asks to choose. */
export const Default: Story = {
  render: () => ({
    props: { options: STATUS_ICONS },
    template: `<cw-icon-picker ariaLabel="Message icon" [options]="options" />`,
  }),
};

/** A value, inside the status message field as in the mockup (`Compte.dc.html`). */
export const WithValue: Story = {
  render: () => ({
    props: { options: STATUS_ICONS },
    template: `
      <cw-input-group size="sm" class="w-80">
        <cw-input-group-addon>
          <cw-icon-picker
            ariaLabel="Message icon"
            size="icon-xs"
            value="phosphorUsersThreeBold"
            [options]="options"
          />
        </cw-input-group-addon>
        <input cwInputGroupInput aria-label="Status message" placeholder="What are you up to?" value="In a meeting" />
      </cw-input-group>`,
  }),
};

/** Disabled: the trigger cannot open the grid. */
export const Disabled: Story = {
  render: () => ({
    props: { options: STATUS_ICONS },
    template: `<cw-icon-picker ariaLabel="Message icon" value="phosphorCoffeeBold" disabled [options]="options" />`,
  }),
};

/** A click opens the grid on the current option; Escape closes it and gives the focus back. */
export const OpenAndClose: Story = {
  render: () => ({
    props: { options: STATUS_ICONS },
    template: `<cw-icon-picker ariaLabel="Message icon" value="phosphorChatCircleBold" [options]="options" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Message icon: Message. Change',
    });
    await userEvent.click(trigger);
    const grid: HTMLElement = await within(document.body).findByRole('listbox', {
      name: 'Message icon',
    });
    await expect(getComputedStyle(grid).gap).toBe('8px');
    await waitFor(() =>
      expect(within(grid).getByRole('option', { name: 'Message' })).toHaveFocus(),
    );
    await expect(within(grid).getByRole('option', { name: 'Message' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('listbox')).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/** ↓ opens, the arrows move by a cell and by a row, Enter picks and closes. */
export const KeyboardPick: Story = {
  render: () => ({
    props: { options: STATUS_ICONS },
    template: `<cw-icon-picker ariaLabel="Message icon" value="phosphorChatCircleBold" [options]="options" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Message icon: Message. Change',
    });
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    const grid: HTMLElement = await within(document.body).findByRole('listbox', {
      name: 'Message icon',
    });
    await waitFor(() =>
      expect(within(grid).getByRole('option', { name: 'Message' })).toHaveFocus(),
    );
    await userEvent.keyboard('{ArrowRight}{ArrowDown}');
    await expect(within(grid).getByRole('option', { name: 'Development' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(within(document.body).queryByRole('listbox')).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAccessibleName('Message icon: Development. Change');
  },
};

/**
 * Constant changingOptions
 *
 * @description
 * Options the next two stories hand to the picker and their play functions change while the grid
 * holds the focus, as a consumer filtering or reloading its list would.
 *
 * @type {WritableSignal<readonly CwIconPickerOption[]>}
 */
const changingOptions: WritableSignal<readonly CwIconPickerOption[]> =
  signal<readonly CwIconPickerOption[]>(STATUS_ICONS);

/**
 * Function openOnLast
 *
 * @description
 * Opens the light theme picker and moves the focus to its last option, “Rest”.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing the themed examples.
 * @returns {Promise<HTMLElement>} The open grid.
 */
async function openOnLast(canvasElement: HTMLElement): Promise<HTMLElement> {
  await userEvent.click(
    within(light(canvasElement)).getByRole('button', {
      name: 'Message icon: Message. Change',
    }),
  );
  const grid: HTMLElement = await within(document.body).findByRole('listbox', {
    name: 'Message icon',
  });
  await waitFor(() => expect(within(grid).getByRole('option', { name: 'Message' })).toHaveFocus());
  await userEvent.keyboard('{End}');
  await expect(within(grid).getByRole('option', { name: 'Rest' })).toHaveFocus();
  return grid;
}

/**
 * The options shrink while the grid is open and the removed “Rest” has the focus: the focus
 * moves to the current option, the only Tab stop, and the arrows go on from there.
 */
export const OptionsShrinkWhileOpen: Story = {
  render: () => {
    changingOptions.set(STATUS_ICONS);
    return {
      props: { options: changingOptions },
      template: `<cw-icon-picker ariaLabel="Message icon" value="phosphorChatCircleBold" [options]="options()" />`,
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const grid: HTMLElement = await openOnLast(canvasElement);
    changingOptions.set(STATUS_ICONS.slice(0, 12));
    await waitFor(() => expect(within(grid).queryByRole('option', { name: 'Rest' })).toBeNull());
    const current: HTMLElement = within(grid).getByRole('option', { name: 'Message' });
    await waitFor(() => expect(current).toHaveFocus());
    await expect(current).toHaveAttribute('tabindex', '0');
    await userEvent.keyboard('{ArrowRight}');
    await expect(within(grid).getByRole('option', { name: 'Meeting' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
  },
};

/**
 * The options are reordered while the grid is open: the focused “Rest” moves to the first cell
 * and keeps the focus and the Tab stop.
 */
export const OptionsReorderWhileOpen: Story = {
  render: () => {
    changingOptions.set(STATUS_ICONS);
    return {
      props: { options: changingOptions },
      template: `<cw-icon-picker ariaLabel="Message icon" value="phosphorChatCircleBold" [options]="options()" />`,
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const grid: HTMLElement = await openOnLast(canvasElement);
    changingOptions.set([...STATUS_ICONS].reverse());
    await waitFor(() =>
      expect(within(grid).getAllByRole('option')[0]).toHaveAccessibleName('Rest'),
    );
    const moved: HTMLElement = within(grid).getByRole('option', { name: 'Rest' });
    await waitFor(() => expect(moved).toHaveFocus());
    await expect(moved).toHaveAttribute('tabindex', '0');
    await userEvent.keyboard('{ArrowRight}');
    await expect(within(grid).getByRole('option', { name: 'Time off' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
  },
};

/** Inline: the space icon grid of the mockup's space dialog, nine per row, the initial first. */
export const Inline: Story = {
  render: () => ({
    props: { options: SPACE_ICONS },
    template: `
      <div class="flex flex-col gap-2">
        <span class="text-sm leading-none font-medium select-none">Icon</span>
        <cw-icon-picker variant="inline" ariaLabel="Icon" [columns]="9" value="rocket" [options]="options" />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const grid: HTMLElement = within(light(canvasElement)).getByRole('listbox', { name: 'Icon' });
    await expect(getComputedStyle(grid).gap).toBe('8px');
    const rocket: HTMLElement = within(grid).getByRole('option', { name: 'Rocket' });
    await expect(rocket).toHaveAttribute('aria-selected', 'true');
    rocket.focus();
    await userEvent.keyboard('{ArrowLeft}');
    const initial: HTMLElement = within(grid).getByRole('option', { name: 'Initial' });
    await expect(initial).toHaveFocus();
    await expect(initial).toHaveAttribute('aria-selected', 'true');
  },
};
