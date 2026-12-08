import { TableFoldMotion, type TableFoldFrame } from './data-table-fold-motion';

/**
 * Interface Played
 *
 * @description
 * One effect started through the stubbed Web Animations API.
 */
interface Played {
  // #region Properties
  /**
   * Property element
   *
   * @description
   * Element that owns the effect.
   *
   * @type {Element}
   * @readonly
   */
  readonly element: Element;

  /**
   * Property frames
   *
   * @description
   * Keyframes passed to `animate`.
   *
   * @type {Keyframe[]}
   * @readonly
   */
  readonly frames: Keyframe[];
  // #endregion
}

/**
 * Function grid
 *
 * @description
 * Mounts a scroller and a table with one body row per key, as the window of a data table renders
 * them, and sets the fold timing tokens on the scroller.
 *
 * @param {readonly string[]} keys - Track keys of the mounted rows.
 * @param {string} duration - Value of `--duration-table-fold`.
 * @returns {{ scroller: HTMLElement; table: HTMLTableElement; rows: Map<string, HTMLTableRowElement> }} Mounted grid.
 */
function grid(
  keys: readonly string[],
  duration: string = '300ms',
): { scroller: HTMLElement; table: HTMLTableElement; rows: Map<string, HTMLTableRowElement> } {
  const parent: HTMLElement = document.createElement('div');
  const scroller: HTMLElement = document.createElement('div');
  scroller.style.setProperty('--duration-table-fold', duration);
  scroller.style.setProperty('--ease-snap', 'ease-out');
  const table: HTMLTableElement = document.createElement('table');
  const body: HTMLTableSectionElement = table.createTBody();
  const rows: Map<string, HTMLTableRowElement> = new Map<string, HTMLTableRowElement>();
  for (const key of keys) {
    const row: HTMLTableRowElement = body.insertRow();
    row.dataset['cwRow'] = key;
    row.insertCell().textContent = key;
    rows.set(key, row);
  }
  scroller.append(table);
  parent.append(scroller);
  document.body.append(parent);
  return { scroller, table, rows };
}

/**
 * Function frame
 *
 * @description
 * Describes the measured geometry of mounted rows, 36 px high, in a body clipped to 0-360 px.
 *
 * @param {{ scroller: HTMLElement; table: HTMLTableElement; rows: Map<string, HTMLTableRowElement> }} mounted - Grid holding the rows.
 * @param {Record<string, number>} tops - Top offset of each measured row, by key.
 * @returns {TableFoldFrame} Frame as `measureTableFold` returns it.
 */
function frame(
  mounted: {
    scroller: HTMLElement;
    table: HTMLTableElement;
    rows: Map<string, HTMLTableRowElement>;
  },
  tops: Record<string, number>,
): TableFoldFrame {
  const rows: TableFoldFrame['rows'] = new Map(
    Object.entries(tops).map(([key, top]: [string, number]) => [
      key,
      {
        element: mounted.rows.get(key) ?? document.createElement('tr'),
        top,
        height: 36,
        bodyClass: '',
      },
    ]),
  );
  return {
    scroller: mounted.scroller,
    table: mounted.table,
    rows,
    clip: { top: 0, bottom: 360 },
    tableBounds: { left: 0, width: 600 },
  };
}

describe('TableFoldMotion', () => {
  let played: Played[];
  let motion: TableFoldMotion;

  beforeEach(() => {
    played = [];
    motion = new TableFoldMotion();
    Object.defineProperty(Element.prototype, 'animate', {
      configurable: true,
      writable: true,
      value: function (this: Element, frames: Keyframe[]): Animation {
        played.push({ element: this, frames });
        return {
          cancel: (): void => undefined,
          finished: new Promise<Animation>(() => undefined),
        } as unknown as Animation;
      },
    });
  });

  afterEach(() => {
    motion.stop();
    Reflect.deleteProperty(Element.prototype, 'animate');
    document.body.replaceChildren();
  });

  it('fades in the entered rows the window renders and skips those it does not', () => {
    const mounted: ReturnType<typeof grid> = grid(['g:a', 'r:1', 'r:2']);
    motion.play(
      frame(mounted, { 'g:a': 0 }),
      frame(mounted, { 'g:a': 0, 'r:1': 36, 'r:2': 72 }),
      new Set(['r:1', 'r:2', 'r:3', 'r:4']),
      new Set(),
    );
    expect(played.map((effect: Played) => effect.element)).toEqual([
      mounted.rows.get('r:1'),
      mounted.rows.get('r:2'),
    ]);
    expect(played[0].frames[0]).toMatchObject({ opacity: 0 });
  });

  it('moves retained rows from their old position and leaves rows that entered the window still', () => {
    const mounted: ReturnType<typeof grid> = grid(['g:a', 'g:b', 'g:c']);
    motion.play(
      frame(mounted, { 'g:a': 0, 'g:b': 144 }),
      frame(mounted, { 'g:a': 0, 'g:b': 36, 'g:c': 72 }),
      new Set(),
      new Set(['r:1', 'r:2', 'r:3']),
    );
    expect(played).toHaveLength(1);
    expect(played[0].element).toBe(mounted.rows.get('g:b'));
    expect(played[0].frames[0]).toMatchObject({ translate: '0 108px' });
  });

  it('copies only the exited rows that were visible into an inert exit layer', () => {
    const mounted: ReturnType<typeof grid> = grid(['g:a', 'r:1', 'r:2']);
    motion.play(
      frame(mounted, { 'g:a': 0, 'r:1': 36, 'r:2': 400 }),
      frame(mounted, { 'g:a': 0 }),
      new Set(),
      new Set(['r:1', 'r:2', 'r:3']),
    );
    const layer: HTMLElement | null = document.querySelector('[data-cw-fold-exit]');
    expect(layer?.getAttribute('aria-hidden')).toBe('true');
    expect(layer?.inert).toBe(true);
    expect(layer?.querySelectorAll('tr')).toHaveLength(1);
    expect(layer?.querySelector('[data-cw-row]')).toBeNull();
    expect(layer?.textContent).toBe('r:1');
    motion.stop();
    expect(document.querySelector('[data-cw-fold-exit]')).toBeNull();
  });

  it('stays still when the fold duration token is zero', () => {
    const mounted: ReturnType<typeof grid> = grid(['g:a', 'r:1'], '0ms');
    motion.play(
      frame(mounted, { 'g:a': 0, 'r:1': 36 }),
      frame(mounted, { 'g:a': 0 }),
      new Set(),
      new Set(['r:1']),
    );
    expect(played).toHaveLength(0);
    expect(document.querySelector('[data-cw-fold-exit]')).toBeNull();
  });

  it('does nothing without changes', () => {
    const mounted: ReturnType<typeof grid> = grid(['g:a', 'r:1']);
    const still: TableFoldFrame = frame(mounted, { 'g:a': 0, 'r:1': 36 });
    motion.play(still, still, new Set(), new Set());
    expect(played).toHaveLength(0);
  });
});
