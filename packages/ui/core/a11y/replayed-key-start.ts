import { ɵfocusFollowsKey, ɵisReplayedEvent } from './replayed-event';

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
 * the one the chain reached (`moved`). A replayed key moves the focus only while it is still on one
 * of the group's items (`navigate`, `holdsFocus`). Shared across the entry points of `@cadenway/ui`; not public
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

  /**
   * Property holding
   *
   * @description
   * Whether the navigation running in `navigate` must leave the focus where it is.
   *
   * @type {boolean}
   */
  private holding: boolean = false;

  /**
   * Property holdsFocus
   *
   * @description
   * Whether the item focus requested by the key manager must be skipped: true while `navigate` runs
   * a replayed key while the focus is on none of the group's items. The items' focus adapters read it.
   *
   * @returns {boolean} True when the focus stays where it is.
   */
  public get holdsFocus(): boolean {
    return this.holding;
  }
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
    if (!ɵisReplayedEvent(event)) {
      this.last = null;
      return targetItem;
    }
    if (this.last?.target === event.target) return this.last.reached;
    return targetItem;
  }

  /**
   * Method navigate
   * @method navigate
   *
   * @description
   * Runs a key navigation, holding the focus (`holdsFocus`) when the key is replayed and the focus
   * is no longer on one of the group's items (`ɵfocusFollowsKey`): the key manager still moves its
   * active item, and the caller still selects or activates it, but no item takes the focus from the
   * user's control.
   *
   * @param {Event} event - Key press being handled.
   * @param {(element: Element) => boolean} isItem - Whether an element is one of the group's items.
   * @param {() => R} move - Navigation to run.
   *
   * @returns {R} What the navigation returns.
   */
  public navigate<R>(event: Event, isItem: (element: Element) => boolean, move: () => R): R {
    this.holding = !ɵfocusFollowsKey(event, isItem);
    try {
      return move();
    } finally {
      this.holding = false;
    }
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
    this.last = ɵisReplayedEvent(event) && item ? { target: event.target, reached: item } : null;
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
