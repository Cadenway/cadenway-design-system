import type { InjectionToken } from '@angular/core';
import { ɵlabelsToken } from '@cadenway/ui/core';

import { CW_ICON_PICKER_LABELS } from './icon-picker.constants';
import type { CwIconPickerLabels } from './icon-picker.types';

/**
 * Constant ICON_PICKER_LABELS
 *
 * @description
 * Texts inherited from the provider or the English defaults.
 *
 * @type {InjectionToken<CwIconPickerLabels>}
 */
export const ICON_PICKER_LABELS: InjectionToken<CwIconPickerLabels> =
  ɵlabelsToken<CwIconPickerLabels>('ICON_PICKER_LABELS', CW_ICON_PICKER_LABELS);
