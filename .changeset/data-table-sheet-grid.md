---
'@cadenway/ui': minor
---

`cw-data-table`: four opt-in options draw the sheet of the mockup (`App.dc.html`, « Feuille »); the defaults are unchanged, so current tables keep their look.

- `cellBorders`: a vertical line on the right of every header, body and footer cell (the last column drops it against the grid's border; the `cards` phone layout keeps its cards without lines).
- `stickyColumns`: the number of leading data columns pinned at the left while the grid scrolls sideways, the selection column with them. Header, body and footer cells stay in place, keep the row's hover and selected veils and draw their own lines (the table's collapsed borders do not follow a sticky cell); a focused cell of another column scrolls clear of them. Pinned columns are fixed-width: each is drawn at its `width`, else at its `minWidth`, the value the offsets use; while columns are pinned the table is at least as wide as its columns, so it scrolls instead of squeezing them.
- `phoneLayout="scroll"`: below 768 px the whole grid keeps its header and columns and scrolls sideways, pinned columns included (held to 176 px on a phone).
- `ng-template[cwHeaderCell]` (`CwHeaderCellDef`, context `CwHeaderCellContext`: `let-header`, `key`, `sort`) inside a `cw-data-table-column` renders the header label, for example a custom field's type icon before it, inside the built-in sort button, which keeps its arrow, rank and `aria-sort`.
