---
'@cadenway/ui': patch
---

`cw-kanban`: the empty state of an empty column (tray, title, sentence and « Ajouter une tâche » button) is now vertically centred in the column body, between the header and the bottom of the column, at any column height. It used to sit at the bottom of the column. The empty state is now content of the column's drop list (a `listitem` filling it), not an overlay, so the list still covers the whole body as the drop target. When the column is shorter than the empty state, the list scrolls natively (touch, wheel, zoom, keyboard) and the button stays reachable.
