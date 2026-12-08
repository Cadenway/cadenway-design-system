---
'@cadenway/ui': patch
---

Close focus and accessibility gaps:

- `cw-input-otp` passes a focus given to its host (a Signal Forms `focusBoundControl()`, a label)
  to its input, with the caret on the first empty box.
- `cw-data-table` leaves the keys of an overlay opened from an edited cell (a select, a popover) to
  that overlay: Tab, arrows and Escape no longer commit or move the cell.
- `cw-kanban` no longer adds a tab stop on every empty column: an empty column is focusable only
  while its body scrolls. The folded column's hover uses the `bg-accent` token instead of a 60 %
  veil with a hard-coded 200 ms transition.
- `cw-select-option` exposes its description as the option's accessible description
  (`aria-describedby`) and keeps it out of the option's name.
- `cw-timeline` moves dependency lines by transform (pieces that translate and scale) instead of
  animating the SVG `d` path; the line still follows its bars while they move.
- The `info` toast's symbol uses `text-primary`, like the `info` alert.
