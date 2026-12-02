---
'@cadenway/ui': patch
---

`cw-icon-picker`: when `options` change, the grid's Tab stop follows the option it was on, or falls back to the current option (else the first) once that option is gone, so the grid always keeps one Tab stop and the arrows keep working; if the option holding the focus is removed or moved, the focus goes to the new Tab stop instead of falling to the page. Disabling the picker while its grid is open through the `disabled` input now closes the grid and sets `open` to false, as a disabled Signal Forms field or Reactive form control already did.
