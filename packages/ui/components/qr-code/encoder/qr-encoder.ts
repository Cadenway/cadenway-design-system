import type { CwQrCodeErrorCorrection } from '../qr-code.types';

/**
 * Interface QrSymbol
 *
 * @description
 * A QR Code symbol (ISO/IEC 18004) as a square module matrix, without its quiet zone.
 */
export interface QrSymbol {
  // #region Properties
  /**
   * Property version
   * @readonly
   *
   * @description
   * Symbol version, from 1 (21 × 21 modules) to 40 (177 × 177 modules): the smallest one that holds
   * the data at the requested error correction level.
   *
   * @type {number}
   */
  readonly version: number;

  /**
   * Property size
   * @readonly
   *
   * @description
   * Width and height in modules, `4 × version + 17`.
   *
   * @type {number}
   */
  readonly size: number;

  /**
   * Property mask
   * @readonly
   *
   * @description
   * Data mask pattern applied, from 0 to 7: the one with the lowest penalty score.
   *
   * @type {number}
   */
  readonly mask: number;

  /**
   * Property modules
   * @readonly
   *
   * @description
   * Rows of modules, top to bottom, each left to right; `true` is a dark module.
   *
   * @type {readonly (readonly boolean[])[]}
   */
  readonly modules: readonly (readonly boolean[])[];
  // #endregion
}

/**
 * Constant LEVEL_INDEX
 *
 * @description
 * Row of each error correction level in the block tables below.
 *
 * @type {Record<CwQrCodeErrorCorrection, number>}
 */
const LEVEL_INDEX: Record<CwQrCodeErrorCorrection, number> = { L: 0, M: 1, Q: 2, H: 3 };

/**
 * Constant UTF8_ECI
 *
 * @description
 * ECI designator of UTF-8 (AIM ECI 26), written on 8 bits (`0xxxxxxx`, designators 0 to 127).
 *
 * @type {number}
 */
const UTF8_ECI: number = 26;

/**
 * Constant ECI_HEADER_BITS
 *
 * @description
 * Length of the ECI header: the 4-bit ECI mode indicator `0111` and the 8-bit designator.
 *
 * @type {number}
 */
const ECI_HEADER_BITS: number = 12;

/**
 * Constant LEVEL_FORMAT_BITS
 *
 * @description
 * Two-bit error correction indicator written in the format information (ISO/IEC 18004, table 12):
 * the levels are not in their natural order there.
 *
 * @type {Record<CwQrCodeErrorCorrection, number>}
 */
const LEVEL_FORMAT_BITS: Record<CwQrCodeErrorCorrection, number> = { L: 1, M: 0, Q: 3, H: 2 };

/**
 * Constant ECC_CODEWORDS_PER_BLOCK
 *
 * @description
 * Error correction codewords per block, by level (L, M, Q, H) then version (index 0 unused), from
 * ISO/IEC 18004 table 9.
 *
 * @type {readonly (readonly number[])[]}
 */
const ECC_CODEWORDS_PER_BLOCK: readonly (readonly number[])[] = [
  [
    -1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30,
    30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
  [
    -1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28,
    28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28,
  ],
  [
    -1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30,
    30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
  [
    -1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30,
    30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
];

/**
 * Constant ERROR_CORRECTION_BLOCKS
 *
 * @description
 * Number of error correction blocks, by level (L, M, Q, H) then version (index 0 unused), from
 * ISO/IEC 18004 table 9.
 *
 * @type {readonly (readonly number[])[]}
 */
const ERROR_CORRECTION_BLOCKS: readonly (readonly number[])[] = [
  [
    -1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14,
    15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25,
  ],
  [
    -1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23,
    25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49,
  ],
  [
    -1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34,
    34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68,
  ],
  [
    -1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35,
    37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81,
  ],
];

/**
 * Constant PENALTY_RUN
 *
 * @description
 * Penalty score N1 of rule 1, for a run of five same-colored modules; each extra module adds 1.
 *
 * @type {number}
 */
const PENALTY_RUN: number = 3;

/**
 * Constant PENALTY_BLOCK
 *
 * @description
 * Penalty score N2 of rule 2, for each 2 × 2 block of same-colored modules.
 *
 * @type {number}
 */
const PENALTY_BLOCK: number = 3;

/**
 * Constant PENALTY_FINDER
 *
 * @description
 * Penalty score N3 of rule 3, for each finder-like 1:1:3:1:1 pattern next to four light modules.
 *
 * @type {number}
 */
const PENALTY_FINDER: number = 40;

/**
 * Constant PENALTY_BALANCE
 *
 * @description
 * Penalty score N4 of rule 4, for each full 5 % step between the dark module ratio and 50 %.
 *
 * @type {number}
 */
const PENALTY_BALANCE: number = 10;

/**
 * Function encodeQrCode
 *
 * @description
 * Encodes text into a QR Code symbol in byte mode: the text is written as UTF-8. Text with a
 * non-ASCII character starts with the ECI designator 26 (UTF-8, ISO/IEC 18004 section 7.4.2), so a
 * reader that defaults to ISO-8859-1 does not garble it; pure ASCII text, the same in both
 * encodings, carries no ECI header, which every reader handles. Selects the
 * smallest version from 1 to 40 at the given error correction level, adds the Reed-Solomon
 * codewords over GF(256), interleaves the blocks, places the finder, separator, timing and
 * alignment patterns, the format and version information, and applies the data mask with the
 * lowest penalty of the four rules of ISO/IEC 18004 (section 7.8.3). In rule 3, modules outside
 * the symbol count as light, since the quiet zone is light; ties keep the lowest mask number.
 *
 * Implemented here rather than taken from a library: the encoder is small, covered by known vectors
 * in its spec, and keeps `@cadenway/ui` free of a runtime dependency.
 *
 * @param {string} text - Text to encode (an `otpauth://` URI, a link…).
 * @param {CwQrCodeErrorCorrection} errorCorrection - Error correction level, `M` (15 %) by default.
 * @returns {QrSymbol} The symbol's module matrix and the version and mask chosen.
 *
 * @throws {RangeError} When the UTF-8 text exceeds the capacity of version 40 at that level
 * (2,953 bytes at `L`, 2,331 at `M`, 1,663 at `Q`, 1,273 at `H`; one byte fewer for non-ASCII
 * text, whose ECI header takes 12 bits).
 */
export function encodeQrCode(
  text: string,
  errorCorrection: CwQrCodeErrorCorrection = 'M',
): QrSymbol {
  const data: Uint8Array = new TextEncoder().encode(text);
  const eci: boolean = data.some((byte: number) => byte >= 0x80);
  const level: number = LEVEL_INDEX[errorCorrection];
  const version: number = smallestVersion(data.length, level, eci);
  const codewords: number[] = addErrorCorrection(
    dataCodewords(data, version, level, eci),
    version,
    level,
  );
  const size: number = version * 4 + 17;
  const modules: boolean[][] = Array.from({ length: size }, () =>
    new Array<boolean>(size).fill(false),
  );
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    new Array<boolean>(size).fill(false),
  );

  drawFunctionPatterns(modules, reserved, version);
  drawCodewords(modules, reserved, codewords);

  let mask: number = 0;
  let lowest: number = Number.POSITIVE_INFINITY;
  for (let candidate: number = 0; candidate < 8; candidate++) {
    applyMask(modules, reserved, candidate);
    drawFormatBits(modules, reserved, formatInformation(errorCorrection, candidate));
    const score: number = penalty(modules);
    if (score < lowest) {
      lowest = score;
      mask = candidate;
    }
    applyMask(modules, reserved, candidate);
  }
  applyMask(modules, reserved, mask);
  drawFormatBits(modules, reserved, formatInformation(errorCorrection, mask));

  return { version, size, mask, modules };
}

/**
 * Function formatInformation
 *
 * @description
 * Computes the 15-bit format information of a symbol: the level indicator and the mask number,
 * their BCH(15,5) code, XOR-masked with `101010000010010`.
 *
 * @param {CwQrCodeErrorCorrection} errorCorrection - Error correction level.
 * @param {number} mask - Data mask pattern, from 0 to 7.
 * @returns {number} The format information, most significant bit first in reading order.
 */
export function formatInformation(errorCorrection: CwQrCodeErrorCorrection, mask: number): number {
  const data: number = (LEVEL_FORMAT_BITS[errorCorrection] << 3) | mask;
  let remainder: number = data;
  for (let i: number = 0; i < 10; i++) {
    remainder = (remainder << 1) ^ ((remainder >>> 9) * 0x537);
  }
  return ((data << 10) | remainder) ^ 0x5412;
}

/**
 * Function versionInformation
 *
 * @description
 * Computes the 18-bit version information of versions 7 and above: the version number and its
 * BCH(18,6) code.
 *
 * @param {number} version - Symbol version, from 7 to 40.
 * @returns {number} The version information, most significant bit first.
 */
export function versionInformation(version: number): number {
  let remainder: number = version;
  for (let i: number = 0; i < 12; i++) {
    remainder = (remainder << 1) ^ ((remainder >>> 11) * 0x1f25);
  }
  return (version << 12) | remainder;
}

/**
 * Function reedSolomonRemainder
 *
 * @description
 * Computes the error correction codewords of one block: the remainder of the data polynomial,
 * shifted by the degree, divided by the generator polynomial of that degree over GF(256) with the
 * primitive polynomial `x⁸ + x⁴ + x³ + x² + 1`.
 *
 * @param {readonly number[]} data - Data codewords of the block.
 * @param {number} degree - Number of error correction codewords.
 * @returns {number[]} The error correction codewords.
 */
export function reedSolomonRemainder(data: readonly number[], degree: number): number[] {
  const divisor: number[] = generatorPolynomial(degree);
  const remainder: number[] = new Array<number>(degree).fill(0);
  for (const codeword of data) {
    const factor: number = codeword ^ (remainder.shift() ?? 0);
    remainder.push(0);
    divisor.forEach((coefficient: number, index: number) => {
      remainder[index] ^= multiply(coefficient, factor);
    });
  }
  return remainder;
}

/**
 * Function dataCapacity
 *
 * @description
 * Gives the number of data codewords of a version at a level, error correction excluded.
 *
 * @param {number} version - Symbol version, from 1 to 40.
 * @param {CwQrCodeErrorCorrection} errorCorrection - Error correction level.
 * @returns {number} Data codewords available.
 */
export function dataCapacity(version: number, errorCorrection: CwQrCodeErrorCorrection): number {
  return dataCodewordCount(version, LEVEL_INDEX[errorCorrection]);
}

/**
 * Function smallestVersion
 *
 * @description
 * Finds the smallest version whose data codewords hold the byte-mode segment and its ECI header.
 *
 * @param {number} length - Data length in bytes.
 * @param {number} level - Row of the error correction level in the block tables.
 * @param {boolean} eci - Whether the segment starts with the UTF-8 ECI header.
 * @returns {number} Version from 1 to 40.
 *
 * @throws {RangeError} When version 40 is too small.
 */
function smallestVersion(length: number, level: number, eci: boolean): number {
  for (let version: number = 1; version <= 40; version++) {
    if (segmentBits(length, version, eci) <= dataCodewordCount(version, level) * 8) {
      return version;
    }
  }
  throw new RangeError(`QR Code data too long: ${String(length)} bytes.`);
}

/**
 * Function segmentBits
 *
 * @description
 * Length of a byte-mode segment: the ECI header when present (the 4-bit ECI mode indicator and the
 * 8-bit designator), the 4-bit mode indicator, the character count (8 bits up to version 9, 16 bits
 * above) and 8 bits per byte.
 *
 * @param {number} length - Data length in bytes.
 * @param {number} version - Symbol version.
 * @param {boolean} eci - Whether the segment starts with the UTF-8 ECI header.
 * @returns {number} Segment length in bits.
 */
function segmentBits(length: number, version: number, eci: boolean): number {
  return (eci ? ECI_HEADER_BITS : 0) + 4 + countBits(version) + length * 8;
}

/**
 * Function countBits
 *
 * @description
 * Width of the byte-mode character count indicator for a version.
 *
 * @param {number} version - Symbol version.
 * @returns {number} 8 up to version 9, 16 above.
 */
function countBits(version: number): number {
  return version <= 9 ? 8 : 16;
}

/**
 * Function rawCodewordCount
 *
 * @description
 * Number of codewords (data and error correction) a version holds once every function pattern is
 * placed; the leftover remainder bits (0 to 7) are not counted.
 *
 * @param {number} version - Symbol version.
 * @returns {number} Codewords of the symbol.
 */
function rawCodewordCount(version: number): number {
  let modules: number = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const alignments: number = Math.floor(version / 7) + 2;
    modules -= (25 * alignments - 10) * alignments - 55;
    if (version >= 7) {
      modules -= 36;
    }
  }
  return Math.floor(modules / 8);
}

/**
 * Function dataCodewordCount
 *
 * @description
 * Number of data codewords of a version at a level.
 *
 * @param {number} version - Symbol version.
 * @param {number} level - Row of the error correction level in the block tables.
 * @returns {number} Data codewords.
 */
function dataCodewordCount(version: number, level: number): number {
  return (
    rawCodewordCount(version) -
    ECC_CODEWORDS_PER_BLOCK[level][version] * ERROR_CORRECTION_BLOCKS[level][version]
  );
}

/**
 * Function dataCodewords
 *
 * @description
 * Builds the data codewords: the UTF-8 ECI header when asked, the byte-mode segment, up to four
 * terminator bits, zero bits to the
 * byte boundary, then the pad codewords `11101100` and `00010001` in turn.
 *
 * @param {Uint8Array} data - UTF-8 bytes.
 * @param {number} version - Symbol version.
 * @param {number} level - Row of the error correction level in the block tables.
 * @param {boolean} eci - Whether to start with the UTF-8 ECI header.
 * @returns {number[]} Data codewords filling the version's capacity.
 */
function dataCodewords(data: Uint8Array, version: number, level: number, eci: boolean): number[] {
  const capacity: number = dataCodewordCount(version, level) * 8;
  const bits: number[] = [];
  const append: (value: number, width: number) => void = (value: number, width: number): void => {
    for (let i: number = width - 1; i >= 0; i--) {
      bits.push((value >>> i) & 1);
    }
  };
  if (eci) {
    append(0b0111, 4);
    append(UTF8_ECI, 8);
  }
  append(0b0100, 4);
  append(data.length, countBits(version));
  for (const byte of data) {
    append(byte, 8);
  }
  append(0, Math.min(4, capacity - bits.length));
  append(0, (8 - (bits.length % 8)) % 8);

  const codewords: number[] = [];
  for (let i: number = 0; i < bits.length; i += 8) {
    codewords.push(
      bits.slice(i, i + 8).reduce((byte: number, bit: number) => (byte << 1) | bit, 0),
    );
  }
  for (let pad: number = 0xec; codewords.length < capacity / 8; pad ^= 0xec ^ 0x11) {
    codewords.push(pad);
  }
  return codewords;
}

/**
 * Function addErrorCorrection
 *
 * @description
 * Splits the data codewords into blocks (the short blocks first, the long ones one codeword
 * longer), computes each block's error correction codewords, then interleaves the data codewords
 * column by column, followed by the error correction codewords column by column.
 *
 * @param {readonly number[]} data - Data codewords.
 * @param {number} version - Symbol version.
 * @param {number} level - Row of the error correction level in the block tables.
 * @returns {number[]} Final codeword sequence placed in the symbol.
 */
function addErrorCorrection(data: readonly number[], version: number, level: number): number[] {
  const blockCount: number = ERROR_CORRECTION_BLOCKS[level][version];
  const eccLength: number = ECC_CODEWORDS_PER_BLOCK[level][version];
  const raw: number = rawCodewordCount(version);
  const shortBlocks: number = blockCount - (raw % blockCount);
  const shortDataLength: number = Math.floor(raw / blockCount) - eccLength;

  const dataBlocks: number[][] = [];
  const eccBlocks: number[][] = [];
  for (let block: number = 0, offset: number = 0; block < blockCount; block++) {
    const length: number = shortDataLength + (block < shortBlocks ? 0 : 1);
    const blockData: number[] = data.slice(offset, offset + length);
    offset += length;
    dataBlocks.push(blockData);
    eccBlocks.push(reedSolomonRemainder(blockData, eccLength));
  }

  const result: number[] = [];
  for (let column: number = 0; column <= shortDataLength; column++) {
    for (const block of dataBlocks) {
      if (column < block.length) {
        result.push(block[column]);
      }
    }
  }
  for (let column: number = 0; column < eccLength; column++) {
    for (const block of eccBlocks) {
      result.push(block[column]);
    }
  }
  return result;
}

/**
 * Function generatorPolynomial
 *
 * @description
 * Coefficients of `(x − α⁰)(x − α¹)…(x − α^(degree−1))`, highest degree first, the leading 1
 * omitted.
 *
 * @param {number} degree - Polynomial degree.
 * @returns {number[]} The `degree` lower coefficients.
 */
function generatorPolynomial(degree: number): number[] {
  const result: number[] = new Array<number>(degree).fill(0);
  result[degree - 1] = 1;
  let root: number = 1;
  for (let i: number = 0; i < degree; i++) {
    for (let j: number = 0; j < degree; j++) {
      result[j] = multiply(result[j], root);
      if (j + 1 < degree) {
        result[j] ^= result[j + 1];
      }
    }
    root = multiply(root, 0x02);
  }
  return result;
}

/**
 * Function multiply
 *
 * @description
 * Multiplies two elements of GF(256) modulo `x⁸ + x⁴ + x³ + x² + 1` (Russian peasant method, so no
 * logarithm table is kept).
 *
 * @param {number} x - First factor, a byte.
 * @param {number} y - Second factor, a byte.
 * @returns {number} The product, a byte.
 */
function multiply(x: number, y: number): number {
  let product: number = 0;
  for (let i: number = 7; i >= 0; i--) {
    product = (product << 1) ^ ((product >>> 7) * 0x11d);
    product ^= ((y >>> i) & 1) * x;
  }
  return product;
}

/**
 * Function alignmentPositions
 *
 * @description
 * Row and column centers of the alignment patterns of a version (ISO/IEC 18004 annex E): 6, then
 * evenly spaced (by an even step) up to `size − 7`.
 *
 * @param {number} version - Symbol version.
 * @returns {number[]} Centers in increasing order, empty for version 1.
 */
function alignmentPositions(version: number): number[] {
  if (version === 1) {
    return [];
  }
  const count: number = Math.floor(version / 7) + 2;
  const step: number = Math.floor((version * 8 + count * 3 + 5) / (count * 4 - 4)) * 2;
  const positions: number[] = [6];
  for (let position: number = version * 4 + 10; positions.length < count; position -= step) {
    positions.splice(1, 0, position);
  }
  return positions;
}

/**
 * Function setFunctionModule
 *
 * @description
 * Colors a function pattern module and reserves it, so data and masking skip it.
 *
 * @param {boolean[][]} modules - Module matrix.
 * @param {boolean[][]} reserved - Function module flags.
 * @param {number} x - Column.
 * @param {number} y - Row.
 * @param {boolean} dark - Whether the module is dark.
 */
function setFunctionModule(
  modules: boolean[][],
  reserved: boolean[][],
  x: number,
  y: number,
  dark: boolean,
): void {
  modules[y][x] = dark;
  reserved[y][x] = true;
}

/**
 * Function drawFunctionPatterns
 *
 * @description
 * Places the timing patterns, the three finder patterns with their separators, the alignment
 * patterns, the version information, and reserves the format information area.
 *
 * @param {boolean[][]} modules - Module matrix.
 * @param {boolean[][]} reserved - Function module flags.
 * @param {number} version - Symbol version.
 */
function drawFunctionPatterns(modules: boolean[][], reserved: boolean[][], version: number): void {
  const size: number = modules.length;
  for (let i: number = 0; i < size; i++) {
    setFunctionModule(modules, reserved, 6, i, i % 2 === 0);
    setFunctionModule(modules, reserved, i, 6, i % 2 === 0);
  }

  for (const [cx, cy] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ]) {
    for (let dy: number = -4; dy <= 4; dy++) {
      for (let dx: number = -4; dx <= 4; dx++) {
        const x: number = cx + dx;
        const y: number = cy + dy;
        if (x >= 0 && x < size && y >= 0 && y < size) {
          const ring: number = Math.max(Math.abs(dx), Math.abs(dy));
          setFunctionModule(modules, reserved, x, y, ring !== 2 && ring !== 4);
        }
      }
    }
  }

  const centers: number[] = alignmentPositions(version);
  const last: number = centers.length - 1;
  centers.forEach((cy: number, row: number) => {
    centers.forEach((cx: number, column: number) => {
      const overlapsFinder: boolean =
        (row === 0 && column === 0) ||
        (row === 0 && column === last) ||
        (row === last && column === 0);
      if (!overlapsFinder) {
        for (let dy: number = -2; dy <= 2; dy++) {
          for (let dx: number = -2; dx <= 2; dx++) {
            setFunctionModule(
              modules,
              reserved,
              cx + dx,
              cy + dy,
              Math.max(Math.abs(dx), Math.abs(dy)) !== 1,
            );
          }
        }
      }
    });
  });

  drawFormatBits(modules, reserved, 0);

  if (version >= 7) {
    const bits: number = versionInformation(version);
    for (let i: number = 0; i < 18; i++) {
      const dark: boolean = ((bits >>> i) & 1) === 1;
      const a: number = size - 11 + (i % 3);
      const b: number = Math.floor(i / 3);
      setFunctionModule(modules, reserved, a, b, dark);
      setFunctionModule(modules, reserved, b, a, dark);
    }
  }
}

/**
 * Function drawFormatBits
 *
 * @description
 * Writes both copies of the format information around the finder patterns, and the dark module
 * next to the bottom-left finder.
 *
 * @param {boolean[][]} modules - Module matrix.
 * @param {boolean[][]} reserved - Function module flags.
 * @param {number} bits - The 15-bit format information.
 */
function drawFormatBits(modules: boolean[][], reserved: boolean[][], bits: number): void {
  const size: number = modules.length;
  const bit: (index: number) => boolean = (index: number): boolean => ((bits >>> index) & 1) === 1;

  for (let i: number = 0; i <= 5; i++) {
    setFunctionModule(modules, reserved, 8, i, bit(i));
  }
  setFunctionModule(modules, reserved, 8, 7, bit(6));
  setFunctionModule(modules, reserved, 8, 8, bit(7));
  setFunctionModule(modules, reserved, 7, 8, bit(8));
  for (let i: number = 9; i < 15; i++) {
    setFunctionModule(modules, reserved, 14 - i, 8, bit(i));
  }

  for (let i: number = 0; i < 8; i++) {
    setFunctionModule(modules, reserved, size - 1 - i, 8, bit(i));
  }
  for (let i: number = 8; i < 15; i++) {
    setFunctionModule(modules, reserved, 8, size - 15 + i, bit(i));
  }
  setFunctionModule(modules, reserved, 8, size - 8, true);
}

/**
 * Function drawCodewords
 *
 * @description
 * Places the codewords, most significant bit first, in two-module-wide columns from the bottom
 * right, alternately upwards and downwards, skipping function modules and the vertical timing
 * column. The remainder modules left over stay light before masking.
 *
 * @param {boolean[][]} modules - Module matrix.
 * @param {boolean[][]} reserved - Function module flags.
 * @param {readonly number[]} codewords - Interleaved codewords.
 */
function drawCodewords(
  modules: boolean[][],
  reserved: boolean[][],
  codewords: readonly number[],
): void {
  const size: number = modules.length;
  const total: number = codewords.length * 8;
  let index: number = 0;
  for (let right: number = size - 1; right >= 1; right -= 2) {
    if (right === 6) {
      right = 5;
    }
    const upward: boolean = ((right + 1) & 2) === 0;
    for (let step: number = 0; step < size; step++) {
      const y: number = upward ? size - 1 - step : step;
      for (let j: number = 0; j < 2; j++) {
        const x: number = right - j;
        if (!reserved[y][x] && index < total) {
          modules[y][x] = ((codewords[index >>> 3] >>> (7 - (index & 7))) & 1) === 1;
          index++;
        }
      }
    }
  }
}

/**
 * Function masked
 *
 * @description
 * Tells whether a data mask pattern inverts the module at a position (ISO/IEC 18004 table 10).
 *
 * @param {number} mask - Data mask pattern, from 0 to 7.
 * @param {number} x - Column.
 * @param {number} y - Row.
 * @returns {boolean} Whether the module is inverted.
 */
function masked(mask: number, x: number, y: number): boolean {
  switch (mask) {
    case 0:
      return (x + y) % 2 === 0;
    case 1:
      return y % 2 === 0;
    case 2:
      return x % 3 === 0;
    case 3:
      return (x + y) % 3 === 0;
    case 4:
      return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    case 5:
      return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6:
      return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    default:
      return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
  }
}

/**
 * Function applyMask
 *
 * @description
 * Inverts the data modules the mask selects; applying the same mask twice restores the matrix.
 *
 * @param {boolean[][]} modules - Module matrix.
 * @param {boolean[][]} reserved - Function module flags.
 * @param {number} mask - Data mask pattern.
 */
function applyMask(modules: boolean[][], reserved: boolean[][], mask: number): void {
  const size: number = modules.length;
  for (let y: number = 0; y < size; y++) {
    for (let x: number = 0; x < size; x++) {
      if (!reserved[y][x] && masked(mask, x, y)) {
        modules[y][x] = !modules[y][x];
      }
    }
  }
}

/**
 * Function penalty
 *
 * @description
 * Scores a masked symbol with the four rules: runs of five or more same-colored modules in a row
 * or column, 2 × 2 same-colored blocks, finder-like `1011101` patterns with four light modules on
 * one side (outside the symbol counts as light), and the dark module ratio away from 50 %.
 *
 * @param {readonly (readonly boolean[])[]} modules - Module matrix, format information included.
 * @returns {number} The penalty score; the lowest wins.
 */
function penalty(modules: readonly (readonly boolean[])[]): number {
  const size: number = modules.length;
  const rows: boolean[][] = modules.map((row: readonly boolean[]) => [...row]);
  const columns: boolean[][] = rows.map((_: boolean[], x: number) =>
    rows.map((row: boolean[]) => row[x]),
  );
  let score: number = 0;

  for (const line of [...rows, ...columns]) {
    score += runPenalty(line) + finderPenalty(line);
  }

  let dark: number = 0;
  for (let y: number = 0; y < size; y++) {
    for (let x: number = 0; x < size; x++) {
      if (rows[y][x]) {
        dark++;
      }
      if (
        x + 1 < size &&
        y + 1 < size &&
        rows[y][x] === rows[y][x + 1] &&
        rows[y][x] === rows[y + 1][x] &&
        rows[y][x] === rows[y + 1][x + 1]
      ) {
        score += PENALTY_BLOCK;
      }
    }
  }

  const total: number = size * size;
  score += Math.floor((Math.abs(dark * 2 - total) * 10) / total) * PENALTY_BALANCE;
  return score;
}

/**
 * Function runPenalty
 *
 * @description
 * Rule 1 for one row or column: 3 points for each run of five same-colored modules, plus 1 per
 * extra module in the run.
 *
 * @param {readonly boolean[]} line - Modules of the row or column.
 * @returns {number} Rule 1 points.
 */
function runPenalty(line: readonly boolean[]): number {
  let score: number = 0;
  let run: number = 0;
  line.forEach((module: boolean, index: number) => {
    run = index > 0 && module === line[index - 1] ? run + 1 : 1;
    if (run === 5) {
      score += PENALTY_RUN;
    } else if (run > 5) {
      score++;
    }
  });
  return score;
}

/**
 * Function finderPenalty
 *
 * @description
 * Rule 3 for one row or column: 40 points for each `1011101` pattern preceded or followed by four
 * light modules, modules beyond the edge being the light quiet zone.
 *
 * @param {readonly boolean[]} line - Modules of the row or column.
 * @returns {number} Rule 3 points.
 */
function finderPenalty(line: readonly boolean[]): number {
  const light: (from: number, to: number) => boolean = (from: number, to: number): boolean =>
    line.slice(Math.max(from, 0), Math.max(to, 0)).every((module: boolean) => !module);
  let score: number = 0;
  for (let i: number = 0; i + 6 < line.length; i++) {
    if (
      line[i] &&
      !line[i + 1] &&
      line[i + 2] &&
      line[i + 3] &&
      line[i + 4] &&
      !line[i + 5] &&
      line[i + 6] &&
      (light(i - 4, i) || light(i + 7, i + 11))
    ) {
      score += PENALTY_FINDER;
    }
  }
  return score;
}
