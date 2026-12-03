---
'@cadenway/ui': minor
---

`cw-timeline`: the grid fills the height of the timeline whatever the number of rows. The day columns, weekends, week lines, milestone lines, today line and the sticky name column run down to the bottom of the visible area instead of stopping under the last row (or under the ruler when there is none), as in the mockup's Gantt (`App.dc.html`). Without rows, the empty state is a `cw-empty` centred over the grid under the ruler instead of a paragraph in the name column. New optional `emptyTemplate` input: an `ng-template`, usually holding a `cw-empty` with its icon, description and way out (« Effacer les filtres », « Créer une tâche »), replaces the default title built from the `empty` text. Give the timeline a height (for example `flex-1` in a sized column) for the grid to fill it.
