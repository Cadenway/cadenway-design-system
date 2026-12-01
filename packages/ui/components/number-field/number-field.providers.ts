import type { Provider } from '@angular/core';
import { ɵprovideLabels } from '@cadenway/ui/core';
import { NUMBER_FIELD_LABELS } from './number-field-labels.token';
import { CW_NUMBER_FIELD_LABELS } from './number-field.constants';
import type { CwNumberFieldLabels } from './number-field.types';

/**
 * Function provideCwNumberFieldLabels
 *
 * @description
 * Replaces text defaults below this injector, merged over parent and English defaults. The
 * `decrementLabel` and `incrementLabel` inputs still override the provided texts. A factory runs
 * once in an injection context.
 *
 * @param {Partial<CwNumberFieldLabels> | (() => Partial<CwNumberFieldLabels>)} labels - Texts or a factory returning them.
 * @returns {Provider} Provider of the merged texts.
 */
export function provideCwNumberFieldLabels(
  labels: Partial<CwNumberFieldLabels> | (() => Partial<CwNumberFieldLabels>),
): Provider {
  return ɵprovideLabels(NUMBER_FIELD_LABELS, CW_NUMBER_FIELD_LABELS, labels);
}
