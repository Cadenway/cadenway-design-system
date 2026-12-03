---
'@cadenway/ui': patch
---

`cw-timeline`: with `fillWidth`, changing the scale keeps the viewed day centred in two more cases. On the month scale, the day under a position is now read from the month column under it and that month's own length, the exact inverse of the ruler, instead of a 30.44-day average that drifted (the end of February could read as March, and the error grew on long ranges); the scheduling preview of an undated row uses the same exact reading. On a wide track, the new window now starts at least half the visible track before the viewed day (in working days when the weekends are hidden), so centring it no longer needs a negative scroll that clamped to zero and shifted the day. Without `fillWidth`, scale changes behave as before.
