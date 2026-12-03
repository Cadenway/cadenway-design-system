---
'@cadenway/ui': patch
---

`cw-data-table`: the lines of pinned columns (`stickyColumns`) are now as thin as the other lines of the grid at any display scaling. A pinned cell drew its right line and its row line with 1 px inset shadows, which spread over two device pixels at a fractional device pixel ratio (125 % Windows scaling, browser zoom) and stacked on the row's own `border-b`, so the lines along and under the pinned column looked thicker or doubled. The right line is now a 1 px border on the cell's `::after`, in `--color-border` like the rest of the table, and the row lines are left to the rows' own borders, which run on under the pinned cells. Header, body, `fillHeight` filler and footer cells are covered, with and without `cellBorders`, the selection column included.
