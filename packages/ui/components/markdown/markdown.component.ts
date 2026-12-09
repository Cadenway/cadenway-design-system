import type { Marked } from 'marked';
import {
  booleanAttribute,
  Component,
  inject,
  computed,
  input,
  output,
  type InputSignal,
  type InputSignalWithTransform,
  type OutputEmitterRef,
  type Signal,
} from '@angular/core';

import { MARKDOWN_LABELS } from './markdown-labels.token';
import { CwMarkdownBlocks } from './markdown-blocks/markdown-blocks.component';
import { ɵcreateMarked } from './markdown.marked';
import { taskStates, toggleTask } from './markdown.tasks';
import { MARKDOWN_CONTEXT, type MarkdownContext } from './markdown.token';
import { toBlocks, type MarkdownBlock } from './markdown.tree';
import type { CwMarkdownTaskToggle } from './markdown.types';

/**
 * Component CwMarkdown
 *
 * @description
 * Shows stored Markdown as formatted text: a comment, a task description, a document in reading
 * mode (mockup App.dc.html, rich text section).
 *
 * Reads the Cadenway grammar (the one `cw-block-editor` writes): headings, paragraphs and line
 * breaks, `**bold**`, `*italic*`, `__underline__`, `~~strike~~`, `` `code` ``, links, bullet,
 * numbered and task lists, quotes, code blocks (`cw-code-block`), separators, tables and
 * `@[Karim Benali](id)` mentions. `marked` only tokenizes; Angular templates render the tokens. No
 * HTML from the source reaches the page: markup shows as text, a link keeps only an `http`,
 * `https`, `mailto`, `tel` or relative address and opens in a new tab, an image shows as a link.
 * The text inherits the color and starts at `text-sm`.
 *
 * Task boxes are read-only by default. With `interactiveTasks` they are enabled checkboxes, named by
 * the task's text (mockup App.dc.html, a document in reading mode ticks its to-do blocks): a click
 * or Space emits `taskToggle` with the source to save, and the brick never changes its own
 * `source`. The box stays controlled by `source`: it shows the new state once the consumer passes
 * the emitted source back, and keeps the old one if the consumer refuses the change.
 */
@Component({
  selector: 'cw-markdown',
  imports: [CwMarkdownBlocks],
  providers: [{ provide: MARKDOWN_CONTEXT, useExisting: CwMarkdown }],
  host: { class: 'flex min-w-0 flex-col gap-2 text-sm leading-relaxed break-words' },
  templateUrl: './markdown.component.html',
})
export class CwMarkdown implements MarkdownContext {
  // #region Properties
  /**
   * Property source
   * @readonly
   *
   * @description
   * Markdown source to render.
   *
   * @type {InputSignal<string>}
   */
  public readonly source: InputSignal<string> = input('');

  /**
   * Property mentionLabel
   * @readonly
   *
   * @description
   * Accessible prefix read before a mention.
   *
   * @type {InputSignal<string>}
   */
  public readonly mentionLabel: InputSignal<string> = input<string>(
    inject(MARKDOWN_LABELS).mention,
  );

  /**
   * Property interactiveTasks
   * @readonly
   *
   * @description
   * Enables the task boxes, which then emit `taskToggle` when clicked. `false` by default: the boxes
   * are disabled and only show the state.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   */
  public readonly interactiveTasks: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property taskToggle
   * @readonly
   *
   * @description
   * Emits, with `interactiveTasks`, when a task box is clicked: the rewritten source, the task's
   * document-order index and its new state. Never emitted otherwise.
   *
   * @type {OutputEmitterRef<CwMarkdownTaskToggle>}
   */
  public readonly taskToggle: OutputEmitterRef<CwMarkdownTaskToggle> =
    output<CwMarkdownTaskToggle>();

  /**
   * Property marked
   * @readonly
   *
   * @description
   * Configured Markdown lexer.
   *
   * @type {Marked}
   */
  private readonly marked: Marked = ɵcreateMarked();

  /**
   * Property blocks
   * @readonly
   *
   * @description
   * Parsed blocks rendered by the component.
   *
   * @type {Signal<MarkdownBlock[]>}
   */
  protected readonly blocks: Signal<MarkdownBlock[]> = computed(() => this.render(this.source()));
  // #endregion

  // #region Methods
  /**
   * Method toggleTask
   *
   * @description
   * Emits `taskToggle` for a clicked task box, when `interactiveTasks` is on and the task's marker
   * is found in the source.
   *
   * @param {number} index - `taskIndex` of the clicked task.
   */
  public toggleTask(index: number): void {
    if (!this.interactiveTasks()) return;
    const source: string = this.source();
    const next: string | null = toggleTask(source, index, (text) => this.render(text));
    if (next === null) return;
    const checked: boolean = !taskStates(this.blocks())[index];
    this.taskToggle.emit({ source: next, index, checked });
  }

  /**
   * Method render
   *
   * @description
   * Converts a source to its rendering model with this brick's grammar.
   *
   * @param {string} source - Markdown source.
   *
   * @returns {MarkdownBlock[]} Rendering model with numbered tasks.
   */
  private render(source: string): MarkdownBlock[] {
    return toBlocks(this.marked.lexer(source));
  }
  // #endregion
}
