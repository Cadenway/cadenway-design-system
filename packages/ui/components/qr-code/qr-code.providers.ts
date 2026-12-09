import type { Provider } from '@angular/core';
import { ɵprovideLabels } from '@cadenway/ui/core';

import { QR_CODE_LABELS } from './qr-code-labels.token';
import { CW_QR_CODE_LABELS } from './qr-code.constants';
import type { CwQrCodeLabels } from './qr-code.types';

/**
 * Function provideCwQrCodeLabels
 *
 * @description
 * Sets texts for the injector subtree, merged over parent and English defaults. The `ariaLabel`
 * input overrides the provided value. A factory runs once in an injection context.
 *
 * @param {Partial<CwQrCodeLabels> | (() => Partial<CwQrCodeLabels>)} labels - Texts or a factory returning them.
 * @returns {Provider} Provider of the merged texts.
 */
export function provideCwQrCodeLabels(
  labels: Partial<CwQrCodeLabels> | (() => Partial<CwQrCodeLabels>),
): Provider {
  return ɵprovideLabels(QR_CODE_LABELS, CW_QR_CODE_LABELS, labels);
}
