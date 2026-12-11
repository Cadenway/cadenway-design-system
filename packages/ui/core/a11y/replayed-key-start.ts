import { EventPhase } from '@angular/core/primitives/event-dispatch';

/**
 * Class ɵReplayedKeyStart
 * @class ɵReplayedKeyStart
 *
 * @description
 * Picks the item a roving-focus key press starts from, so that keys replayed by Angular event
 * replay (pressed before hydration) apply where they were pressed and one after the other.
 *
 * A key press starts from the item that holds its event target, never from the current focus: by
 * the time a key is replayed, the user may have moved the focus elsewhere. Before hydration the
 * focus cannot follow the arrows, so several keys pressed in a row share one target; a replayed key
 * whose target is the same as the previous replayed key's therefore starts from the item that key
 * reached. A live key press clears that memory. Shared across the entry points of `@cadenway/ui`;
 * not public API (`ɵ` prefix).
 */
export class ɵReplayedKeyStart<T> {
  // #region Properties
  /**
   * Property last
   *
   * @description
   * Target of the previous replayed key and the item it reached, or null after a live key.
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
    if (event.eventPhase !== EventPhase.REPLAY) {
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
    this.last =
      event.eventPhase === EventPhase.REPLAY && item
        ? { target: event.target, reached: item }
        : null;
  }
  // #endregion
}
