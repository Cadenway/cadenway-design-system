/**
 * Type CwQrCodeErrorCorrection
 *
 * @description
 * QR Code error correction level: the share of codewords that can be restored, about 7 % for `L`,
 * 15 % for `M`, 25 % for `Q` and 30 % for `H`. A higher level makes a denser symbol for the same
 * text.
 *
 * @type {'L' | 'M' | 'Q' | 'H'}
 */
export type CwQrCodeErrorCorrection = 'L' | 'M' | 'Q' | 'H';

/**
 * Interface CwQrCodeLabels
 *
 * @description
 * Replaceable texts used by the QR code entry point.
 */
export interface CwQrCodeLabels {
  // #region Properties
  /**
   * Property image
   *
   * @description
   * Accessible name of the QR code image when no `ariaLabel` is given.
   *
   * @type {string}
   */
  image: string;
  // #endregion
}
