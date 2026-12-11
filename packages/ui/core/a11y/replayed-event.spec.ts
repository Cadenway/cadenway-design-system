import { EventPhase } from '@angular/core/primitives/event-dispatch';

import { ɵfocusFollowsKey, ɵisReplayedEvent } from './replayed-event';

/**
 * Function withPhase
 *
 * @description
 * Creates a key press whose phase reads the given value, as its listener would see it.
 *
 * @param {number} phase - Phase the event reports.
 *
 * @returns {KeyboardEvent} The key press.
 */
function withPhase(phase: number): KeyboardEvent {
  const event: KeyboardEvent = new KeyboardEvent('keydown', { key: 'ArrowDown' });
  Object.defineProperty(event, 'eventPhase', { value: phase });
  return event;
}

describe('replayed events', () => {
  let group: HTMLDivElement;
  let item: HTMLButtonElement;
  let outside: HTMLInputElement;

  beforeEach(() => {
    group = document.body.appendChild(document.createElement('div'));
    item = group.appendChild(document.createElement('button'));
    outside = document.body.appendChild(document.createElement('input'));
  });

  afterEach(() => {
    group.remove();
    outside.remove();
  });

  it('reads a replayed or a queued event as replayed, and a live one as live', () => {
    expect(ɵisReplayedEvent(withPhase(EventPhase.REPLAY))).toBe(true);
    expect(ɵisReplayedEvent(withPhase(0))).toBe(true);
    expect(ɵisReplayedEvent(withPhase(Event.AT_TARGET))).toBe(false);
    expect(ɵisReplayedEvent(withPhase(Event.BUBBLING_PHASE))).toBe(false);
  });

  it('lets a live key move the focus wherever the focus is', () => {
    outside.focus();
    expect(ɵfocusFollowsKey(withPhase(Event.BUBBLING_PHASE), group)).toBe(true);
  });

  it('lets a replayed key move the focus only while it is in the group', () => {
    item.focus();
    expect(ɵfocusFollowsKey(withPhase(0), group)).toBe(true);
    expect(ɵfocusFollowsKey(withPhase(EventPhase.REPLAY), group)).toBe(true);

    outside.focus();
    expect(ɵfocusFollowsKey(withPhase(0), group)).toBe(false);
    expect(ɵfocusFollowsKey(withPhase(EventPhase.REPLAY), group)).toBe(false);

    outside.blur();
    expect(document.activeElement).toBe(document.body);
    expect(ɵfocusFollowsKey(withPhase(0), group)).toBe(false);
  });
});
