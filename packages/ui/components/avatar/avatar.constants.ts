import type { CwAvatarProvidedLabels } from './avatar.types';

/**
 * Constant CW_AVATAR_LABELS
 *
 * @description
 * Default texts from the Avatar sheet of the Design System artifact; every text is defined, the
 * optional presences included.
 *
 * @type {Required<CwAvatarProvidedLabels>}
 */
export const CW_AVATAR_LABELS: Required<CwAvatarProvidedLabels> = {
  unknown: 'Unknown user',
  online: 'online',
  away: 'away',
  dnd: 'do not disturb',
  invisible: 'invisible',
  disabled: 'deactivated',
  group: 'Assignees',
  othersPrefix: 'and',
  add: 'Assign',
};
