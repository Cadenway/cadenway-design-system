---
'@cadenway/ui': minor
---

`cw-timeline`: the name column stays pinned on every row when the grid scrolls sideways. The task rows sat in the collapse wrapper of their group, whose `overflow-hidden` made it the scroll container of their sticky name cells, so their names and « Durée » scrolled away while the header and the group rows stayed; the wrapper now clips with `overflow-clip`, which keeps the collapse animation and lets the header, the group rows, the task rows and the filler below share one pinned, opaque column of the same width.

New `fillWidth` input (off by default): columns are added after the end of `range`, in days, weeks or months of the scale and zoom, until the ruler reaches the right edge of the timeline, so a short period leaves no empty strip on a wide screen. The start and every bar stay in place, the ruler labels (weeks, months, years) cover the added columns, the fill is measured again when the timeline is resized, and `range` itself never changes.
