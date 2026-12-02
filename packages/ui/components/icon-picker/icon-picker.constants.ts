import type { CwIconPickerLabels } from './icon-picker.types';

/**
 * Constant CW_ICON_PICKER_LABELS
 *
 * @description
 * Default texts, from the mockup's status message pictogram (`App.dc.html` and `Compte.dc.html`:
 * the trigger's `title` « Choisir l’icône » and its name « Icône du message : Message. Changer »).
 * The `ariaLabel` input overrides `name`.
 *
 * @type {CwIconPickerLabels}
 */
export const CW_ICON_PICKER_LABELS: CwIconPickerLabels = {
  name: 'Icône',
  choose: 'Choisir l’icône',
  current: (name: string, option: string): string => `${name} : ${option}. Changer`,
};
