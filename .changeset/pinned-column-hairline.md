---
'@cadenway/ui': patch
---

`cw-data-table`: the lines of pinned columns (`stickyColumns`) and of the sticky header and footer are now as thin as the other lines of the grid at any display scaling, and stay in place while the grid scrolls.

- A pinned cell drew its right line and its row line with 1 px inset shadows. At a fractional device pixel ratio (125 % Windows scaling, browser zoom) these spread over two device pixels and stacked on the row's own `border-b`, so the lines along and under the pinned column looked thicker or doubled. The right line is now a 1 px border on the cell's `::after`, in `--color-border` like the rest of the table.
- Between two body rows, a pinned cell makes the collapsed edge above it transparent and draws that line once on its `::before`, so the line neither doubles nor fades under the pinned column.
- Every header and footer cell now draws the line under the header and above the footer itself. Those lines used to stay behind at the table's grid once the stuck header or footer moved away from it during a vertical scroll, under every column.
- The footer group keeps its own compositing layer, so its top line also shows while it rests right under the last row, and the empty trailing spacer of `virtual` leaves the layout, so the line above a `fillHeight` filler is drawn once.
- Header, body, `fillHeight` filler and footer cells are covered, with and without `cellBorders`, the selection column included.
