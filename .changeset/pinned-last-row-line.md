---
'@cadenway/ui': patch
---

`cw-data-table` without `cellBorders` keeps the line under a row under its pinned columns where no
pinned cell follows: an add row or the next group's header now draws it along its top across every
column, and the pinned cells of the last row draw it when the grid has no footer row or `fillHeight`
filler. No line is drawn twice, and cells keep clipping their content as scroll containers, so a
focused control overflowing a narrow column still scrolls into view.
