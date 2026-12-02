import type { InjectionToken } from '@angular/core';
import { ɵlabelsToken } from '@cadenway/ui/core';

import { CW_QR_CODE_LABELS } from './qr-code.constants';
import type { CwQrCodeLabels } from './qr-code.types';

/**
 * Constant QR_CODE_LABELS
 *
 * @description
 * Resolved QR code texts for the current injector.
 *
 * @type {InjectionToken<CwQrCodeLabels>}
 */
export const QR_CODE_LABELS: InjectionToken<CwQrCodeLabels> = ɵlabelsToken<CwQrCodeLabels>(
  'QR_CODE_LABELS',
  CW_QR_CODE_LABELS,
);
