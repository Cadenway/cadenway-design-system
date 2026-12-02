import { NgTemplateOutlet } from '@angular/common';
import { Component, inject, input, type InputSignal } from '@angular/core';
import { CwCodeBlock } from '@cadenway/ui/components/code-block';

import { CwMarkdownInline } from '../markdown-inline/markdown-inline.component';
import { MARKDOWN_CONTEXT, type MarkdownContext } from '../markdown.token';
import type { MarkdownBlock, MarkdownListItem } from '../markdown.tree';

/* Text alignment of a table cell (GFM `:---:`), literal classes. */
/**
 * Constant ALIGN
 *
 * @description
 * Alignment classes for Markdown table cells.
 *
 * @type {typeof ALIGN}
 */
const ALIGN: {
  readonly start: 'text-left';
  readonly center: 'text-center';
  readonly end: 'text-right';
} = { start: 'text-left', center: 'text-center', end: 'text-right' } as const;

/**
 * Component CwMarkdownBlocks
 *
 * @description
 * The blocks of a `cw-markdown`, or of one of its quotes or list items: headings, paragraphs,
 * lists (bullet, numbered, tasks), quotes, code blocks (`cw-code-block`), separators and tables.
 * Internal to the entry point.
 *
 * Classes from the mockup (App.dc.html, `BLOCK_CLS` and the read view of a document). The host is
 * `display: contents`: the container decides the spacing between blocks.
 */
@Component({
  selector: 'cw-markdown-blocks',
  imports: [CwCodeBlock, CwMarkdownInline, NgTemplateOutlet],
  host: { class: 'contents' },
  templateUrl: './markdown-blocks.component.html',
})
export class CwMarkdownBlocks {
  // #region Properties
  /**
   * Property blocks
   * @readonly
   *
   * @description
   * Blocks to render in order.
   *
   * @type {InputSignal<readonly MarkdownBlock[]>}
   */
  public readonly blocks: InputSignal<readonly MarkdownBlock[]> =
    input.required<readonly MarkdownBlock[]>();

  /**
   * Property align
   * @readonly
   *
   * @description
   * Alignment classes for table cells.
   *
   * @type {typeof ALIGN}
   */
  protected readonly align: {
    readonly start: 'text-left';
    readonly center: 'text-center';
    readonly end: 'text-right';
  } = ALIGN;

  /**
   * Property context
   * @readonly
   *
   * @description
   * The enclosing `cw-markdown`: whether task boxes are enabled, and where a click is reported.
   *
   * @type {MarkdownContext}
   */
  protected readonly context: MarkdownContext = inject(MARKDOWN_CONTEXT);
  // #endregion

  // #region Methods
  /**
   * Method asBlocks
   *
   * @description
   * Types the context of the recursive template.
   *
   * @param {unknown} list - Untyped recursive template context.
   *
   * @returns {readonly MarkdownBlock[]} Context interpreted as a list of Markdown blocks.
   */
  protected asBlocks(list: unknown): readonly MarkdownBlock[] {
    return list as readonly MarkdownBlock[];
  }

  /**
   * Method asItem
   *
   * @description
   * Types the context of the list item and task box templates.
   *
   * @param {unknown} item - Untyped template context.
   *
   * @returns {MarkdownListItem} Context interpreted as a list item.
   */
  protected asItem(item: unknown): MarkdownListItem {
    return item as MarkdownListItem;
  }

  /**
   * Method toggle
   *
   * @description
   * Reports a click on an enabled task box. The box goes back to the state of the rendered source
   * at once: it is controlled by `source`, so it shows the new state only when the consumer passes
   * the emitted source back.
   *
   * @param {HTMLInputElement} box - The clicked checkbox, already flipped by the browser.
   * @param {boolean} checked - The task's state in the rendered source.
   * @param {number} index - `taskIndex` of the task.
   */
  protected toggle(box: HTMLInputElement, checked: boolean, index: number): void {
    box.checked = checked;
    this.context.toggleTask(index);
  }
  // #endregion
}
