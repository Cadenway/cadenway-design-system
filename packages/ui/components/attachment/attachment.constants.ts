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
  file: 'Fichier',
  download: 'Télécharger',
  open: 'Ouvrir',
  retry: "Réessayer l'envoi de",
  cancel: "Annuler l'envoi de",
  progress: 'Envoi de',
  processing: "Génération de l'aperçu…",
  processingShort: 'Aperçu…',
  uploading: 'Envoi…',
  failed: 'Échec',
  sending: 'Envoi en cours',
  working: 'Traitement en cours',
  done: 'joint',
  remove: 'Retirer',
  justNow: 'à l’instant',
  preview: 'Aperçu :',
  closePreview: 'Fermer l’aperçu',
  previous: 'Fichier précédent',
  next: 'Fichier suivant',
  unavailable: 'Aperçu indisponible pour ce type de fichier.',
};
