/**
 * Interface TableFoldGroup
 *
 * @description
 * Logical rows of a group before the virtual window is applied.
 */
export interface TableFoldGroup {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Stable identity of the group.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property collapsed
   *
   * @description
   * Whether the group hides its rows.
   *
   * @type {boolean}
   * @readonly
   */
  readonly collapsed: boolean;

  /**
   * Property roots
   *
   * @description
   * Top-level rows in their current order.
   *
   * @type {readonly string[]}
   * @readonly
   */
  readonly roots: readonly string[];

  /**
   * Property children
   *
   * @description
   * Visible descendants identified by their table row keys.
   *
   * @type {readonly string[]}
   * @readonly
   */
  readonly children: readonly string[];

  /**
   * Property addRow
   *
   * @description
   * The trailing add row when the group shows it.
   *
   * @type {string | null}
   * @readonly
   */
  readonly addRow: string | null;
  // #endregion
}

/**
 * Function tableFoldChanges
 *
 * @description
 * Returns the rows revealed or hidden by a change in group state or in the descendants of a
 * stable list of parent rows. It compares logical groups, independent of the virtual window.
 *
 * @param {readonly TableFoldGroup[]} previous - Groups before the render.
 * @param {readonly TableFoldGroup[]} current - Groups after the render.
 * @returns {{ entered: ReadonlySet<string>; exited: ReadonlySet<string> }} Logical row changes.
 */
export function tableFoldChanges(
  previous: readonly TableFoldGroup[],
  current: readonly TableFoldGroup[],
): { entered: ReadonlySet<string>; exited: ReadonlySet<string> } {
  const entered: Set<string> = new Set<string>();
  const exited: Set<string> = new Set<string>();
  if (previous.length !== current.length) return { entered, exited };
  for (const [index, group] of current.entries()) {
    const before: TableFoldGroup = previous[index];
    if (before.key !== group.key) continue;
    if (before.collapsed !== group.collapsed) {
      const visible: TableFoldGroup = group.collapsed ? before : group;
      const changed: Set<string> = group.collapsed ? exited : entered;
      for (const key of visible.roots) changed.add(key);
      for (const key of visible.children) changed.add(key);
      if (visible.addRow !== null) changed.add(visible.addRow);
      continue;
    }
    if (
      before.roots.length !== group.roots.length ||
      before.roots.some((key: string, root: number): boolean => key !== group.roots[root])
    ) {
      continue;
    }
    const oldKeys: Set<string> = new Set<string>(before.children);
    const newKeys: Set<string> = new Set<string>(group.children);
    for (const key of newKeys) if (!oldKeys.has(key)) entered.add(key);
    for (const key of oldKeys) if (!newKeys.has(key)) exited.add(key);
  }
  return { entered, exited };
}
