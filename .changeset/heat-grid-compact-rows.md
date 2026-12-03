---
'@cadenway/ui': patch
---

`cw-heat-grid`: every body row is at least as tall as a day cell (48 px), whatever its total holds. The total cell is laid out on two compact lines: the total, capacity and note on the first, then the meter with the `cwHeatGridTotal` content beside it on the second. A person row and « Non assigné » (no capacity) now line up. The chips of a day cell, or projected total content taller than one `text-xs` line (wrapping text, a larger font, enlarged text), still make the row taller instead of overlapping the next row. Skeleton rows take the same height.
