import { EventPhase } from '@angular/core/primitives/event-dispatch';

import { ɵReplayedKeyStart } from './replayed-key-start';

/**
 * Function key
 *
 * @description
 * Creates a key press on a target, marked as replayed by Angular event replay when asked.
 *
 * @param {EventTarget} target - Element the key press is dispatched on.
 * @param {boolean} replayed - Whether the key press reads as replayed.
 *
 * @returns {KeyboardEvent} The dispatched key press.
 */
function key(target: EventTarget, replayed: boolean): KeyboardEvent {
  const event: KeyboardEvent = new KeyboardEvent('keydown', { key: 'ArrowDown' });
  if (replayed) Object.defineProperty(event, 'eventPhase', { value: EventPhase.REPLAY });
  target.dispatchEvent(event);
  return event;
}

describe('ɵReplayedKeyStart', () => {
  const first: HTMLButtonElement = document.createElement('button');
  const second: HTMLButtonElement = document.createElement('button');

  it('starts from the target item, then chains replayed keys pressed on the same target', () => {
    const start: ɵReplayedKeyStart<string> = new ɵReplayedKeyStart<string>();

    const one: KeyboardEvent = key(first, true);
    expect(start.startOf(one, 'a')).toBe('a');
    start.reached(one, 'b');

    const two: KeyboardEvent = key(first, true);
    expect(start.startOf(two, 'a')).toBe('b');
    start.reached(two, 'c');

    const other: KeyboardEvent = key(second, true);
    expect(start.startOf(other, 'x')).toBe('x');
  });

  it('forgets the chain on a live key', () => {
    const start: ɵReplayedKeyStart<string> = new ɵReplayedKeyStart<string>();
    const replayed: KeyboardEvent = key(first, true);
    start.startOf(replayed, 'a');
    start.reached(replayed, 'b');

    const live: KeyboardEvent = key(first, false);
    expect(start.startOf(live, 'a')).toBe('a');
    start.reached(live, 'b');

    expect(start.startOf(key(first, true), 'a')).toBe('a');
  });
});
