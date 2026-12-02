import {
  Component,
  computed,
  inject,
  input,
  numberAttribute,
  type InputSignal,
  type InputSignalWithTransform,
  type Signal,
} from '@angular/core';

import { encodeQrCode, type QrSymbol } from './encoder/qr-encoder';
import { QR_CODE_LABELS } from './qr-code-labels.token';
import type { CwQrCodeErrorCorrection, CwQrCodeLabels } from './qr-code.types';

/**
 * Component CwQrCode
 *
 * @description
 * Draws a QR Code for a text, such as the `otpauth://` URI an authenticator app scans during the
 * two-step verification setup (mockup `Compte.dc.html`, « Scannez ce code avec votre application »).
 * The symbol is encoded in the browser by the entry point's own encoder (byte mode, UTF-8, with the
 * UTF-8 ECI header when the text is not pure ASCII, the smallest version from 1 to 40, all eight
 * masks scored); no runtime dependency is added.
 *
 * It is one SVG image (`role="img"`) named by `ariaLabel` (« Code QR » by default, replaceable with
 * `provideCwQrCodeLabels`); give it a name that says what scanning does when the page does not.
 * The dark modules form a single path inside a quiet zone of `margin` modules (4, the minimum
 * ISO/IEC 18004 asks for), with `shape-rendering="crispEdges"`. Scanners need dark modules on a
 * light ground: the SVG paints its own white square under the symbol and the quiet zone, and the
 * modules in black, whatever the theme or the surface around it (theme tokens would invert them in
 * the dark theme). `size` is the width and height in px, quiet zone included (144 by default, the
 * mockup's `size-36` placeholder).
 *
 * An empty `value` renders nothing. A value longer than version 40 holds at the chosen level
 * (2,331 UTF-8 bytes at `M`, 2,330 for non-ASCII text) also renders nothing, without an error: the
 * brick cannot shorten the text, so the consumer keeps it within that limit.
 */
@Component({
  selector: 'cw-qr-code',
  host: {
    '[class]':
      'symbol() ? "inline-block shrink-0 overflow-hidden rounded-lg bg-white align-middle" : "hidden"',
    '[attr.data-version]': 'symbol()?.version ?? null',
  },
  templateUrl: './qr-code.component.html',
})
export class CwQrCode {
  // #region Properties
  /**
   * Property labels
   * @readonly
   *
   * @description
   * Texts provided for this injector by `provideCwQrCodeLabels`, French by default.
   *
   * @type {CwQrCodeLabels}
   */
  private readonly labels: CwQrCodeLabels = inject(QR_CODE_LABELS);

  /**
   * Property value
   * @readonly
   *
   * @description
   * Text to encode, written as UTF-8 in byte mode; empty renders nothing.
   *
   * @type {InputSignal<string>}
   */
  public readonly value: InputSignal<string> = input.required<string>();

  /**
   * Property errorCorrection
   * @readonly
   *
   * @description
   * Error correction level; a higher one survives more damage but makes a denser symbol.
   *
   * @type {InputSignal<CwQrCodeErrorCorrection>}
   * @default 'M'
   */
  public readonly errorCorrection: InputSignal<CwQrCodeErrorCorrection> =
    input<CwQrCodeErrorCorrection>('M');

  /**
   * Property size
   * @readonly
   *
   * @description
   * Width and height of the image in px, quiet zone included.
   *
   * @type {InputSignalWithTransform<number, unknown>}
   * @default 144
   */
  public readonly size: InputSignalWithTransform<number, unknown> = input(144, {
    transform: (value: unknown) => Math.max(0, numberAttribute(value, 144)),
  });

  /**
   * Property margin
   * @readonly
   *
   * @description
   * Quiet zone around the symbol, in modules (whole, not negative). Below 4, some scanners fail when
   * the code sits on a busy or dark background.
   *
   * @type {InputSignalWithTransform<number, unknown>}
   * @default 4
   */
  public readonly margin: InputSignalWithTransform<number, unknown> = input(4, {
    transform: (value: unknown) => Math.max(0, Math.floor(numberAttribute(value, 4))),
  });

  /**
   * Property ariaLabel
   * @readonly
   *
   * @description
   * Accessible name of the image; overrides the provided text.
   *
   * @type {InputSignal<string>}
   */
  public readonly ariaLabel: InputSignal<string> = input<string>(this.labels.image);

  /**
   * Property symbol
   * @readonly
   *
   * @description
   * Encoded symbol, or `null` when the value is empty or too long for version 40.
   *
   * @type {Signal<QrSymbol | null>}
   */
  protected readonly symbol: Signal<QrSymbol | null> = computed(() => {
    const value: string = this.value();
    if (!value) {
      return null;
    }
    try {
      return encodeQrCode(value, this.errorCorrection());
    } catch (error: unknown) {
      if (error instanceof RangeError) {
        return null;
      }
      throw error;
    }
  });

  /**
   * Property viewBox
   * @readonly
   *
   * @description
   * SVG view box in modules: the symbol and its quiet zone on each side.
   *
   * @type {Signal<string>}
   */
  protected readonly viewBox: Signal<string> = computed(() => {
    const extent: number = this.extent();
    return `0 0 ${String(extent)} ${String(extent)}`;
  });

  /**
   * Property extent
   * @readonly
   *
   * @description
   * Side of the drawing in modules: the symbol and its quiet zone on each side, all painted white.
   *
   * @type {Signal<number>}
   */
  protected readonly extent: Signal<number> = computed(
    () => (this.symbol()?.size ?? 0) + this.margin() * 2,
  );

  /**
   * Property path
   * @readonly
   *
   * @description
   * Path data of every dark module, one rectangle per horizontal run, so a version 40 symbol stays
   * one element of a few thousand commands instead of thousands of `rect` nodes.
   *
   * @type {Signal<string>}
   */
  protected readonly path: Signal<string> = computed(() => {
    const symbol: QrSymbol | null = this.symbol();
    if (!symbol) {
      return '';
    }
    const margin: number = this.margin();
    const commands: string[] = [];
    symbol.modules.forEach((row: readonly boolean[], y: number) => {
      let x: number = 0;
      while (x < symbol.size) {
        if (!row[x]) {
          x++;
          continue;
        }
        const start: number = x;
        while (x < symbol.size && row[x]) {
          x++;
        }
        const width: string = String(x - start);
        commands.push(`M${String(start + margin)} ${String(y + margin)}h${width}v1h-${width}z`);
      }
    });
    return commands.join('');
  });
  // #endregion
}
