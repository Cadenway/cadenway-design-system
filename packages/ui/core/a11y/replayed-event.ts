import { EventPhase } from '@angular/core/primitives/event-dispatch';

/**
 * Constant DISPATCH_OVER
 *
 * @description
 * `Event.NONE`: the phase of an event whose browser dispatch has ended. Incremental hydration
 * queues the key presses made on a dehydrated `@defer` block as they are, without the replay patch,
 * and hands them to the listeners once the block has hydrated, so they read this phase instead of
 * `EventPhase.REPLAY`. A listener never sees it on a live event.
 *
 * @type {number}
 */
const DISPATCH_OVER: number = 0;

/**
 * Function ɵisReplayedEvent
 *
 * @description
 * Tells whether an event reaches its listener after the browser dispatched it: replayed from the
 * early event contract (`EventPhase.REPLAY`) or queued by incremental hydration (dispatch over).
 * Shared across the entry points of `@cadenway/ui`; not public API (`ɵ` prefix).
 *
 * @param {Event} event - Event being handled.
 *
 * @returns {boolean} True when the event is replayed.
 */
export function ɵisReplayedEvent(event: Event): boolean {
  return event.eventPhase === EventPhase.REPLAY || event.eventPhase === DISPATCH_OVER;
}

/**
 * Function ɵfocusFollowsKey
 *
 * @description
 * Tells whether a navigation key, or a click on an item, may move the focus. A live event always
 * may. A replayed one (made before hydration) may only while the focus is still on one of the items
 * of its group or on its own target: by the time it is replayed, the user may have moved on to another control, inside the
 * group (a field in an accordion panel, a button in an item) or outside it, which keeps the focus;
 * the key may still select or activate. Shared across the entry points of `@cadenway/ui`; not
 * public API (`ɵ` prefix).
 *
 * @param {Event} event - Navigation key being handled.
 * @param {(element: Element) => boolean} isItem - Whether an element is one of the items the key
 *   navigates (the key manager's items).
 *
 * @returns {boolean} True when the key may move the focus.
 */
export function ɵfocusFollowsKey(event: Event, isItem: (element: Element) => boolean): boolean {
  if (!ɵisReplayedEvent(event)) return true;
  const target: EventTarget | null = event.target;
  if (!(target instanceof Node)) return false;
  const active: Element | null = (target.ownerDocument ?? document).activeElement;
  return active !== null && (active === target || isItem(active));
}
