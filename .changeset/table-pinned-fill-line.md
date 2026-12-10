---
'@cadenway/ui': patch
---

CwDataTable: a `fillHeight` filler left without spare height draws its line under the pinned columns on the edge it shares with the last row, inside the table, so a grid whose rows fill or overflow it is marked flush at the end of its scroll and shows a single 1 px line at its bottom edge, while a classic horizontal scrollbar under the rows keeps that line under the pinned columns too.
