import { EventPhase } from '@angular/core/primitives/event-dispatch';

import { ɵfocusFollowsKey, ɵisReplayedEvent } from './replayed-event';

/**
 * Function withPhase
 *
 * @description
 * Dispatches a key press on a target, then makes its phase read the given value, as its listener
 * would see it.
 *
 * @param {number} phase - Phase the event reports.
 * @param {EventTarget} target - Element the key is pressed on.
 *
 * @returns {KeyboardEvent} The key press.
 */
function withPhase(phase: number, target: EventTarget): KeyboardEvent {
  const event: KeyboardEvent = new KeyboardEvent('keydown', { key: 'ArrowDown' });
  target.dispatchEvent(event);
  Object.defineProperty(event, 'eventPhase', { value: phase });
  return event;
}

describe('replayed events', () => {
  let group: HTMLDivElement;
  let item: HTMLButtonElement;
  let other: HTMLButtonElement;
  let field: HTMLInputElement;
  let outside: HTMLInputElement;
  const isItem: (element: Element) => boolean = (element) => element === item || element === other;

  beforeEach(() => {
    group = document.body.appendChild(document.createElement('div'));
    item = group.appendChild(document.createElement('button'));
    other = group.appendChild(document.createElement('button'));
    field = group.appendChild(document.createElement('input'));
    outside = document.body.appendChild(document.createElement('input'));
  });

  afterEach(() => {
    group.remove();
    outside.remove();
  });

  it('reads a replayed or a queued event as replayed, and a live one as live', () => {
    expect(ɵisReplayedEvent(withPhase(EventPhase.REPLAY, item))).toBe(true);
    expect(ɵisReplayedEvent(withPhase(0, item))).toBe(true);
    expect(ɵisReplayedEvent(withPhase(Event.AT_TARGET, item))).toBe(false);
    expect(ɵisReplayedEvent(withPhase(Event.BUBBLING_PHASE, item))).toBe(false);
  });

  it('lets a live key move the focus wherever the focus is', () => {
    outside.focus();
    expect(ɵfocusFollowsKey(withPhase(Event.BUBBLING_PHASE, item), isItem)).toBe(true);
  });

  it('lets a replayed key move the focus only while it is on its target or another item', () => {
    item.focus();
    expect(ɵfocusFollowsKey(withPhase(0, item), isItem)).toBe(true);
    expect(ɵfocusFollowsKey(withPhase(EventPhase.REPLAY, item), isItem)).toBe(true);

    other.focus();
    expect(ɵfocusFollowsKey(withPhase(0, item), isItem)).toBe(true);

    // A field inside the group is not one of its items: the user has moved on to it.
    field.focus();
    expect(ɵfocusFollowsKey(withPhase(0, item), isItem)).toBe(false);

    outside.focus();
    expect(ɵfocusFollowsKey(withPhase(0, item), isItem)).toBe(false);
    expect(ɵfocusFollowsKey(withPhase(EventPhase.REPLAY, item), isItem)).toBe(false);

    outside.blur();
    expect(document.activeElement).toBe(document.body);
    expect(ɵfocusFollowsKey(withPhase(0, item), isItem)).toBe(false);
  });
});
