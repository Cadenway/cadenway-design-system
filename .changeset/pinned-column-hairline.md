---
'@cadenway/ui': patch
---

`cw-data-table`: the lines of pinned columns (`stickyColumns`) are now as thin as the other lines of the grid at any display scaling. A pinned cell drew its right line and its row line with 1 px inset shadows, which spread over two device pixels at a fractional device pixel ratio (125 % Windows scaling, browser zoom) and stacked on the row's own `border-b`, so the lines along and under the pinned column looked thicker or doubled. The right line is now a 1 px border on the cell's `::after`, in `--color-border` like the rest of the table. Under a body row the pinned cell hides its collapsed bottom edge and draws the row line once on its `::before`, so the line does not fade under the pinned column at 90 %, 110 % or 125 %; the header, filler and footer lines stay the rows' own borders. Header, body, `fillHeight` filler and footer cells are covered, with and without `cellBorders`, the selection column included.
