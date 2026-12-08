---
'@cadenway/ui': patch
---

`cw-data-table` without `cellBorders` draws the line under the last rendered row of a pinned grid
from the full-width cell after it rather than from the clipped edge of the row's pinned cells: an
end row group, hidden from assistive technologies, at the end of a grid without a footer row or
`fillHeight` filler, and every `virtual` spacer that follows rendered rows, including the gap
before a focused or edited row kept outside the window. The line no longer fades at fractional
device pixel ratios, and cells keep clipping their content as scroll containers.
