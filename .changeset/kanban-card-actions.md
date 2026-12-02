---
'@cadenway/ui': minor
---

`cw-kanban`: a card actions slot, so a card menu has a visible trigger on touch screens.

- New `CwKanbanCardActionsDef` (`ng-template[cwKanbanCardActions]`) and its context
  `CwKanbanCardActionsContext<T>`: `$implicit` (the item), `selected`, `tabIndex` (0 on the card
  holding the board's tab stop, -1 elsewhere) and `openMenu(trigger, focusFirst?)`, which opens the
  board's `cardMenu` on that card against the trigger.
- The slot is drawn over the card's top right corner, beside the focusable card rather than inside
  it (no nested control; its click does not open the card), visible on hover and focus and always
  on a coarse pointer. Boards without the slot render as before.
