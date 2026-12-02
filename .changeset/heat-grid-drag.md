---
'@cadenway/ui': minor
---

`cw-heat-grid`: drag the chips of a cell to another cell.

- `dragItems` (off by default) makes each chip a CDK drag (at once with a mouse, after a 300 ms
  press on a touch screen) and each day cell a drop target; the cell under the chip and its row
  header are tinted (`data-drop-target`).
- `itemDrop` emits `CwHeatGridItemDrop<T>`: the item, its `source` and its `target` cell
  (`CwHeatGridCellRef<T>`, row and column). The grid moves nothing itself; a drop on the chip's own
  cell emits nothing.
