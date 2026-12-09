/*
 * Public API of @cadenway/ui/components/markdown (rich text of the mockup, App.dc.html rich text section).
 *
 * Explicit named exports only (.claude/rules/public-api.md). The four `ɵ` re-exports preserve
 * compatibility with the former location of the shared grammar.
 */

export { CwMarkdown } from './markdown.component';
export { ɵcreateMarked } from './markdown.marked';
export { ɵwriteMention } from '@cadenway/ui/core';
export type { ɵMentionToken, ɵUnderlineToken } from '@cadenway/ui/core';

export { CW_MARKDOWN_LABELS } from './markdown.constants';
export { provideCwMarkdownLabels } from './markdown.providers';
export type { CwMarkdownLabels, CwMarkdownTaskToggle } from './markdown.types';
