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
 * Function isReplayed
 * @function isReplayed
 *
 * @description
 * Tells whether a key press reaches its listener after the browser dispatched it: replayed from the
 * early event contract (`EventPhase.REPLAY`) or queued by incremental hydration (dispatch over).
 *
 * @param {Event} event - Key press being handled.
 *
 * @returns {boolean} True when the key press is replayed.
 */
function isReplayed(event: Event): boolean {
  return event.eventPhase === EventPhase.REPLAY || event.eventPhase === DISPATCH_OVER;
}

/**
 * Class ɵReplayedKeyStart
 * @class ɵReplayedKeyStart
 *
 * @description
 * Picks the item a roving-focus key press starts from, so that keys replayed by Angular event
 * replay (pressed before hydration, or before an incremental-hydration `@defer` block hydrated)
 * apply where they were pressed and one after the other.
 *
 * A key press starts from the item that holds its event target, never from the current focus: by
 * the time a key is replayed, the user may have moved the focus elsewhere. Before hydration the
 * focus cannot follow the arrows, so several keys pressed in a row share one target; a replayed key
 * whose target is the same as the previous replayed key's therefore starts from the item that key
 * reached. A live key press clears that memory, and so does anything else that moves the starting
 * point between two keys: a click in the group (`reset`), or the focus landing on another item than
 * the one the chain reached (`moved`). Shared across the entry points of `@cadenway/ui`; not public
 * API (`ɵ` prefix).
 */
export class ɵReplayedKeyStart<T> {
  // #region Properties
  /**
   * Property last
   *
   * @description
   * Target of the previous replayed key and the item it reached, or null after a live key or an
   * interruption.
   *
   * @type {{ readonly target: EventTarget | null; readonly reached: T } | null}
   */
  private last: { readonly target: EventTarget | null; readonly reached: T } | null = null;
  // #endregion

  // #region Methods
  /**
   * Method startOf
   * @method startOf
   *
   * @description
   * Returns the item a key press starts from: the item the previous replayed key reached when this
   * replayed key shares its target, otherwise the item holding the event target.
   *
   * @param {Event} event - Key press being handled.
   * @param {T | undefined} targetItem - Item holding the event target, if any.
   *
   * @returns {T | undefined} Starting item, or undefined when the target is outside every item.
   */
  public startOf(event: Event, targetItem: T | undefined): T | undefined {
    if (!isReplayed(event)) {
      this.last = null;
      return targetItem;
    }
    if (this.last?.target === event.target) return this.last.reached;
    return targetItem;
  }

  /**
   * Method reached
   * @method reached
   *
   * @description
   * Records the item a replayed key reached, for the next replayed key on the same target.
   *
   * @param {Event} event - Key press that was handled.
   * @param {T | null | undefined} item - Item the key press reached.
   */
  public reached(event: Event, item: T | null | undefined): void {
    this.last = isReplayed(event) && item ? { target: event.target, reached: item } : null;
  }

  /**
   * Method reset
   * @method reset
   *
   * @description
   * Ends the chain: called when the group is clicked, since a click (replayed or not) selects or
   * activates an item outside the key navigation, and the next key starts from its own target.
   */
  public reset(): void {
    this.last = null;
  }

  /**
   * Method moved
   * @method moved
   *
   * @description
   * Ends the chain when the focus lands on another item than the one the chain reached; the focus
   * a chained key gives to the item it reaches keeps it.
   *
   * @param {T | null | undefined} item - Item that received the focus, if any.
   */
  public moved(item: T | null | undefined): void {
    if (this.last && this.last.reached !== item) this.last = null;
  }
  // #endregion
}
