import type { CwDropzoneFileLabels, CwDropzoneProvidedLabels } from './dropzone.types';

/**
 * Constant CW_DROPZONE_LABELS
 *
 * @description
 * Default English labels for dropzone states and limits, replaced with `provideCwDropzoneLabels`.
 *
 * @type {CwDropzoneProvidedLabels}
 */
export const CW_DROPZONE_LABELS: CwDropzoneProvidedLabels = {
  title: 'Drop files',
  browse: 'browse',
  max: 'max',
  or: 'or',
  browseAria: 'files',
  drop: 'Release to attach',
  reject: 'File type not accepted',
  limit: 'Limit reached',
  file: 'file',
  files: 'files',
};

/**
 * Constant CW_DROPZONE_FILE_LABELS
 *
 * @description
 * Default English labels for upload file rows, replaced with `provideCwDropzoneFileLabels`.
 *
 * @type {CwDropzoneFileLabels}
 */
export const CW_DROPZONE_FILE_LABELS: CwDropzoneFileLabels = {
  queued: 'Queued',
  of: 'of',
  progress: 'Uploading',
  sending: 'Uploading',
  cancel: 'Cancel upload of',
  retry: 'Retry upload of',
  remove: 'Remove',
  done: 'attached',
};
