import type { Mock } from 'vitest';

import { ɵholdOpeningRelease } from './opening-release';

/**
 * Function rightClick
 *
 * @description
 * Builds the `contextmenu` event of a right click by the given kind of pointer.
 *
 * @param {string} pointerType - Kind of pointer, or an empty string for a plain `MouseEvent`.
 * @returns {MouseEvent} The event a menu receives when it opens.
 */
function rightClick(pointerType: string): MouseEvent {
  return pointerType
    ? new PointerEvent('contextmenu', { button: 2, pointerType })
    : new MouseEvent('contextmenu', { button: 2 });
}

/**
 * Function release
 *
 * @description
 * Dispatches the `pointerup` and the plain `auxclick` of a secondary-button release, as browsers
 * without pointer metadata on `auxclick` send them.
 *
 * @param {string} pointerType - Kind of pointer that releases its secondary button.
 */
function release(pointerType: string): void {
  document.body.dispatchEvent(
    new PointerEvent('pointerup', { bubbles: true, button: 2, pointerType }),
  );
  document.body.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, button: 2 }));
}

describe('ɵholdOpeningRelease', () => {
  let outside: Mock<(event: MouseEvent) => void>;
  let stop: (() => void) | null = null;

  beforeEach(() => {
    outside = vi.fn<(event: MouseEvent) => void>();
    document.body.addEventListener('auxclick', outside, true);
  });

  afterEach(() => {
    stop?.();
    stop = null;
    document.body.removeEventListener('auxclick', outside, true);
  });

  it('holds back the first release of the pointer that opened the menu, then lets the next through', () => {
    stop = ɵholdOpeningRelease(document, rightClick('mouse'));
    release('mouse');
    expect(outside).not.toHaveBeenCalled();

    release('mouse');
    expect(outside).toHaveBeenCalledTimes(1);
  });

  it('attributes a plain auxclick to the pointer whose secondary button was released just before', () => {
    stop = ɵholdOpeningRelease(document, rightClick('mouse'));
    release('pen');
    expect(outside).toHaveBeenCalledTimes(1);

    release('mouse');
    expect(outside).toHaveBeenCalledTimes(1);
  });

  it('treats a plain auxclick without a preceding pointerup as the opening pointer', () => {
    stop = ɵholdOpeningRelease(document, rightClick(''));
    document.body.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, button: 2 }));
    expect(outside).not.toHaveBeenCalled();
  });

  it('ends the wait on a new press of the same kind of pointer only', () => {
    stop = ɵholdOpeningRelease(document, rightClick('mouse'));
    document.body.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }),
    );
    release('mouse');
    expect(outside).not.toHaveBeenCalled();

    stop = ɵholdOpeningRelease(document, rightClick('mouse'));
    document.body.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, button: 2, pointerType: 'mouse' }),
    );
    release('mouse');
    expect(outside).toHaveBeenCalledTimes(1);
  });

  it('holds back nothing for a touch hold, another button or once stopped', () => {
    expect(ɵholdOpeningRelease(document, rightClick('touch'))).toBeNull();
    expect(ɵholdOpeningRelease(document, new MouseEvent('contextmenu', { button: 0 }))).toBeNull();

    const stopped: (() => void) | null = ɵholdOpeningRelease(document, rightClick('mouse'));
    stopped?.();
    release('mouse');
    expect(outside).toHaveBeenCalledTimes(1);
  });
});
