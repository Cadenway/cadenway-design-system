/*
 * Public API of @cadenway/ui/components/qr-code (no sheet in the Design System artifact; first
 * consumer: the authenticator setup of the webapp's security settings, mockup `Compte.dc.html`).
 *
 * Explicit named exports only (.claude/rules/public-api.md). The encoder stays internal.
 */

export { CwQrCode } from './qr-code.component';
export type { CwQrCodeErrorCorrection } from './qr-code.types';

export { CW_QR_CODE_LABELS } from './qr-code.constants';
export { provideCwQrCodeLabels } from './qr-code.providers';
export type { CwQrCodeLabels } from './qr-code.types';
