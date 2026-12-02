/**
 * Interface CwMarkdownLabels
 *
 * @description
 * Text defaults replaceable for an application or subtree with `provideCwMarkdownLabels`.
 */
export interface CwMarkdownLabels {
  // #region Properties
  /**
   * Property mention
   *
   * @description
   * Accessible prefix read before a mention.
   *
   * @type {string}
   * @readonly
   */
  readonly mention: string;
  // #endregion
}

/**
 * Interface CwMarkdownTaskToggle
 *
 * @description
 * What `cw-markdown` emits through `taskToggle` when a task box is clicked with `interactiveTasks`:
 * the source to save and pass back as `source`, and which task changed.
 */
export interface CwMarkdownTaskToggle {
  // #region Properties
  /**
   * Property source
   * @readonly
   *
   * @description
   * The rendered source with only this task's marker flipped (`[ ]` to `[x]`, `[x]` or `[X]` to
   * `[ ]`); every other character, line endings included, is unchanged.
   *
   * @type {string}
   */
  readonly source: string;

  /**
   * Property index
   * @readonly
   *
   * @description
   * Zero-based position of the task among all tasks of the source, in document order: an item
   * before its nested items, tasks inside quotes included.
   *
   * @type {number}
   */
  readonly index: number;

  /**
   * Property checked
   * @readonly
   *
   * @description
   * The task's new state.
   *
   * @type {boolean}
   */
  readonly checked: boolean;
  // #endregion
}
