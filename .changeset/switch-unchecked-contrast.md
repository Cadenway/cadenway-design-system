---
'@cadenway/ui': patch
---

Raise the contrast of `cw-switch` off to WCAG 1.4.11 (non-text contrast, 3:1). The unchecked track
was `line-control`, about 1.55:1 against the surface and against the thumb. It is now translucent
ink, 50 % in the light theme and 40 % in the dark one: at least 3.3:1 for the track against the
background, card, popover, canvas and muted surfaces, and for the thumb against the track, in both
themes. The checked state is unchanged, and `line-control` still draws the checkbox and radio
borders.
