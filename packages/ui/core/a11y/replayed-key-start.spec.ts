import { EventPhase } from '@angular/core/primitives/event-dispatch';

import { ɵReplayedKeyStart } from './replayed-key-start';

/**
 * Type Delivery
 *
 * @description
 * How a key press reaches its listener: live during the browser dispatch, replayed from the early
 * event contract (patched to `EventPhase.REPLAY`), or queued by incremental hydration and handed
 * over once its dispatch has ended.
 *
 * @type {'live' | 'replayed' | 'queued'}
 */
type Delivery = 'live' | 'replayed' | 'queued';

/**
 * Function key
 *
 * @description
 * Delivers a key press on a target and runs a handler on it as its listener would see it.
 *
 * @param {EventTarget} target - Element the key press is dispatched on.
 * @param {Delivery} delivery - How the key press reaches the handler.
 * @param {(event: KeyboardEvent) => void} handle - Listener body.
 */
function key(
  target: EventTarget,
  delivery: Delivery,
  handle: (event: KeyboardEvent) => void,
): void {
  const event: KeyboardEvent = new KeyboardEvent('keydown', { key: 'ArrowDown' });
  if (delivery === 'replayed') {
    Object.defineProperty(event, 'eventPhase', { value: EventPhase.REPLAY });
  }
  if (delivery === 'live') {
    target.addEventListener(
      'keydown',
      (live: Event): void => {
        handle(live as KeyboardEvent);
      },
      { once: true },
    );
  }
  target.dispatchEvent(event);
  if (delivery !== 'live') handle(event);
}
describe('ɵReplayedKeyStart', () => {
  const first: HTMLButtonElement = document.createElement('button');
  const second: HTMLButtonElement = document.createElement('button');

  for (const delivery of ['replayed', 'queued'] as const) {
    it(`starts from the target item, then chains ${delivery} keys pressed on the same target`, () => {
      const start: ɵReplayedKeyStart<string> = new ɵReplayedKeyStart<string>();

      key(first, delivery, (event: KeyboardEvent): void => {
        expect(start.startOf(event, 'a')).toBe('a');
        start.reached(event, 'b');
      });
      key(first, delivery, (event: KeyboardEvent): void => {
        expect(start.startOf(event, 'a')).toBe('b');
        start.reached(event, 'c');
      });
      key(second, delivery, (event: KeyboardEvent): void => {
        expect(start.startOf(event, 'x')).toBe('x');
      });
    });
  }

  it('reads a key queued by incremental hydration as replayed: its dispatch is over', () => {
    const start: ɵReplayedKeyStart<string> = new ɵReplayedKeyStart<string>();
    key(first, 'queued', (event: KeyboardEvent): void => {
      expect(event.eventPhase).toBe(0);
      start.startOf(event, 'a');
      start.reached(event, 'b');
    });
    key(first, 'replayed', (event: KeyboardEvent): void => {
      expect(start.startOf(event, 'a')).toBe('b');
    });
  });

  it('forgets the chain once reset, as a click in the group does', () => {
    const start: ɵReplayedKeyStart<string> = new ɵReplayedKeyStart<string>();
    key(first, 'queued', (event: KeyboardEvent): void => {
      start.startOf(event, 'a');
      start.reached(event, 'b');
    });

    start.reset();

    key(first, 'queued', (event: KeyboardEvent): void => {
      expect(start.startOf(event, 'a')).toBe('a');
    });
  });

  it('keeps the chain when the focus lands on the item it reached, and forgets it elsewhere', () => {
    const start: ɵReplayedKeyStart<string> = new ɵReplayedKeyStart<string>();
    key(first, 'queued', (event: KeyboardEvent): void => {
      start.startOf(event, 'a');
      start.reached(event, 'b');
    });

    start.moved('b');
    key(first, 'queued', (event: KeyboardEvent): void => {
      expect(start.startOf(event, 'a')).toBe('b');
      start.reached(event, 'c');
    });

    start.moved('x');
    key(first, 'queued', (event: KeyboardEvent): void => {
      expect(start.startOf(event, 'a')).toBe('a');
    });
  });

  it('holds the focus while a queued key navigates a group the focus has left', () => {
    const start: ɵReplayedKeyStart<string> = new ɵReplayedKeyStart<string>();
    const group: HTMLDivElement = document.body.appendChild(document.createElement('div'));
    const item: HTMLButtonElement = group.appendChild(document.createElement('button'));
    const outside: HTMLInputElement = document.body.appendChild(document.createElement('input'));
    try {
      const during: boolean[] = [];
      outside.focus();
      key(item, 'queued', (event: KeyboardEvent): void => {
        expect(
          start.navigate(
            event,
            (element) => element === item,
            () => during.push(start.holdsFocus),
          ),
        ).toBe(1);
      });
      item.focus();
      key(item, 'queued', (event: KeyboardEvent): void => {
        start.navigate(
          event,
          (element) => element === item,
          () => during.push(start.holdsFocus),
        );
      });
      outside.focus();
      key(item, 'live', (event: KeyboardEvent): void => {
        start.navigate(
          event,
          (element) => element === item,
          () => during.push(start.holdsFocus),
        );
      });

      expect(during).toEqual([true, false, false]);
      expect(start.holdsFocus).toBe(false);
    } finally {
      group.remove();
      outside.remove();
    }
  });

  it('forgets the chain on a live key', () => {
    const start: ɵReplayedKeyStart<string> = new ɵReplayedKeyStart<string>();
    key(first, 'queued', (event: KeyboardEvent): void => {
      start.startOf(event, 'a');
      start.reached(event, 'b');
    });

    key(first, 'live', (event: KeyboardEvent): void => {
      expect(start.startOf(event, 'a')).toBe('a');
      start.reached(event, 'b');
    });

    key(first, 'queued', (event: KeyboardEvent): void => {
      expect(start.startOf(event, 'a')).toBe('a');
    });
  });
});
