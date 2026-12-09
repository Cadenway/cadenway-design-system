import type { CwBlockEditorProvidedLabels } from './block-editor.types';
import type {
  CwBlockEditorLabels,
  CwBlockKind,
  CwBlockType,
  CwInlineMarkButton,
} from './block-editor.types';

/**
 * Constant CW_BLOCK_TYPES
 *
 * @description
 * The ten block types of the mockup (App.dc.html, `BLOCK_TYPES`), in its order, with its labels, icons and Markdown hints: the default entries of the « / » menu.
 *
 * @type {readonly CwBlockType[]}
 */
export const CW_BLOCK_TYPES: readonly CwBlockType[] = [
  { kind: 'p', label: 'Text', icon: 'phosphorTextTBold', hint: '' },
  { kind: 'h1', label: 'Heading 1', icon: 'phosphorTextHOneBold', hint: '#' },
  { kind: 'h2', label: 'Heading 2', icon: 'phosphorTextHTwoBold', hint: '##' },
  { kind: 'h3', label: 'Heading 3', icon: 'phosphorTextHThreeBold', hint: '###' },
  { kind: 'li', label: 'Bulleted list', icon: 'phosphorListBulletsBold', hint: '-' },
  { kind: 'ol', label: 'Numbered list', icon: 'phosphorListNumbersBold', hint: '1.' },
  { kind: 'todo', label: 'Task list', icon: 'phosphorCheckSquareBold', hint: '[]' },
  { kind: 'quote', label: 'Quote', icon: 'phosphorQuotesBold', hint: '>' },
  { kind: 'code', label: 'Code block', icon: 'phosphorCodeBlockBold', hint: '```' },
  { kind: 'hr', label: 'Divider', icon: 'phosphorMinusBold', hint: '---' },
];

/**
 * Constant CW_INLINE_MARKS
 *
 * @description
 * The five inline marks of the mockup, in its order: bold, italic, underline, strike, code.
 *
 * @type {readonly CwInlineMarkButton[]}
 */
export const CW_INLINE_MARKS: readonly CwInlineMarkButton[] = [
  { mark: 'bold', label: 'Bold', icon: 'phosphorTextBBold', shortcut: ['Ctrl', 'B'] },
  { mark: 'italic', label: 'Italic', icon: 'phosphorTextItalicBold', shortcut: ['Ctrl', 'I'] },
  {
    mark: 'underline',
    label: 'Underline',
    icon: 'phosphorTextUnderlineBold',
    shortcut: ['Ctrl', 'U'],
  },
  {
    mark: 'strike',
    label: 'Strikethrough',
    icon: 'phosphorTextStrikethroughBold',
    shortcut: ['Ctrl', 'Shift', 'X'],
  },
  { mark: 'code', label: 'Code', icon: 'phosphorCodeBold', shortcut: ['Ctrl', 'E'] },
];

/**
 * Constant CW_TOOLBAR_BLOCKS
 *
 * @description
 * The block buttons of the document toolbar (mockup App.dc.html, `blockBtns`).
 *
 * @type {readonly CwBlockKind[]}
 */
export const CW_TOOLBAR_BLOCKS: readonly CwBlockKind[] = [
  'li',
  'ol',
  'todo',
  'quote',
  'code',
  'hr',
];

/**
 * Constant CW_BLOCK_EDITOR_LABELS
 *
 * @description
 * Default English texts of `cw-block-editor` (mockup App.dc.html and CommentComposer sheet).
 *
 * @type {CwBlockEditorLabels}
 */
export const CW_BLOCK_EDITOR_LABELS: CwBlockEditorLabels = {
  toolbar: 'Formatting',
  blockType: 'Block type',
  blockMenu: 'Blocks',
  mentionMenu: 'People',
  noResults: 'No results',
  oneResult: '1 result',
  manyResults: '{count} results',
  choose: 'choose',
  insert: 'insert',
  up: 'Up',
  down: 'Down',
  enter: 'Enter',
  link: 'Link',
  linkPanel: 'Insert link',
  linkUrl: 'Link address',
  linkPlaceholder: 'https://…',
  linkApply: 'Insert',
  emptyBlock: 'Type “/” to insert a block',
  check: 'Check “{text}”',
  uncheck: 'Uncheck “{text}”',
  task: 'task',
};

/**
 * Constant PROVIDED_LABELS
 *
 * @description
 * Complete English defaults used by the labels provider and token.
 *
 * @type {CwBlockEditorProvidedLabels}
 */
const PROVIDED_LABELS: CwBlockEditorProvidedLabels = {
  ...CW_BLOCK_EDITOR_LABELS,
  placeholder: 'Write, or type “/” to insert a block',
  ariaLabel: 'Document content',
  blockTypes: CW_BLOCK_TYPES,
  inlineMarks: CW_INLINE_MARKS,
};

/**
 * Function getProvidedLabels
 *
 * @description
 * Returns the complete English defaults for the provider and token.
 *
 * @returns {CwBlockEditorProvidedLabels} Complete default texts.
 */
export function getProvidedLabels(): CwBlockEditorProvidedLabels {
  return PROVIDED_LABELS;
}
