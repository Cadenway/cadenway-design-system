/*
 * Type detection, icons and upload times of an attachment. Internal to the entry point; the size
 * wording and the extension come from `@cadenway/ui/core`.
 */

import { ɵextensionOf, ɵperLocale, ɵsameDay } from '@cadenway/ui/core';

import type { CwAttachmentType } from './attachment.types';

/**
 * Constant MINUTE
 *
 * @description
 * Duration of a minute in milliseconds.
 *
 * @type {number}
 */
const MINUTE: number = 60_000;

/**
 * Constant HOUR
 *
 * @description
 * Duration of an hour in milliseconds.
 *
 * @type {number}
 */
const HOUR: number = 60 * MINUTE;

/**
 * Interface UploadFormats
 *
 * @description
 * The `Intl` formatters of the upload times in one locale.
 */
interface UploadFormats {
  // #region Properties
  /**
   * Property relative
   *
   * @description
   * Short relative time for recent minutes and hours (« 5 min. ago » in American English).
   *
   * @type {Intl.RelativeTimeFormat}
   * @readonly
   */
  readonly relative: Intl.RelativeTimeFormat;

  /**
   * Property relativeDay
   *
   * @description
   * Relative time with calendar words (« yesterday » in American English).
   *
   * @type {Intl.RelativeTimeFormat}
   * @readonly
   */
  readonly relativeDay: Intl.RelativeTimeFormat;

  /**
   * Property day
   *
   * @description
   * Day and abbreviated month (« Nov 6 » in American English).
   *
   * @type {Intl.DateTimeFormat}
   * @readonly
   */
  readonly day: Intl.DateTimeFormat;

  /**
   * Property dayYear
   *
   * @description
   * Day, abbreviated month and year, for a file uploaded another year.
   *
   * @type {Intl.DateTimeFormat}
   * @readonly
   */
  readonly dayYear: Intl.DateTimeFormat;
  // #endregion
}

/**
 * Constant FORMATS
 *
 * @description
 * Formatters of a locale, built once per locale for every attachment of the page.
 *
 * @type {(locale: string) => UploadFormats}
 */
const FORMATS: (locale: string) => UploadFormats = ɵperLocale((locale: string): UploadFormats => ({
  relative: new Intl.RelativeTimeFormat(locale, { style: 'short' }),
  relativeDay: new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }),
  day: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }),
  dayYear: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }),
}));

/**
 * Function uploadTime
 *
 * @description
 * When a file was uploaded, as the mockup writes it after the uploader (`App.dc.html`, attachments:
 * « just now », « yesterday », « Nov 6 »): `justNow` under a minute, « 5 min. ago » under an
 * hour, « 2 hr. ago » the same day, « yesterday » the day before, the day and month before that (with
 * the year when it differs) and for a future time; words and formats are those of `locale`.
 *
 * @param {Date} time - Upload time.
 * @param {Date} now - Reference time of the relative wording.
 * @param {string} justNow - Text shown for an upload less than one minute old.
 * @param {string} locale - BCP 47 language tag of the relative and calendar times.
 * @returns {string} Relative or calendar upload time.
 */
export function uploadTime(time: Date, now: Date, justNow: string, locale: string): string {
  const formats: UploadFormats = FORMATS(locale);
  const elapsed: number = now.getTime() - time.getTime();
  if (elapsed >= 0 && elapsed < MINUTE) return justNow;
  if (elapsed >= 0 && elapsed < HOUR) {
    return formats.relative.format(-Math.floor(elapsed / MINUTE), 'minute');
  }
  if (elapsed >= 0 && ɵsameDay(time, now)) {
    return formats.relative.format(-Math.floor(elapsed / HOUR), 'hour');
  }
  const yesterday: Date = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (ɵsameDay(time, yesterday)) return formats.relativeDay.format(-1, 'day');
  const day: Intl.DateTimeFormat =
    time.getFullYear() === now.getFullYear() ? formats.day : formats.dayYear;
  return day.format(time);
}

/**
 * Function uploadDetails
 *
 * @description
 * The uploader and the upload time of an attachment, in that order, leaving out the empty ones. A
 * `Date` is worded by `uploadTime`; a string is already worded by the caller and kept as it is.
 *
 * @param {string} uploadedBy - Who uploaded the file, as displayed, or an empty string.
 * @param {Date | string | null} uploadedAt - Upload time, its wording, or null when unknown.
 * @param {string} justNow - Text shown for an upload less than one minute old.
 * @param {string} locale - BCP 47 language tag of the upload time.
 * @returns {string[]} Non-empty parts to show after the size.
 */
export function uploadDetails(
  uploadedBy: string,
  uploadedAt: Date | string | null,
  justNow: string,
  locale: string,
): string[] {
  const when: string =
    uploadedAt instanceof Date && !Number.isNaN(uploadedAt.getTime())
      ? uploadTime(uploadedAt, new Date(), justNow, locale)
      : typeof uploadedAt === 'string'
        ? uploadedAt
        : '';
  return [uploadedBy.trim(), when.trim()].filter((part: string) => part !== '');
}

/**
 * Constant IMAGES
 *
 * @description
 * Filename extensions recognized as images.
 *
 * @type {Set<string>}
 */
const IMAGES: Set<string> = new Set<string>(['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif']);

/**
 * Function detectType
 *
 * @description
 * The attachment type when none is given: from the MIME type when known, else from the extension of
 * the name; a name without extension that points to a web address is a link.
 *
 * @param {string} name - File name used to infer the extension.
 * @param {string} mimeType - MIME type, or an empty string when unknown.
 * @param {string} href - Address used to recognize links without an extension.
 * @returns {CwAttachmentType} Detected media type, falling back to a file.
 */
export function detectType(name: string, mimeType: string, href: string): CwAttachmentType {
  const mime: string = mimeType.toLowerCase();
  if (mime.startsWith('image/')) return 'image';
  if (mime === 'application/pdf') return 'pdf';
  if (mime !== '') return 'file';
  const extension: string = ɵextensionOf(name);
  if (IMAGES.has(extension)) return 'image';
  if (extension === 'pdf') return 'pdf';
  if (extension === '' && /^https?:\/\//i.test(href)) return 'link';
  return 'file';
}

/**
 * Constant FILE_ICONS
 *
 * @description
 * Neutral icon names for recognized non-image file extensions.
 *
 * @type {Record<string, string>}
 */
const FILE_ICONS: Record<string, string> = {
  csv: 'phosphorFileCsvBold',
  zip: 'phosphorFileZipBold',
};

/**
 * Function typeIcon
 *
 * @description
 * Chooses a neutral icon for an attachment type and filename.
 *
 * @param {CwAttachmentType} type - Detected or explicitly supplied media type.
 * @param {string} name - File name used to distinguish supported file extensions.
 * @returns {string} Registered icon name for the type and extension.
 */
export function typeIcon(type: CwAttachmentType, name: string): string {
  switch (type) {
    case 'image':
      return 'phosphorFileImageBold';
    case 'pdf':
      return 'phosphorFilePdfBold';
    case 'link':
      return 'phosphorLinkSimpleBold';
    default:
      return FILE_ICONS[ɵextensionOf(name)] ?? 'phosphorFileBold';
  }
}

/**
 * Function attachmentMeta
 *
 * @description
 * The second line of an attachment at rest: the domain of a link; otherwise the size, then either
 * the uploader and the upload time when one of them is known (mockup `App.dc.html`, attachments:
 * « 2.4 MB · Inès · yesterday ») or the type word (« 2.4 MB · PDF »). Empty parts are left out.
 *
 * @param {CwAttachmentType} type - Explicit or detected media type.
 * @param {string} name - File name, whose extension names a file type.
 * @param {string} href - Address of a link, or an empty string.
 * @param {string} size - Formatted file size, or an empty string.
 * @param {readonly string[]} details - Uploader and upload time from `uploadDetails`.
 * @param {{ readonly image: string; readonly file: string }} words - Type words of an image and of a file without extension.
 * @returns {string} Parts joined by a middle dot.
 */
export function attachmentMeta(
  type: CwAttachmentType,
  name: string,
  href: string,
  size: string,
  details: readonly string[],
  words: { readonly image: string; readonly file: string },
): string {
  let parts: string[];
  if (type === 'link') {
    parts = [href ? domainOf(href) : '', ...details];
  } else if (details.length > 0) {
    parts = [size, ...details];
  } else {
    const word: string =
      type === 'image'
        ? words.image
        : type === 'pdf'
          ? 'PDF'
          : ɵextensionOf(name).toUpperCase() || words.file;
    parts = [size, word];
  }
  return parts.filter((part: string) => part !== '').join(' · ');
}

/**
 * Function domainOf
 *
 * @description
 * Returns a link hostname without www, or the original address when it cannot be parsed.
 *
 * @param {string} href - Address to parse.
 * @returns {string} Hostname without the www prefix, or the original address if invalid.
 */
export function domainOf(href: string): string {
  try {
    return new URL(href).hostname.replace(/^www\./, '');
  } catch {
    return href;
  }
}
