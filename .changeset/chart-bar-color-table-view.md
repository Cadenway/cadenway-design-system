---
'@cadenway/ui': minor
---

`cw-chart`: a color per bar and a visible table.

- `barColor` (`CwChartBarColor`): the data color of each vertical or horizontal bar from its
  entry, series and index; a `null` answer keeps the series' color (the current sprint of the
  velocity chart). The legend, the tooltip and the data table keep the series' color.
- `view` (`CwChartView`, two-way: `chart` or `table`) shows every value in a visible
  `table[cwTable]` in place of the plot; `tableToggle` draws the « Afficher le tableau » /
  « Afficher le graphique » ghost button above it (`showTableLabel`, `showChartLabel`, and the new
  optional `showTable` and `showChart` of `CwChartLabels`). Style hook `data-view`.
