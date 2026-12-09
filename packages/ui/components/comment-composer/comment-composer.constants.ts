import type { CwCommentComposerProvidedLabels } from './comment-composer.types';
import type { CwCommentComposerLabels, CwComposerCommand } from './comment-composer.types';

/**
 * Constant CW_COMPOSER_COMMANDS
 *
 * @description
 * The blocks offered after “/” by default (CommentComposer sheet, `commands`: title, lists, box,
 * code, quote), with the labels and Markdown hints of its preview.
 *
 * @type {readonly CwComposerCommand[]}
 */
export const CW_COMPOSER_COMMANDS: readonly CwComposerCommand[] = [
  { kind: 'h2', label: 'Heading', hint: '##' },
  { kind: 'li', label: 'Bulleted list', hint: '-' },
  { kind: 'ol', label: 'Numbered list', hint: '1.' },
  { kind: 'todo', label: 'Checkbox', hint: '[ ]' },
  { kind: 'code', label: 'Code block', hint: '```' },
  { kind: 'quote', label: 'Quote', hint: '>' },
];

/**
 * Constant CW_COMMENT_COMPOSER_LABELS
 *
 * @description
 * Default English texts of `cw-comment-composer` from the design system sheet and preview,
 * replaced with `provideCwCommentComposerLabels`.
 *
 * @type {CwCommentComposerLabels}
 */
export const CW_COMMENT_COMPOSER_LABELS: CwCommentComposerLabels = {
  editor: 'Comment',
  toolbar: 'Formatting',
  formatting: 'Formatting',
  bold: 'Bold',
  italic: 'Italic',
  link: 'Link',
  bulletList: 'Bulleted list',
  code: 'Code',
  mention: 'Mention someone',
  attach: 'Attach a file',
  send: 'Send',
  save: 'Save',
  cancel: 'Cancel',
  retry: 'Retry',
  sendKeys: ['Ctrl', 'Enter'],
};

/**
 * Constant PROVIDED_LABELS
 *
 * @description
 * Complete English defaults used by the labels provider and token.
 *
 * @type {CwCommentComposerProvidedLabels}
 */
const PROVIDED_LABELS: CwCommentComposerProvidedLabels = {
  ...CW_COMMENT_COMPOSER_LABELS,
  placeholder: 'Write a comment…',
  disabledText: 'Comments are turned off',
  commands: CW_COMPOSER_COMMANDS,
};

/**
 * Function getProvidedLabels
 *
 * @description
 * Returns the complete English defaults for the provider and token.
 *
 * @returns {CwCommentComposerProvidedLabels} Complete default texts.
 */
export function getProvidedLabels(): CwCommentComposerProvidedLabels {
  return PROVIDED_LABELS;
}
