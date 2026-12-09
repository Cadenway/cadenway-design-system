---
'@cadenway/ui': patch
---

`cw-data-table` draws a single 1 px line at its bottom edge. Where the rows reached the bottom of the
grid, in a grid sized to its rows or scrolled to its end, the line under the last row lay right on
top of the frame's bottom border, or of the pagination's top border, and the edge read as a 2 px
line. The table now measures, on scroll and on resize, whether its bottom meets the bottom of the
scroller, marks the scroller `data-cw-flush` while it does, and then draws the line under the last
row transparent, with or without `cellBorders`, pinned columns, groups, add rows or `virtual`, at
fractional device pixel ratios too, in the phone `cards` layout, where `fillHeight` hides its filler,
and with `fillHeight` rows that fill or overflow the grid, leaving the filler no height. Nothing is
clipped: the last row's focus ring and a horizontal scrollbar stay whole. With free space or a
classic horizontal scrollbar under the rows, or once scrolled away from the end, the last row keeps
its line; a grid with a footer row is unchanged.
