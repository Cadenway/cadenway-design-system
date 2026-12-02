/*
 * Public API of @cadenway/ui/components/icon-picker (mockup `App.dc.html` and `Compte.dc.html`, the
 * status message pictogram and the icon of a space; no sheet in the Design System artifact).
 *
 * Explicit named exports only (.claude/rules/public-api.md).
 */

export { CwIconPicker } from './icon-picker.component';
export type {
  CwIconPickerOption,
  CwIconPickerSize,
  CwIconPickerVariant,
} from './icon-picker.types';

export { CW_ICON_PICKER_LABELS } from './icon-picker.constants';
export { provideCwIconPickerLabels } from './icon-picker.providers';
export type { CwIconPickerLabels } from './icon-picker.types';
