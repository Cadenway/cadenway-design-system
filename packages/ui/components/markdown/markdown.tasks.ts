/*
 * Rewrites one task marker of a Markdown source, for the clickable task boxes of `cw-markdown`.
 * Internal to the entry point. `marked` tokens carry no source offsets, and the `raw` of a nested
 * list or quote is the dedented text, not the source: the marker is found by a line scan and the
 * candidate is confirmed by lexing the rewritten source, so only that task changes and every other
 * byte (line endings, indentation, duplicate lines, code blocks) stays as it was.
 */

import type { MarkdownBlock } from './markdown.tree';

/**
 * Constant TASK_MARKER
 *
 * @description
 * A line that may open a task item: indentation, quote markers and one or more list bullets (`-`,
 * `+`, `*`, `1.` or `1)`), then `[ ]`, `[x]` or `[X]`. The capture is the character inside the
 * brackets. A superset of what `marked` reads as a task: every candidate is confirmed by lexing.
 *
 * @type {RegExp}
 */
const TASK_MARKER: RegExp = /^[ \t>]*(?:(?:[-+*]|\d{1,9}[.)])[ \t]+[ \t>]*)+\[([ xX])\]/gm;

/**
 * Interface MarkerCandidate
 *
 * @description
 * A bracket that may hold the state of a task.
 */
interface MarkerCandidate {
  // #region Properties
  /**
   * Property offset
   * @readonly
   *
   * @description
   * Position in the source of the character between the brackets.
   *
   * @type {number}
   */
  readonly offset: number;

  /**
   * Property checked
   * @readonly
   *
   * @description
   * Whether the bracket reads as checked (`x` or `X`).
   *
   * @type {boolean}
   */
  readonly checked: boolean;
  // #endregion
}

/**
 * Function taskStates
 *
 * @description
 * Lists the checked state of every task of a rendered source. The walk follows the numbering of
 * `toBlocks` (an item before its nested items, quotes in place), so position `i` is `taskIndex` `i`.
 *
 * @param {readonly MarkdownBlock[]} blocks - Rendering model produced by `toBlocks`.
 * @param {boolean[]} states - Accumulator filled in document order.
 *
 * @returns {boolean[]} Checked state of each task, indexed by `taskIndex`.
 */
export function taskStates(blocks: readonly MarkdownBlock[], states: boolean[] = []): boolean[] {
  for (const block of blocks) {
    if (block.kind === 'list') {
      for (const item of block.items) {
        if (item.taskIndex !== null) states.push(item.checked);
        taskStates(item.children, states);
      }
    } else if (block.kind === 'blockquote') {
      taskStates(block.children, states);
    }
  }
  return states;
}

/**
 * Function candidatesOf
 *
 * @description
 * Finds every bracket of the source placed where a task marker may stand.
 *
 * @param {string} source - Markdown source as the consumer stores it.
 *
 * @returns {MarkerCandidate[]} Candidates in source order.
 */
function candidatesOf(source: string): MarkerCandidate[] {
  return Array.from(source.matchAll(TASK_MARKER), (match) => ({
    offset: match.index + match[0].length - 2,
    checked: match[1] !== ' ',
  }));
}

/**
 * Function sameStatesBut
 *
 * @description
 * Reports whether two state lists differ only at one position.
 *
 * @param {readonly boolean[]} before - States of the original source.
 * @param {readonly boolean[]} after - States of the rewritten source.
 * @param {number} index - The one position allowed to differ.
 *
 * @returns {boolean} Whether the lists have the same length and differ exactly at `index`.
 */
function sameStatesBut(
  before: readonly boolean[],
  after: readonly boolean[],
  index: number,
): boolean {
  return (
    before.length === after.length &&
    before.every((checked, position) =>
      position === index ? checked !== after[position] : checked === after[position],
    )
  );
}

/**
 * Function toggleTask
 *
 * @description
 * Returns the source with the marker of one task flipped: `[ ]` becomes `[x]`, `[x]` or `[X]`
 * becomes `[ ]`, and every other character is kept, CRLF line endings included. Candidates whose
 * rank among the markers matches the task are tried first, so a source without look-alike lines
 * costs one extra lexing; a candidate counts only when lexing the rewritten source changes that
 * task and no other.
 *
 * @param {string} source - Markdown source as the consumer stores it.
 * @param {number} index - `taskIndex` of the task to flip.
 * @param {(source: string) => readonly MarkdownBlock[]} render - Converts a source to its rendering
 *   model with the same grammar as the view.
 *
 * @returns {string | null} The rewritten source, or `null` when no marker of the source holds that
 *   task (an index out of range).
 */
export function toggleTask(
  source: string,
  index: number,
  render: (source: string) => readonly MarkdownBlock[],
): string | null {
  const before: boolean[] = taskStates(render(source));
  if (index < 0 || index >= before.length) return null;
  const checked: boolean = before[index];
  const candidates: { readonly candidate: MarkerCandidate; readonly rank: number }[] = candidatesOf(
    source,
  )
    .map((candidate, rank) => ({ candidate, rank }))
    .filter((entry) => entry.candidate.checked === checked)
    .sort((a, b) => Math.abs(a.rank - index) - Math.abs(b.rank - index) || a.rank - b.rank);
  for (const { candidate } of candidates) {
    const next: string =
      source.slice(0, candidate.offset) +
      (checked ? ' ' : 'x') +
      source.slice(candidate.offset + 1);
    if (sameStatesBut(before, taskStates(render(next)), index)) return next;
  }
  return null;
}
