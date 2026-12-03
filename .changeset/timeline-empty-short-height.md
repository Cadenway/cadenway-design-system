---
'@cadenway/ui': patch
---

`cw-timeline`: the empty state is centred safely (`items-center-safe`, `justify-center-safe`). When it fits the grid under the ruler it stays centred exactly as before; when it is taller (a short phone Gantt), it starts under the ruler instead of overflowing upwards under it, and the grid scrolls natively (touch, wheel, keyboard) to its way out. Ctrl + wheel zoom and the keyboard guard of the empty state are unchanged.
