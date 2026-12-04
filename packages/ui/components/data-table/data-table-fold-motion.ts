/**
 * Interface TableFoldFrame
 *
 * @description
 * A snapshot of mounted rows and their positions relative to the scroll viewport.
 */
export interface TableFoldFrame {
  // #region Properties
  /**
   * Property scroller
   *
   * @description
   * The element that clips and scrolls the grid.
   *
   * @type {HTMLElement}
   * @readonly
   */
  readonly scroller: HTMLElement;

  /**
   * Property table
   *
   * @description
   * The live grid, whose columns and classes also size the outgoing images.
   *
   * @type {HTMLTableElement}
   * @readonly
   */
  readonly table: HTMLTableElement;

  /**
   * Property rows
   *
   * @description
   * Mounted rows within one row height of the visible body, by the grid's track key.
   * Coordinates include any animation already running, so a reversal can start there.
   *
   * @type {ReadonlyMap<string, TableFoldRow>}
   * @readonly
   */
  readonly rows: ReadonlyMap<string, TableFoldRow>;

  /**
   * Property clip
   *
   * @description
   * The visible body in viewport coordinates, below the header and above the footer.
   *
   * @type {{ top: number; bottom: number }}
   * @readonly
   */
  readonly clip: { readonly top: number; readonly bottom: number };

  /**
   * Property tableBounds
   *
   * @description
   * The width and horizontal offset used to keep the visual copies on the same columns.
   *
   * @type {{ left: number; width: number }}
   * @readonly
   */
  readonly tableBounds: { readonly left: number; readonly width: number };
  // #endregion
}

/**
 * Type TableFoldRow
 *
 * @description
 * Coordinates and the original table body formatting of one measured row.
 *
 * @type {Readonly<{ element: HTMLTableRowElement; top: number; height: number; bodyClass: string }>}
 */
type TableFoldRow = Readonly<{
  element: HTMLTableRowElement;
  top: number;
  height: number;
  bodyClass: string;
}>;

/**
 * Function measureTableFold
 *
 * @description
 * Reads only mounted rows. A narrow margin includes rows the transition can bring into view.
 *
 * @param {HTMLElement} scroller - The scroll container.
 * @param {HTMLTableElement} table - The live grid.
 * @returns {TableFoldFrame} Geometry for the next fold.
 */
export function measureTableFold(scroller: HTMLElement, table: HTMLTableElement): TableFoldFrame {
  const viewport: DOMRect = scroller.getBoundingClientRect();
  const origin: number = viewport.top + scroller.clientTop;
  const tableRect: DOMRect = table.getBoundingClientRect();
  const clip: TableFoldFrame['clip'] = {
    top: Math.max(0, (table.tHead?.getBoundingClientRect().bottom ?? origin) - origin),
    bottom: Math.min(
      scroller.clientHeight,
      (table.tFoot?.getBoundingClientRect().top ?? viewport.bottom) - origin,
    ),
  };
  const rows: Map<string, TableFoldRow> = new Map<string, TableFoldRow>();
  if (clip.bottom > clip.top) {
    const margin: number = scroller.clientHeight;
    for (const body of table.tBodies) {
      const bounds: DOMRect = body.getBoundingClientRect();
      if (
        bounds.bottom < origin + clip.top - margin ||
        bounds.top > origin + clip.bottom + margin
      ) {
        continue;
      }
      const bodyClass: string = body.className;
      for (const element of body.rows) {
        const key: string | undefined = element.dataset['cwRow'];
        if (!key) continue;
        const rect: DOMRect = element.getBoundingClientRect();
        const top: number = rect.top - origin;
        if (
          rect.height > 0 &&
          top + 2 * rect.height > clip.top &&
          top - rect.height < clip.bottom
        ) {
          rows.set(key, { element, top, height: rect.height, bodyClass });
        }
      }
    }
  }
  return {
    scroller,
    table,
    rows,
    clip,
    tableBounds: {
      left: tableRect.left - viewport.left - scroller.clientLeft,
      width: tableRect.width,
    },
  };
}

/**
 * Function foldTiming
 *
 * @description
 * Reads the shared time and easing as Web Animations options. A missing or zero duration makes
 * the layout change immediate.
 *
 * @param {HTMLElement} scroller - Element inheriting the motion tokens.
 * @returns {KeyframeAnimationOptions | null} Resolved motion options, when enabled.
 */
function foldTiming(scroller: HTMLElement): KeyframeAnimationOptions | null {
  const style: CSSStyleDeclaration | undefined =
    scroller.ownerDocument.defaultView?.getComputedStyle(scroller);
  const raw: string = style?.getPropertyValue('--duration-table-fold').trim() ?? '';
  const amount: number = Number.parseFloat(raw);
  const duration: number = raw.endsWith('ms') ? amount : raw.endsWith('s') ? amount * 1000 : 0;
  const easing: string = style?.getPropertyValue('--ease-snap').trim() ?? '';
  return duration > 0 && easing ? { duration, easing } : null;
}

/**
 * Function visualRow
 *
 * @description
 * Takes an inert copy of an outgoing row. Remove resource loaders and identifiers from the
 * short-lived copy before it enters the live document.
 *
 * @param {HTMLTableRowElement} source - The row that has left the grid.
 * @returns {HTMLTableRowElement} Decorative row for the exit layer.
 */
function visualRow(source: HTMLTableRowElement): HTMLTableRowElement {
  const copy: HTMLTableRowElement = source.cloneNode(true) as HTMLTableRowElement;
  for (const loader of copy.querySelectorAll(
    'img, picture, audio, video, source, track, iframe, object, embed, script, link, style, image, use, foreignObject, input[type=image]',
  )) {
    loader.remove();
  }
  for (const element of [copy, ...copy.querySelectorAll('*')]) {
    for (const attribute of ['id', 'data-cw-row', 'data-testid', 'autofocus', 'popover', 'name']) {
      element.removeAttribute(attribute);
    }
  }
  copy.style.animation = 'none';
  return copy;
}

/**
 * Class TableFoldMotion
 *
 * @description
 * Owns one visual fold of the rendered grid. Rows move through transforms so the browser,
 * virtual measurements, and assistive technologies see the final table layout immediately.
 */
export class TableFoldMotion {
  // #region Properties
  /**
   * Property animations
   *
   * @description
   * Effects owned by the active fold, cancelled together on scroll, reversal, or destruction.
   *
   * @type {Set<Animation>}
   * @readonly
   */
  private readonly animations: Set<Animation> = new Set<Animation>();

  /**
   * Property activeLayout
   *
   * @description
   * The last untransformed layout while its effects are running. A refreshed viewport frame may
   * already include those effects, so it cannot serve as the untransformed base on reversal.
   *
   * @type {TableFoldFrame | null}
   */
  private activeLayout: TableFoldFrame | null = null;

  /**
   * Property layer
   *
   * @description
   * Temporary clipped overlay for rows that left the live grid.
   *
   * @type {HTMLElement | null}
   */
  private layer: HTMLElement | null = null;

  /**
   * Property stopListening
   *
   * @description
   * Removes the scroll listener associated with the active measurement.
   *
   * @type {(() => void) | null}
   */
  private stopListening: (() => void) | null = null;
  // #endregion

  // #region Methods
  /**
   * Method play
   *
   * @description
   * Moves retained rows from their previous rendered positions and fades rows entering or
   * leaving the layout. Only the logical additions and removals named by the caller fade.
   *
   * @param {TableFoldFrame} previous - Geometry before the fold.
   * @param {TableFoldFrame} current - Geometry after rendering the new logical rows.
   * @param {ReadonlySet<string>} entered - Logical row keys added by the fold.
   * @param {ReadonlySet<string>} exited - Logical row keys removed by the fold.
   */
  public play(
    previous: TableFoldFrame,
    current: TableFoldFrame,
    entered: ReadonlySet<string>,
    exited: ReadonlySet<string>,
  ): void {
    const activeLayout: TableFoldFrame | null = this.activeLayout;
    this.stop();
    if (typeof current.table.animate !== 'function') return;
    const timing: KeyframeAnimationOptions | null = foldTiming(current.scroller);
    if (!timing) return;
    const layout: TableFoldFrame = activeLayout
      ? measureTableFold(current.scroller, current.table)
      : current;

    for (const [key, row] of layout.rows) {
      const animatedBase: number | undefined = activeLayout?.rows.get(key)?.top;
      const runningOffset: number =
        animatedBase === undefined ? 0 : (current.rows.get(key)?.top ?? row.top) - row.top;
      const before: number | undefined = animatedBase ?? previous.rows.get(key)?.top;
      const shift: number = before === undefined ? 0 : before + runningOffset - row.top;
      if (entered.has(key)) {
        this.animate(
          row.element,
          [
            { translate: `0 ${String(-row.height / 4)}px`, opacity: 0 },
            { translate: 'none', opacity: 1 },
          ],
          timing,
        );
      } else if (Math.abs(shift) > 0.5) {
        this.animate(
          row.element,
          [{ translate: `0 ${String(shift)}px` }, { translate: 'none' }],
          timing,
        );
      }
    }

    for (const [key, row] of previous.rows) {
      if (
        exited.has(key) &&
        row.top + row.height > previous.clip.top &&
        row.top < previous.clip.bottom
      ) {
        this.animateExit(layout, previous.clip, row, timing);
      }
    }
    if (this.animations.size > 0) {
      this.activeLayout = layout;
      const scroller: HTMLElement = layout.scroller;
      const top: number = scroller.scrollTop;
      const left: number = scroller.scrollLeft;
      const onScroll: () => void = (): void => {
        if (scroller.scrollTop !== top || scroller.scrollLeft !== left) this.stop();
      };
      scroller.addEventListener('scroll', onScroll, { passive: true });
      this.stopListening = (): void => {
        scroller.removeEventListener('scroll', onScroll);
      };
    }
  }

  /**
   * Method stop
   *
   * @description
   * Discards the visual effects immediately, leaving the final layout in place.
   */
  public stop(): void {
    for (const animation of this.animations) animation.cancel();
    this.animations.clear();
    this.cleanUp();
  }

  /**
   * Method animate
   *
   * @description
   * Plays an effect and clears its visual copy when finished, cancelled, or detached.
   *
   * @param {HTMLElement} element - Element that owns the effect.
   * @param {Keyframe[]} frames - Motion from the previous geometry to the new one.
   * @param {KeyframeAnimationOptions} timing - Shared fold timing.
   * @param {boolean} remove - Whether the element belongs to the exit layer.
   */
  private animate(
    element: HTMLElement,
    frames: Keyframe[],
    timing: KeyframeAnimationOptions,
    remove: boolean = false,
  ): void {
    const animation: Animation = element.animate(frames, timing);
    this.animations.add(animation);
    const settle: () => void = (): void => {
      if (!this.animations.delete(animation)) return;
      if (remove) element.remove();
      if (this.animations.size === 0) this.cleanUp();
    };
    void animation.finished.then(settle, settle);
  }

  /**
   * Method animateExit
   *
   * @description
   * Fades an inert row in a clipped sibling of the scroller. The real grid already has its
   * final rows, height, keyboard order, and accessible row count.
   *
   * @param {TableFoldFrame} layout - The layout with the current horizontal scroll and widths.
   * @param {TableFoldFrame['clip']} clip - Previous vertical bounds of the table body.
   * @param {TableFoldRow} row - Outgoing row.
   * @param {KeyframeAnimationOptions} timing - Shared fold timing.
   */
  private animateExit(
    layout: TableFoldFrame,
    clip: TableFoldFrame['clip'],
    row: TableFoldRow,
    timing: KeyframeAnimationOptions,
  ): void {
    const layer: HTMLElement | null = this.layer ?? this.createLayer(layout.scroller, clip);
    if (!layer) return;
    const copy: HTMLTableElement = layer.ownerDocument.createElement('table');
    copy.className = layout.table.className;
    Object.assign(copy.style, {
      position: 'absolute',
      left: `${String(layout.tableBounds.left)}px`,
      top: `${String(row.top - clip.top)}px`,
      width: `${String(layout.tableBounds.width)}px`,
    });
    const columns: Element | null = layout.table.querySelector(':scope > colgroup');
    if (columns) copy.append(columns.cloneNode(true));
    const body: HTMLTableSectionElement = copy.createTBody();
    body.className = row.bodyClass;
    body.append(visualRow(row.element));
    layer.append(copy);
    this.animate(
      copy,
      [
        { translate: 'none', opacity: 1 },
        { translate: `0 ${String(-row.height / 4)}px`, opacity: 0 },
      ],
      timing,
      true,
    );
  }

  /**
   * Method createLayer
   *
   * @description
   * Adds a decorative layer over the body of the scroll viewport. The layer is a sibling so it
   * cannot extend the scroll height or affect virtual measurements.
   *
   * @param {HTMLElement} scroller - Element anchoring the layer.
   * @param {TableFoldFrame['clip']} clip - Previous vertical bounds of the table body.
   * @returns {HTMLElement | null} The exit layer, when the scroller has a parent.
   */
  private createLayer(scroller: HTMLElement, clip: TableFoldFrame['clip']): HTMLElement | null {
    if (!scroller.parentElement) return null;
    const layer: HTMLElement = scroller.ownerDocument.createElement('div');
    layer.setAttribute('data-cw-fold-exit', '');
    layer.setAttribute('aria-hidden', 'true');
    layer.inert = true;
    Object.assign(layer.style, {
      position: 'absolute',
      top: `${String(scroller.offsetTop + scroller.clientTop + clip.top)}px`,
      left: `${String(scroller.offsetLeft + scroller.clientLeft)}px`,
      width: `${String(scroller.clientWidth)}px`,
      height: `${String(clip.bottom - clip.top)}px`,
      overflow: 'hidden',
      pointerEvents: 'none',
    });
    scroller.parentElement.append(layer);
    this.layer = layer;
    return layer;
  }

  /**
   * Method cleanUp
   *
   * @description
   * Removes the temporary layer and the scroll listener once no effect remains.
   */
  private cleanUp(): void {
    this.activeLayout = null;
    this.layer?.remove();
    this.layer = null;
    this.stopListening?.();
    this.stopListening = null;
  }
  // #endregion
}
