---
'@cadenway/ui': patch
---

`cw-data-table` without `cellBorders` keeps the line under a row under its pinned columns where no
pinned cell follows: before an add row, a virtual gap or the next group's header, and under the last
row when the grid has no footer row or `fillHeight` filler. The pinned cells draw their row lines on
the collapsed border, at the same height as the scrolled cells, without drawing any line twice.
