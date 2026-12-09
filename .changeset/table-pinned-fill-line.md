---
'@cadenway/ui': patch
---

CwDataTable: a `fillHeight` filler left without spare height no longer draws its line under the pinned columns, so a grid whose rows fill or overflow it shows a single 1 px line at its bottom edge there too.
