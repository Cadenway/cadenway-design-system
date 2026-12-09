import type { CwAttachmentProvidedLabels } from './attachment.types';

/**
 * Constant CW_ATTACHMENT_LABELS
 *
 * @description
 * Default texts from the Attachment sheet of the Design System artifact, and those of the viewer
 * and the upload time from the mockup (`App.dc.html`, attachments and their preview).
 *
 * @type {Required<CwAttachmentProvidedLabels>}
 */
export const CW_ATTACHMENT_LABELS: Required<CwAttachmentProvidedLabels> = {
  image: 'Image',
  file: 'File',
  download: 'Download',
  open: 'Open',
  retry: 'Retry uploading',
  cancel: 'Cancel uploading',
  progress: 'Uploading',
  processing: 'Generating preview…',
  processingShort: 'Preview…',
  uploading: 'Uploading…',
  failed: 'Failed',
  sending: 'Uploading',
  working: 'Processing',
  done: 'attached',
  remove: 'Remove',
  justNow: 'just now',
  preview: 'Preview:',
  closePreview: 'Close preview',
  previous: 'Previous file',
  next: 'Next file',
  unavailable: 'Preview not available for this file type.',
};
