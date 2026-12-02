---
'@cadenway/ui': minor
---

`cw-heat-grid`: move the chips of a cell to another cell, with the pointer or the keyboard.

- `dragItems` (off by default) makes each chip a CDK drag (at once with a mouse, after a 300 ms
  press on a touch screen) and each day cell a drop target; the cell under the chip and its row
  header are tinted (`data-drop-target`).
- `itemDrop` emits `CwHeatGridItemDrop<T>`: the item, its `source` and its `target` cell
  (`CwHeatGridCellRef<T>`, row and column). The grid moves nothing itself; a drop on the chip's own
  cell, or a release outside every cell, emits nothing.
- Keyboard path: while `dragItems` is on, the chip template's context gives `move()`. Bound to a
  control of the chip (a « Déplacer » menu item, a key), it focuses the chip's cell; the arrows
  choose the target cell, Enter or Space drops it there with the same `itemDrop`, Escape or leaving
  the grid cancels. Each step is announced politely with the new optional labels `moveStart`,
  `moveDone` and `moveCancel`.
