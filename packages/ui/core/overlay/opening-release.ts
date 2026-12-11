/**
 * Function ɵholdOpeningRelease
 *
 * @description
 * Where `contextmenu` fires on the press (Chromium and Firefox on Linux and macOS), the `auxclick`
 * of the same right click follows the opening of a context menu and would read as a click outside:
 * it would close the menu, and any overlay below it, at once. This holds back that one release at
 * the document, before the outside-click listeners of the overlays. A new press of the same kind of
 * pointer ends the opening gesture, so a later secondary-button release still closes the menu
 * (Firefox's Shift + right click sends no `contextmenu` to the page); where `contextmenu` fires on
 * the release (Windows), the next press ends the wait. Only the kind of pointer that opened the menu
 * counts: a touch or a pen while the mouse button is still down neither ends the wait nor has its
 * own release held back. A browser that sends `auxclick` as a plain `MouseEvent`, without the kind
 * of pointer, has it attributed to the `pointerup` of the secondary button that came just before.
 *
 * A menu installs it when a right click opens it and calls the returned function when it closes or
 * is destroyed. A touch hold, the keyboard and any other button hold back nothing.
 *
 * @param {Document} document - Document whose listeners hold the release back.
 * @param {MouseEvent} event - The `contextmenu` event that opened the menu.
 * @returns {(() => void) | null} Stops waiting, or `null` when nothing is held back.
 */
export function ɵholdOpeningRelease(document: Document, event: MouseEvent): (() => void) | null {
  const opener: string =
    event instanceof PointerEvent && event.pointerType ? event.pointerType : 'mouse';
  if (event.button !== 2 || opener === 'touch') return null;
  // Kind of pointer of the last secondary-button `pointerup`, which precedes its `auxclick`.
  let lastRelease: string | null = null;
  const kindOf: (released: MouseEvent) => string = (released: MouseEvent): string =>
    released instanceof PointerEvent && released.pointerType
      ? released.pointerType
      : (lastRelease ?? opener);
  const pointerUp: (released: PointerEvent) => void = (released: PointerEvent): void => {
    if (released.button === 2) lastRelease = released.pointerType || null;
  };
  const release: (released: MouseEvent) => void = (released: MouseEvent): void => {
    if (released.button !== 2) return;
    const kind: string = kindOf(released);
    lastRelease = null;
    if (kind !== opener) return;
    released.stopPropagation();
    stop();
  };
  const press: (pressed: PointerEvent) => void = (pressed: PointerEvent): void => {
    if ((pressed.pointerType || opener) === opener) stop();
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
