---
'@cadenway/ui': minor
---

`cw-timeline`: a label beside the bars, subtask rows, and the duration of milestones and undated
items.

- New `CwTimelineBarLabelDef` (`ng-template[cwTimelineBarLabel]`, context
  `CwTimelineBarLabelContext`: the item and its drawn dates): decorative content after a bar's end
  (before its start near the right edge), next to the name that does not fit and the late mark,
  such as the assignees' avatars of the mockup's Gantt.
- `CwTimelineItem.depth` (0 by default) nests a row: its name cell is indented by 20 px per step
  and its `aria-level` grows by the depth. `CwTimelineNameContext` gains an optional `depth`.
- `CwTimelineItem.milestone`: with `showDuration`, its duration reads `milestoneDuration`
  (« Jalon ») instead of « 1 j ». An undated item now shows `undatedDuration` (« — », the mockup's
  Gantt) in the duration column, where nothing was written; set it to an empty string to keep the
  column blank. Both texts are new optional members of `CwTimelineLabels`.
