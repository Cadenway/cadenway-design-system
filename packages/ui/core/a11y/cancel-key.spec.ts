import { EventPhase } from '@angular/core/primitives/event-dispatch';

import { ɵcancelKey } from './cancel-key';

describe('ɵcancelKey', () => {
  it('prevents the default action of a live key press', () => {
    const event: KeyboardEvent = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      cancelable: true,
    });

    ɵcancelKey(event);

    expect(event.defaultPrevented).toBe(true);
  });

  it('leaves a key press replayed by Angular event replay alone, without throwing', () => {
    const event: KeyboardEvent = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      cancelable: true,
    });
    Object.defineProperty(event, 'eventPhase', { value: EventPhase.REPLAY });
    Object.defineProperty(event, 'preventDefault', {
      value: (): void => {
        throw new Error('`preventDefault` called during event replay.');
      },
    });

    expect(() => {
      ɵcancelKey(event);
    }).not.toThrow();
  });
});
