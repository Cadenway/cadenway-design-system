---
'@cadenway/ui': minor
---

`cw-data-table`: new `fillHeight` input. The grid stretches to the height of its scroll area, like a spreadsheet: when the rows are fewer than the area holds, an empty filler below them carries the column lines (`cellBorders` and the pinned columns' lines) down to the footer row, which then sits at the bottom of the area. The filler is hidden from assistive technologies and stays outside `aria-rowcount` and keyboard navigation; once the rows overflow it takes no height, so `virtual` scrolling is unchanged. Off by default; not drawn below 768 px in the `cards` layout.
