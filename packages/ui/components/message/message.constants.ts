import type { CwMessageLabels, CwMessageThreadLabels, CwMessageToneLabels } from './message.types';

/**
 * Constant CW_MESSAGE_LABELS
 *
 * @description
 * Default English labels for message actions, state and relative time.
 *
 * @type {CwMessageLabels}
 */
export const CW_MESSAGE_LABELS: CwMessageLabels = {
  edited: 'edited',
  sending: 'Sending…',
  failed: 'Failed to send',
  retry: 'Retry',
  remove: 'Delete',
  actions: 'Message actions',
  react: 'React',
  reply: 'Reply',
  more: 'More actions',
  justNow: 'just now',
};

/**
 * Constant CW_MESSAGE_THREAD_LABELS
 *
 * @description
 * Default English text used in the thread summary.
 *
 * @type {CwMessageThreadLabels}
 */
export const CW_MESSAGE_THREAD_LABELS: CwMessageThreadLabels = {
  reply: 'reply',
  replies: 'replies',
  last: 'Last reply',
  at: 'at',
  justNow: 'just now',
};

/**
 * Constant CW_MESSAGE_TONE_LABELS
 *
 * @description
 * Default English tone words read before a notice or note.
 *
 * @type {CwMessageToneLabels}
 */
export const CW_MESSAGE_TONE_LABELS: CwMessageToneLabels = {
  info: 'Info',
  success: 'Success',
  warning: 'Warning',
  error: 'Error',
};
