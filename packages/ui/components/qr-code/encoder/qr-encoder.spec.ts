import type { CwQrCodeErrorCorrection } from '../qr-code.types';
import {
  dataCapacity,
  encodeQrCode,
  formatInformation,
  reedSolomonRemainder,
  versionInformation,
  type QrSymbol,
} from './qr-encoder';

/**
 * Function rows
 *
 * @description
 * Writes a symbol's modules as one string of `1` (dark) and `0` (light) per row, the format the
 * reference vectors below are kept in.
 *
 * @param {QrSymbol} symbol - Encoded symbol.
 * @returns {string[]} Rows top to bottom.
 */
function rows(symbol: QrSymbol): string[] {
  return symbol.modules.map((row: readonly boolean[]) =>
    row.map((dark: boolean) => (dark ? '1' : '0')).join(''),
  );
}

/**
 * Function hex
 *
 * @description
 * Parses space-separated hexadecimal bytes, as codewords are printed in ISO/IEC 18004.
 *
 * @param {string} bytes - Bytes such as `'10 20 0C'`.
 * @returns {number[]} The byte values.
 */
function hex(bytes: string): number[] {
  return bytes.split(' ').map((byte: string) => Number.parseInt(byte, 16));
}

/**
 * Constant OTPAUTH_URI
 *
 * @description
 * A 215-character authenticator setup URI, long enough for version 11, which carries the version
 * information blocks.
 *
 * @type {string}
 */
const OTPAUTH_URI: string =
  'otpauth://totp/Cadenway:camille.martin%40atelier-nord.example?secret=JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP' +
  '&issuer=Cadenway&algorithm=SHA1&digits=6&period=30&image=https%3A%2F%2Fcadenway.example%2Flogo.png';

/**
 * Constant FORMAT_INFORMATION
 *
 * @description
 * The 32 format information strings of ISO/IEC 18004 (annex C, table C.1), by level then mask.
 *
 * @type {Record<CwQrCodeErrorCorrection, readonly string[]>}
 */
const FORMAT_INFORMATION: Record<CwQrCodeErrorCorrection, readonly string[]> = {
  L: [
    '111011111000100',
    '111001011110011',
    '111110110101010',
    '111100010011101',
    '110011000101111',
    '110001100011000',
    '110110001000001',
    '110100101110110',
  ],
  M: [
    '101010000010010',
    '101000100100101',
    '101111001111100',
    '101101101001011',
    '100010111111001',
    '100000011001110',
    '100111110010111',
    '100101010100000',
  ],
  Q: [
    '011010101011111',
    '011000001101000',
    '011111100110001',
    '011101000000110',
    '010010010110100',
    '010000110000011',
    '010111011011010',
    '010101111101101',
  ],
  H: [
    '001011010001001',
    '001001110111110',
    '001110011100111',
    '001100111010000',
    '000011101100010',
    '000001001010101',
    '000110100001100',
    '000100000111011',
  ],
};

describe('encodeQrCode', () => {
  it('computes the format information of every level and mask', () => {
    for (const level of ['L', 'M', 'Q', 'H'] as const) {
      FORMAT_INFORMATION[level].forEach((expected: string, mask: number) => {
        expect(formatInformation(level, mask).toString(2).padStart(15, '0')).toBe(expected);
      });
    }
  });

  it('computes the version information of versions 7 and 40', () => {
    expect(versionInformation(7).toString(2).padStart(18, '0')).toBe('000111110010010100');
    expect(versionInformation(40).toString(2).padStart(18, '0')).toBe('101000110001101001');
  });

  it('computes the Reed-Solomon codewords of the ISO/IEC 18004 example (1-M)', () => {
    expect(
      reedSolomonRemainder(hex('10 20 0C 56 61 80 EC 11 EC 11 EC 11 EC 11 EC 11'), 10),
    ).toEqual(hex('A5 24 D4 C1 ED 36 C7 87 2C 55'));
  });

  it('computes the Reed-Solomon codewords of a byte-mode block', () => {
    // « Cadenway » at 1-M: mode 0100, count 8, the bytes, terminator and padding; error correction
    // from python-qrcode 8.2.
    expect(
      reedSolomonRemainder(hex('40 84 36 16 46 56 E7 76 17 90 EC 11 EC 11 EC 11'), 10),
    ).toEqual(hex('F9 E4 D0 18 7D 49 3E 81 3F 7E'));
  });

  it('gives the data capacity of the ISO/IEC 18004 tables', () => {
    expect([1, 9, 10, 40].map((version: number) => dataCapacity(version, 'L'))).toEqual([
      19, 232, 274, 2956,
    ]);
    expect([1, 9, 10, 40].map((version: number) => dataCapacity(version, 'M'))).toEqual([
      16, 182, 216, 2334,
    ]);
    expect([1, 9, 10, 40].map((version: number) => dataCapacity(version, 'Q'))).toEqual([
      13, 132, 154, 1666,
    ]);
    expect([1, 9, 10, 40].map((version: number) => dataCapacity(version, 'H'))).toEqual([
      9, 100, 122, 1276,
    ]);
  });

  it('chooses the smallest version holding the UTF-8 bytes', () => {
    expect(encodeQrCode('a'.repeat(14))).toMatchObject({ version: 1, size: 21 });
    expect(encodeQrCode('a'.repeat(15))).toMatchObject({ version: 2, size: 25 });
    expect(encodeQrCode('a'.repeat(180))).toMatchObject({ version: 9, size: 53 });
    expect(encodeQrCode('a'.repeat(181))).toMatchObject({ version: 10, size: 57 });
    // Non-ASCII text adds the 12-bit UTF-8 ECI header: 12 bytes fit 1-M, where 14 ASCII bytes do.
    expect(encodeQrCode('é'.repeat(6))).toMatchObject({ version: 1 });
    expect(encodeQrCode('é'.repeat(7))).toMatchObject({ version: 2 });
    expect(encodeQrCode('é' + 'a'.repeat(11))).toMatchObject({ version: 1 });
    expect(encodeQrCode('é' + 'a'.repeat(12))).toMatchObject({ version: 2 });
    expect(encodeQrCode('a'.repeat(14), 'H')).toMatchObject({ version: 2 });
    expect(encodeQrCode('a'.repeat(15), 'H')).toMatchObject({ version: 3 });
    expect(encodeQrCode('a'.repeat(2331))).toMatchObject({ version: 40, size: 177 });
  });

  it('throws a RangeError past the capacity of version 40', () => {
    expect(() => encodeQrCode('a'.repeat(2332))).toThrow(RangeError);
    expect(() => encodeQrCode('a'.repeat(2953), 'L')).not.toThrow();
    expect(() => encodeQrCode('a'.repeat(2954), 'L')).toThrow(RangeError);
    expect(() => encodeQrCode('é' + 'a'.repeat(2328))).not.toThrow();
    expect(() => encodeQrCode('é' + 'a'.repeat(2329))).toThrow(RangeError);
  });

  // python-qrcode 8.2 with a pseudo segment writing the ECI mode 0111 and designator 26 before the
  // byte segment (it has no ECI support of its own), built with mask 4, the one this encoder keeps.
  it('starts non-ASCII text with the UTF-8 ECI header (1-M, mask 4)', () => {
    const symbol: QrSymbol = encodeQrCode('Café');

    expect(symbol).toMatchObject({ version: 1, size: 21, mask: 4 });
    expect(rows(symbol)).toEqual([
      '111111101101101111111',
      '100000100000101000001',
      '101110100111101011101',
      '101110101001001011101',
      '101110101000101011101',
      '100000101101001000001',
      '111111101010101111111',
      '000000001001100000000',
      '100010111101011111001',
      '001111000111100001101',
      '101011110001001111010',
      '001001000010011111000',
      '110111110010111001011',
      '000000001100111101111',
      '111111101100110101110',
      '100000100101100101001',
      '101110101111001011110',
      '101110100101100111101',
      '101110100101001111100',
      '100000100110011110011',
      '111111101110111110001',
    ]);
  });

  // The two reference matrices come from python-qrcode 8.2 in byte mode, built with each of the 8
  // masks; the mask kept is the lowest score of the four penalty rules, recomputed outside this
  // encoder with the same reading of rule 3 (python-qrcode's own choice ignores the quiet zone
  // there, so it keeps mask 0 for « Cadenway »; any mask decodes).
  it('matches the reference matrix of a short text (1-M, mask 1)', () => {
    const symbol: QrSymbol = encodeQrCode('Cadenway');

    expect(symbol).toMatchObject({ version: 1, size: 21, mask: 1 });
    expect(rows(symbol)).toEqual([
      '111111101000101111111',
      '100000100010101000001',
      '101110101010001011101',
      '101110100001101011101',
      '101110100000101011101',
      '100000101100001000001',
      '111111101010101111111',
      '000000000001000000000',
      '101000110111100100101',
      '101101001000001110001',
      '000011100010001010101',
      '111100011010100101011',
      '101101111110011111011',
      '000000001101011011000',
      '111111101001110011101',
      '100000100111011111000',
      '101110100011111011010',
      '101110100100000111000',
      '101110101110001010111',
      '100000100010100011000',
      '111111101010001001001',
    ]);
  });

  it('matches the reference matrix of an otpauth URI (11-M, mask 2)', () => {
    const symbol: QrSymbol = encodeQrCode(OTPAUTH_URI);

    expect(OTPAUTH_URI).toHaveLength(215);
    expect(symbol).toMatchObject({ version: 11, size: 61, mask: 2 });
    expect(rows(symbol)).toEqual([
      '1111111001001101111011110000111101000000101101001101101111111',
      '1000001001111100000010010101111001111011010101101001101000001',
      '1011101010010010011111100100101100100111110010111011101011101',
      '1011101011100110110000011100110001111010000101111110101011101',
      '1011101011010000101110011010111110100111010100101111001011101',
      '1000001011000011001100110101100011011000001101000110001000001',
      '1111111010101010101010101010101010101010101010101010101111111',
      '0000000011001001110110011100100011011011001101010110100000000',
      '1011111001111110000101001101111110011100011100111111101111100',
      '0010110000110001100110101001011010001101011010010100011100001',
      '0111101000110101001010010000010100101011010001101111110100111',
      '0101110011001001010000010110011101100101101011001111000110001',
      '1011011010111100011110111100011001011100010101111001011101101',
      '0001010101001011010011110000100010011100011110010100001100100',
      '0110001110011101010001011011011100010000111101110010010101011',
      '1110000010110001110000011100011011011100011101011010011010000',
      '1101101011010000110101111001010000001101011001001001100101110',
      '1111000000001100101011001011011100011100011101011100001010100',
      '1001011010110000000101111001101101101011010001101101000100111',
      '0101100000010100110100101100011110001100110010010011010110010',
      '1001011111100000001000001001000000011100011101101101101000111',
      '1010010101000111001000001100010011000001011110010101011100100',
      '0000111100010101001100001110000000101111000101101010100110111',
      '1000000000011011001011100001010011000001101111011000111100001',
      '1010011011100001000010111100001110001100011100011001101100101',
      '1101010011000001100111101011011001011000001111001101011111100',
      '0001001000100101111111011011101110000101011000001010100101111',
      '1011000011111000111000101000001011011110000001000100100010011',
      '1010111110101011111100100100111111111000011100011000111111000',
      '0000100010101011111111011100100010010101001010011100100011111',
      '0111101010010100010001111010101010101010010011111010101010011',
      '1111100011101111101000101001100011000011111110000101100010001',
      '0111111111010100111100100100111111011000010100001100111110100',
      '1001000001100100101010111000010110000100011010001001101100000',
      '0110011110111011011010000111100011010101011110101111011010011',
      '0001010111011000111000111011111100101111001000001001100111011',
      '1000001000000101101011011100101111010010100111110001001111110',
      '1001110000010010010110011011110000000101101010000101010100011',
      '0100001010100000000101010111011111110110110111110001111101010',
      '1100110010011011010110101011101101010000100011110110101000001',
      '0110001111110111110110101111111111101110001100001111111000101',
      '0001000010100001101000010000100110011101011100011101100101010',
      '1001011001111000011001000011111101011000010001110010011011111',
      '1111000010011101100011110101011100110111110110111110010000011',
      '1001101101100011011000100101011011111010000101111011010111110',
      '1001100000011010010000011011100000111110110110110100010001000',
      '0011011010001001101101001000001011001001001001001010011111111',
      '0100000000111110010100100000111100010111000000000110100000001',
      '1110011110101011111101000100101101001000000101011111100100011',
      '1010000111111110001010101000111010010100111100010100101100011',
      '0011111110110011100101011001001101100011000111101111001111011',
      '1110100010100011001001101100101001100001100010010110110000001',
      '1111001110011101011000110000111111101000011101011111111110101',
      '0000000011000000001111101111100010011100101101001101100010000',
      '1111111001101111100011110100101011011001010100111111101010001',
      '1000001011000000001101000100100010011100010101101011100011000',
      '1011101011111001000000010101111110101111011000001111111110101',
      '1011101011111001100011111111011100011100011100010000001011001',
      '1011101011110001100110011001100001101011001000111110011001001',
      '1000001001000000100011111101001010000000111010110101011000001',
      '1111111011000101100101011000010101101100001100001000000101111',
    ]);
  });
});
