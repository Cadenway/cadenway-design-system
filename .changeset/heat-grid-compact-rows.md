---
'@cadenway/ui': patch
---

`cw-heat-grid`: every body row keeps the height of a day cell (48 px), whatever its total holds. The total cell is laid out on two compact lines, the total, capacity and note on the first, the meter and the `cwHeatGridTotal` content beside it on the second, so a person row and « Non assigné » (no capacity) line up. Only the chips of a day cell still make a row taller. Skeleton rows take the same height.
