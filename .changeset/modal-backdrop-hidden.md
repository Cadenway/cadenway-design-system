---
'@cadenway/ui': patch
---

`cw-dialog`, `cw-sheet` and `cw-alert-dialog`: the modal backdrop, a pointer-only shortcut, is now `aria-hidden="true"`, so assistive technologies no longer meet an unnamed clickable region; Escape and the close button stay the named ways out.
