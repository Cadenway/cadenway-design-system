---
'@cadenway/ui': patch
---

`cw-kanban`: the empty state of an empty column (tray, title, sentence and « Ajouter une tâche » button) is now vertically centred in the column body, between the header and the bottom of the column, at any column height. It used to sit at the bottom of the column. When the column is shorter than the empty state, the state starts below the header and scrolls (mouse wheel, focus, `scrollIntoView`) so the button stays reachable. The layer is still pointer-transparent except for the button, so a drop anywhere on the empty column keeps landing on its drop list.
