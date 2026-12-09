import type { CwIconPickerLabels } from './icon-picker.types';

/**
 * Constant CW_ICON_PICKER_LABELS
 *
 * @description
 * English default texts of the mockup's status message pictogram (`App.dc.html` and
 * `Compte.dc.html`: the trigger's `title` “Choose icon” and its name “Message icon: Message.
 * Change”).
 * The `ariaLabel` input overrides `name`.
 *
 * @type {CwIconPickerLabels}
 */
export const CW_ICON_PICKER_LABELS: CwIconPickerLabels = {
  name: 'Icon',
  choose: 'Choose icon',
  current: (name: string, option: string): string => `${name}: ${option}. Change`,
};
