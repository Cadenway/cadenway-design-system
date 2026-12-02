---
'@cadenway/ui': patch
---

`cw-chart`: when `maxSeries` folds series into « Autres », `barColor` now receives the caller's own entry of `data` for vertical and horizontal bars, instead of the copy holding the sum, so a mapping keyed by identity (a `WeakMap`, a `Set` of entries) keeps working.
