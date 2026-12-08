---
'@cadenway/ui': patch
---

Stop DataTable fold motion from reading row layout while the table scrolls. Row positions are now
read only when a group folds or unfolds or nested rows appear or disappear: once just before and
once just after that update, on the rows rendered around the viewport. Scrolling, virtual window
moves and data changes that fold nothing no longer read any row geometry.

Fold motion, introduced in 0.26.0, is on by default to follow the mockup. Set `[foldMotion]="false"`
to make folds immediate; the `data-reduced-motion` root attribute and the system reduced-motion
preference also turn it off. Grouped tables read `row.depth` to recognize nested rows: a row with a
positive numeric `depth` is treated as nested, and any other row as top-level. The depth is
used only to animate nested rows that appear or disappear under a parent; it does not change
rendering or indentation. Pass `rowDepth` to read another field, or when `depth` means something else
in your row type.
