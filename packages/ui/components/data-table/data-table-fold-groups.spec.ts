import { tableFoldChanges, type TableFoldGroup } from './data-table-fold-groups';

/**
 * Function group
 *
 * @description
 * Builds an expanded group with top-level rows, no descendants and no add row, then applies the
 * overrides of one case.
 *
 * @param {string} key - Group identity.
 * @param {Partial<TableFoldGroup>} overrides - Fields that differ from the default group.
 * @returns {TableFoldGroup} Logical group before viewport slicing.
 */
function group(key: string, overrides: Partial<TableFoldGroup> = {}): TableFoldGroup {
  return {
    key,
    collapsed: false,
    roots: [`r:${key}-1`, `r:${key}-2`],
    children: [],
    addRow: null,
    ...overrides,
  };
}

/**
 * Function sorted
 *
 * @description
 * Lists the keys of a change set in a stable order for comparison.
 *
 * @param {ReadonlySet<string>} keys - Row keys reported by `tableFoldChanges`.
 * @returns {string[]} Sorted keys.
 */
function sorted(keys: ReadonlySet<string>): string[] {
  return [...keys].sort();
}

describe('tableFoldChanges', () => {
  describe('empty cases', () => {
    it('reports nothing without groups', () => {
      const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges([], []);
      expect(changes.entered.size).toBe(0);
      expect(changes.exited.size).toBe(0);
    });

    it('reports nothing when the groups are unchanged', () => {
      const groups: TableFoldGroup[] = [group('a'), group('b', { collapsed: true })];
      const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges(groups, [
        group('a'),
        group('b', { collapsed: true }),
      ]);
      expect(changes.entered.size).toBe(0);
      expect(changes.exited.size).toBe(0);
    });

    it('reports nothing when a group appears or disappears, which is a data change', () => {
      expect(sorted(tableFoldChanges([group('a')], [group('a'), group('b')]).entered)).toEqual([]);
      expect(sorted(tableFoldChanges([group('a'), group('b')], [group('a')]).exited)).toEqual([]);
    });

    it('skips a position whose group identity changed', () => {
      const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges(
        [group('a'), group('b')],
        [group('b', { collapsed: true }), group('a', { collapsed: true })],
      );
      expect(changes.entered.size).toBe(0);
      expect(changes.exited.size).toBe(0);
    });

    it('reports nothing when an empty group folds or unfolds', () => {
      const empty: TableFoldGroup = group('a', { roots: [], children: [] });
      const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges(
        [empty],
        [{ ...empty, collapsed: true }],
      );
      expect(changes.entered.size).toBe(0);
      expect(changes.exited.size).toBe(0);
    });
  });

  describe('group collapse and expansion', () => {
    it('reports every row of a collapsing group as exited, add row included', () => {
      const open: TableFoldGroup = group('a', {
        children: ['r:a-1.1'],
        addRow: 'a:a',
      });
      const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges(
        [open],
        [group('a', { collapsed: true, roots: [], children: [] })],
      );
      expect(sorted(changes.exited)).toEqual(['a:a', 'r:a-1', 'r:a-1.1', 'r:a-2']);
      expect(changes.entered.size).toBe(0);
    });

    it('reports every row of an expanding group as entered, add row included', () => {
      const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges(
        [group('a', { collapsed: true, roots: [], children: [] })],
        [group('a', { children: ['r:a-2.1'], addRow: 'a:a' })],
      );
      expect(sorted(changes.entered)).toEqual(['a:a', 'r:a-1', 'r:a-2', 'r:a-2.1']);
      expect(changes.exited.size).toBe(0);
    });

    it('reads the rows from the side that shows them, even if the folded side kept a list', () => {
      const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges(
        [group('a', { collapsed: true, roots: ['r:stale'] })],
        [group('a')],
      );
      expect(sorted(changes.entered)).toEqual(['r:a-1', 'r:a-2']);
    });

    it('leaves the other groups untouched when one group folds', () => {
      const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges(
        [group('a'), group('b'), group('c', { collapsed: true })],
        [group('a'), group('b', { collapsed: true }), group('c', { collapsed: true })],
      );
      expect(sorted(changes.exited)).toEqual(['r:b-1', 'r:b-2']);
      expect(changes.entered.size).toBe(0);
    });

    it('combines groups folding and unfolding in the same render', () => {
      const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges(
        [group('a'), group('b', { collapsed: true })],
        [group('a', { collapsed: true }), group('b')],
      );
      expect(sorted(changes.exited)).toEqual(['r:a-1', 'r:a-2']);
      expect(sorted(changes.entered)).toEqual(['r:b-1', 'r:b-2']);
    });

    it('reports all logical rows, whether or not the virtual window renders them', () => {
      const roots: string[] = Array.from(
        { length: 500 },
        (_, index: number) => `r:${String(index)}`,
      );
      const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges(
        [group('a', { roots })],
        [group('a', { collapsed: true })],
      );
      expect(changes.exited.size).toBe(500);
    });
  });

  describe('nested rows', () => {
    it('reports descendants shown under a stable parent as entered', () => {
      const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges(
        [group('a')],
        [group('a', { children: ['r:a-1.1', 'r:a-1.2'] })],
      );
      expect(sorted(changes.entered)).toEqual(['r:a-1.1', 'r:a-1.2']);
      expect(changes.exited.size).toBe(0);
    });

    it('reports descendants hidden under a stable parent as exited', () => {
      const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges(
        [group('a', { children: ['r:a-1.1', 'r:a-1.1.1', 'r:a-2.1'] })],
        [group('a', { children: ['r:a-2.1'] })],
      );
      expect(sorted(changes.exited)).toEqual(['r:a-1.1', 'r:a-1.1.1']);
      expect(changes.entered.size).toBe(0);
    });

    it('reports deeper levels independently of their depth', () => {
      const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges(
        [group('a', { children: ['r:a-1.1'] })],
        [group('a', { children: ['r:a-1.1', 'r:a-1.1.1', 'r:a-1.1.1.1'] })],
      );
      expect(sorted(changes.entered)).toEqual(['r:a-1.1.1', 'r:a-1.1.1.1']);
    });

    it('ignores a reordering of the same descendants', () => {
      const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges(
        [group('a', { children: ['r:a-1.1', 'r:a-1.2'] })],
        [group('a', { children: ['r:a-1.2', 'r:a-1.1'] })],
      );
      expect(changes.entered.size).toBe(0);
      expect(changes.exited.size).toBe(0);
    });

    it('treats a change of top-level rows as a data change, not a fold', () => {
      const added: ReturnType<typeof tableFoldChanges> = tableFoldChanges(
        [group('a', { children: ['r:a-1.1'] })],
        [group('a', { roots: ['r:a-1', 'r:a-2', 'r:a-3'], children: [] })],
      );
      const reordered: ReturnType<typeof tableFoldChanges> = tableFoldChanges(
        [group('a')],
        [group('a', { roots: ['r:a-2', 'r:a-1'], children: ['r:a-2.1'] })],
      );
      for (const changes of [added, reordered]) {
        expect(changes.entered.size).toBe(0);
        expect(changes.exited.size).toBe(0);
      }
    });

    it('tracks descendants in each group separately', () => {
      const changes: ReturnType<typeof tableFoldChanges> = tableFoldChanges(
        [group('a', { children: ['r:a-1.1'] }), group('b')],
        [group('a'), group('b', { children: ['r:b-1.1'] })],
      );
      expect(sorted(changes.exited)).toEqual(['r:a-1.1']);
      expect(sorted(changes.entered)).toEqual(['r:b-1.1']);
    });
  });
});
