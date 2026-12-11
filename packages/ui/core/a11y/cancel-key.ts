import { EventPhase } from '@angular/core/primitives/event-dispatch';

/**
 * Function ɵcancelKey
 *
 * @description
 * Prevents the default action of a handled key press, except on an event replayed by Angular event
 * replay (a key pressed before hydration). The browser already dispatched a replayed event, so
 * cancelling it has no effect, and Angular's replay makes its `preventDefault` throw. Call it after
 * the handler's state changes (the item it activates or selects), so a replayed key still applies
 * them. Shared across the entry points of `@cadenway/ui`; not public API (`ɵ` prefix).
 *
 * @param {Event} event - Handled event whose default action is cancelled when it is live.
 */
export function ɵcancelKey(event: Event): void {
  // Angular's own replay error recommends this check: `event.eventPhase === EventPhase.REPLAY`.
  if (event.eventPhase === EventPhase.REPLAY) return;
  event.preventDefault();
}
