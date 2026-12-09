---
'@cadenway/ui': patch
---

`cw-data-table` draws a single 1 px line at its bottom edge. Where the rows reached the bottom of the
grid, in a grid sized to its rows or scrolled to its end, the line under the last row lay right on
top of the frame's bottom border, or of the pagination's top border, and the edge read as a 2 px
line. The scroller now reaches 2 px under a rectangular, non-scrollable clip that ends along that
border, so the line under the last row falls past it, with or without `cellBorders`, pinned columns,
groups, add rows or `virtual`, at fractional device pixel ratios too. A grid taller than its rows
keeps the line under its last row, and a grid with a footer row is unchanged.
