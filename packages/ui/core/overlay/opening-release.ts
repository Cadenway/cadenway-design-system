/**
 * Interface Pointer
 *
 * @description
 * One pointer as the events of a right click name it: its kind and, when the browser gives one,
 * its id, so two pens or two mice are told apart.
 */
interface Pointer {
  // #region Properties
  /**
   * Property type
   *
   * @description
   * Kind of pointer (`mouse`, `pen`, `touch`); `mouse` when the event carries none.
   *
   * @type {string}
   * @readonly
   */
  readonly type: string;

  /**
   * Property id
   *
   * @description
   * `pointerId` of the event, or `null` when it carries none or a negative one (a click that no
   * pointing device caused), which then matches any pointer of the same kind.
   *
   * @type {number | null}
   * @readonly
   */
  readonly id: number | null;
  // #endregion
}

/**
 * Function pointerOf
 *
 * @description
 * Reads the pointer of an event, or returns `null` for a plain `MouseEvent` without pointer
 * metadata.
 *
 * @param {MouseEvent} event - A `contextmenu`, `pointerdown`, `pointerup` or `auxclick` event.
 * @returns {Pointer | null} The pointer the event names, or `null`.
 */
function pointerOf(event: MouseEvent): Pointer | null {
  if (!(event instanceof PointerEvent) || !event.pointerType) return null;
  return { type: event.pointerType, id: event.pointerId >= 0 ? event.pointerId : null };
}

/**
 * Function samePointer
 *
 * @description
 * Tells whether two events come from the same pointer: same kind, and same id when both have one.
 *
 * @param {Pointer} first - A pointer.
 * @param {Pointer} second - Another pointer.
 * @returns {boolean} `true` when nothing tells them apart.
 */
function samePointer(first: Pointer, second: Pointer): boolean {
  return (
    first.type === second.type &&
    (first.id === null || second.id === null || first.id === second.id)
  );
}

/**
 * Constant UNKNOWN_OPENER
 *
 * @description
 * The pointer assumed for a menu opened by a plain `MouseEvent`, which names none: a mouse, the
 * pointer that right-clicks. The press is gone by the time the menu opens, so the gesture cannot be
 * read back; another kind of pointer that releases its secondary button then keeps its click
 * outside, at the cost of closing a menu that a pen or a second mouse opened in such a browser.
 *
 * @type {Pointer}
 */
const UNKNOWN_OPENER: Pointer = { type: 'mouse', id: null };

/**
 * Function ɵholdOpeningRelease
 *
 * @description
 * Where `contextmenu` fires on the press (Chromium and Firefox on Linux and macOS), the `auxclick`
 * of the same right click follows the opening of a context menu and would read as a click outside:
 * it would close the menu, and any overlay below it, at once. This holds back that one release at
 * the document, before the outside-click listeners of the overlays. A new press of the pointer
 * that opened the menu ends the opening gesture, so a later secondary-button release still closes
 * the menu (Firefox's Shift + right click sends no `contextmenu` to the page); where `contextmenu`
 * fires on the release (Windows), the next press ends the wait. Only the pointer that opened the
 * menu counts, told by its kind and its `pointerId`: another pen, a touch or a second mouse
 * neither ends the wait nor has its own release held back. A browser that sends `auxclick` as a
 * plain `MouseEvent` has it attributed to the `pointerup` of the secondary button that came just
 * before; a `contextmenu` sent as a plain `MouseEvent` is taken for a mouse's (`UNKNOWN_OPENER`),
 * never for the first release that follows, which may be another pointer's click outside.
 *
 * A menu installs it when a right click opens it and calls the returned function when it closes or
 * is destroyed. A touch hold, the keyboard and any other button hold back nothing.
 *
 * @param {Document} document - Document whose listeners hold the release back.
 * @param {MouseEvent} event - The `contextmenu` event that opened the menu.
 * @returns {(() => void) | null} Stops waiting, or `null` when nothing is held back.
 */
export function ɵholdOpeningRelease(document: Document, event: MouseEvent): (() => void) | null {
  const opener: Pointer = pointerOf(event) ?? UNKNOWN_OPENER;
  if (event.button !== 2 || opener.type === 'touch') return null;
  // Pointer of the last secondary-button `pointerup`, which precedes its `auxclick`.
  let lastRelease: Pointer | null = null;
  const pointerUp: (released: PointerEvent) => void = (released: PointerEvent): void => {
    if (released.button !== 2) return;
    lastRelease = pointerOf(released);
  };
  const release: (released: MouseEvent) => void = (released: MouseEvent): void => {
    if (released.button !== 2) return;
    const pointer: Pointer = pointerOf(released) ?? lastRelease ?? opener;
    lastRelease = null;
    if (!samePointer(pointer, opener)) return;
    released.stopPropagation();
    stop();
  };
  const press: (pressed: PointerEvent) => void = (pressed: PointerEvent): void => {
    if (samePointer(pointerOf(pressed) ?? UNKNOWN_OPENER, opener)) stop();
  };
  const stop: () => void = (): void => {
    document.removeEventListener('pointerup', pointerUp, true);
    document.removeEventListener('auxclick', release, true);
    document.removeEventListener('pointerdown', press, true);
  };
  document.addEventListener('pointerup', pointerUp, true);
  document.addEventListener('auxclick', release, true);
  document.addEventListener('pointerdown', press, true);
  return stop;
}
