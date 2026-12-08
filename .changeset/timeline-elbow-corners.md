---
'@cadenway/ui': patch
---

`CwTimeline` dependency lines stay joined while they move. The corners of an elbow keep one fixed
path and take their bend and direction from their transform, which transitions with the straight
pieces over the same 300 ms. Before, a corner switched its path at once when the successor moved
before the end of its predecessor, and the line came apart during the move.
