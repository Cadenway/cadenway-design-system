/**
 * Type CwAttachmentType
 *
 * @description
 * What an attachment is: an image, a PDF, another file, or a link; sets its media and main action.
 *
 * @type {'image' | 'pdf' | 'file' | 'link'}
 */
export type CwAttachmentType = 'image' | 'pdf' | 'file' | 'link';

/**
 * Type CwAttachmentState
 *
 * @description
 * Upload state of an attachment, mirrored on `data-state`.
 *
 * @type {'done' | 'uploading' | 'processing' | 'error'}
 */
export type CwAttachmentState = 'done' | 'uploading' | 'processing' | 'error';

/**
 * Type CwAttachmentSize
 *
 * @description
 * A card (`default`, 58 px) or a compact chip (`sm`, 28 px, composer and form fields).
 *
 * @type {'default' | 'sm'}
 */
export type CwAttachmentSize = 'default' | 'sm';

/**
 * Type CwAttachmentOrientation
 *
 * @description
 * A horizontal card or chip, or a `vertical` thumbnail (144 px wide, 4:3 preview).
 *
 * @type {'horizontal' | 'vertical'}
 */
export type CwAttachmentOrientation = 'horizontal' | 'vertical';

/**
 * Interface CwAttachmentLabels
 *
 * @description
 * The English default texts of an attachment; each one can be replaced through the `labels` input. The texts
 * added after the first release (from `justNow`) are optional in the type so existing label objects
 * stay valid; `CW_ATTACHMENT_LABELS` always defines them.
 */
export interface CwAttachmentLabels {
  // #region Properties
  /**
   * Property image
   * @readonly
   *
   * @description
   * Type word of an image on the second line (« 312 KB · Image »).
   *
   * @type {string}
   */
  readonly image: string;

  /**
   * Property file
   * @readonly
   *
   * @description
   * Type word of a file without extension.
   *
   * @type {string}
   */
  readonly file: string;

  /**
   * Property download
   * @readonly
   *
   * @description
   * Accessible name of the download action, before the name.
   *
   * @type {string}
   */
  readonly download: string;

  /**
   * Property open
   * @readonly
   *
   * @description
   * Accessible name of the open action of a link, before the name.
   *
   * @type {string}
   */
  readonly open: string;

  /**
   * Property retry
   * @readonly
   *
   * @description
   * Accessible name of the retry action, before the name.
   *
   * @type {string}
   */
  readonly retry: string;

  /**
   * Property cancel
   * @readonly
   *
   * @description
   * Accessible name of the cancel action, before the name.
   *
   * @type {string}
   */
  readonly cancel: string;

  /**
   * Property progress
   * @readonly
   *
   * @description
   * Accessible name of the progress bar, before the name.
   *
   * @type {string}
   */
  readonly progress: string;

  /**
   * Property processing
   * @readonly
   *
   * @description
   * Second line while the preview is generated.
   *
   * @type {string}
   */
  readonly processing: string;

  /**
   * Property processingShort
   * @readonly
   *
   * @description
   * Shorter second line while processing, on a compact chip.
   *
   * @type {string}
   */
  readonly processingShort: string;

  /**
   * Property uploading
   * @readonly
   *
   * @description
   * Second line of a thumbnail while uploading, before the percentage.
   *
   * @type {string}
   */
  readonly uploading: string;

  /**
   * Property failed
   * @readonly
   *
   * @description
   * Second line of a failed compact chip.
   *
   * @type {string}
   */
  readonly failed: string;

  /**
   * Property sending
   * @readonly
   *
   * @description
   * Accessible name of the spinner while uploading.
   *
   * @type {string}
   */
  readonly sending: string;

  /**
   * Property working
   * @readonly
   *
   * @description
   * Accessible name of the spinner while processing.
   *
   * @type {string}
   */
  readonly working: string;

  /**
   * Property done
   * @readonly
   *
   * @description
   * Announced when the upload ends, after the name.
   *
   * @type {string}
   */
  readonly done: string;

  /**
   * Property justNow
   * @readonly
   *
   * @description
   * Upload time of a file uploaded less than a minute ago (« just now »).
   *
   * @type {string | undefined}
   */
  readonly justNow?: string;

  /**
   * Property preview
   * @readonly
   *
   * @description
   * Accessible name of the viewer, before the shown name (« Preview: mockup.png »).
   *
   * @type {string | undefined}
   */
  readonly preview?: string;

  /**
   * Property closePreview
   * @readonly
   *
   * @description
   * Accessible name of the viewer's close button.
   *
   * @type {string | undefined}
   */
  readonly closePreview?: string;

  /**
   * Property previous
   * @readonly
   *
   * @description
   * Accessible name of the viewer's previous file button.
   *
   * @type {string | undefined}
   */
  readonly previous?: string;

  /**
   * Property next
   * @readonly
   *
   * @description
   * Accessible name of the viewer's next file button.
   *
   * @type {string | undefined}
   */
  readonly next?: string;

  /**
   * Property unavailable
   * @readonly
   *
   * @description
   * Shown by the viewer for a file it cannot draw, above the download button.
   *
   * @type {string | undefined}
   */
  readonly unavailable?: string;
  // #endregion
}

/**
 * Interface CwAttachmentViewerItem
 *
 * @description
 * One file of `cw-attachment-viewer`, with the fields of `cw-attachment` that the viewer shows.
 * Consumers may pass their own records with extra fields: the viewer hands the same object back
 * through `download`.
 */
export interface CwAttachmentViewerItem {
  // #region Properties
  /**
   * Property name
   * @readonly
   *
   * @description
   * File name, shown in the header and used as the image's text alternative.
   *
   * @type {string}
   */
  readonly name: string;

  /**
   * Property src
   * @readonly
   *
   * @description
   * Address of the image to draw. An image without one shows a loading placeholder until the
   * consumer provides it (for example a signed address fetched when the file is shown); an image
   * that fails to load shows the unavailable panel.
   *
   * @type {string | undefined}
   */
  readonly src?: string;

  /**
   * Property type
   * @readonly
   *
   * @description
   * Explicit media type; detected from `mimeType`, then the extension of `name`, when absent. Only
   * `image` is drawn: pass `file` for an image the viewer must not render (an SVG, for example).
   *
   * @type {CwAttachmentType | undefined}
   */
  readonly type?: CwAttachmentType;

  /**
   * Property mimeType
   * @readonly
   *
   * @description
   * MIME type used to detect the media type.
   *
   * @type {string | undefined}
   */
  readonly mimeType?: string;

  /**
   * Property fileSize
   * @readonly
   *
   * @description
   * File size in bytes, shown in the header and on the download button; null or absent when unknown.
   *
   * @type {number | null | undefined}
   */
  readonly fileSize?: number | null;

  /**
   * Property uploadedBy
   * @readonly
   *
   * @description
   * Who uploaded the file, as displayed (the mockup shows the first name).
   *
   * @type {string | undefined}
   */
  readonly uploadedBy?: string;

  /**
   * Property uploadedAt
   * @readonly
   *
   * @description
   * When the file was uploaded: a `Date` worded in the provided locale, or a string already worded.
   *
   * @type {Date | string | null | undefined}
   */
  readonly uploadedAt?: Date | string | null;

  /**
   * Property href
   * @readonly
   *
   * @description
   * Download address; with it the download actions are links with the `download` attribute, and
   * they still emit `download`.
   *
   * @type {string | undefined}
   */
  readonly href?: string;
  // #endregion
}

/**
 * Interface CwAttachmentProvidedLabels
 *
 * @description
 * Complete default texts accepted by the provider, including dedicated input defaults.
 */
export interface CwAttachmentProvidedLabels extends CwAttachmentLabels {
  // #region Properties
  /**
   * Property remove
   *
   * @description
   * Accessible name prefix of the remove action.
   *
   * @type {string}
   * @readonly
   */
  readonly remove: string;
  // #endregion
}
