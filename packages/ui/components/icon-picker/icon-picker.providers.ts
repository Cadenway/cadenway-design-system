import type { Provider } from '@angular/core';
import { ɵprovideLabels } from '@cadenway/ui/core';

import { ICON_PICKER_LABELS } from './icon-picker-labels.token';
import { CW_ICON_PICKER_LABELS } from './icon-picker.constants';
import type { CwIconPickerLabels } from './icon-picker.types';

/**
 * Function provideCwIconPickerLabels
 *
 * @description
 * Replaces texts below this injector, merging over parent and English defaults. The `ariaLabel`
 * input still overrides `name`. A factory runs once in an injection context when first read.
 *
 * @param {Partial<CwIconPickerLabels> | (() => Partial<CwIconPickerLabels>)} labels - Texts or a factory returning them.
 * @returns {Provider} Provider of the merged texts.
 */
export function provideCwIconPickerLabels(
  labels: Partial<CwIconPickerLabels> | (() => Partial<CwIconPickerLabels>),
): Provider {
  return ɵprovideLabels(ICON_PICKER_LABELS, CW_ICON_PICKER_LABELS, labels);
}
