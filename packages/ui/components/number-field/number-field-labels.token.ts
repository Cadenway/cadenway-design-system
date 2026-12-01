import type { InjectionToken } from '@angular/core';
import { ɵlabelsToken } from '@cadenway/ui/core';
import { CW_NUMBER_FIELD_LABELS } from './number-field.constants';
import type { CwNumberFieldLabels } from './number-field.types';

/**
 * Constant NUMBER_FIELD_LABELS
 *
 * @description
 * Merged text defaults for the current injector.
 *
 * @type {InjectionToken<CwNumberFieldLabels>}
 */
export const NUMBER_FIELD_LABELS: InjectionToken<CwNumberFieldLabels> =
  ɵlabelsToken<CwNumberFieldLabels>('NUMBER_FIELD_LABELS', CW_NUMBER_FIELD_LABELS);
