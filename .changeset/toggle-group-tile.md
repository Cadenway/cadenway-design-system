---
'@cadenway/ui': minor
---

Add the `tile` variant to `cw-toggle-group`: `rounded-xl` choice tiles 76 px high at least that stack their content (a sample over a label), in equal columns of 88 px at least, 8 px apart, that fill the group's width and wrap onto more rows when it is narrow; a long label wraps inside its tile. A chosen tile is `border-primary`, ringed in violet over a `primary/6` fill; the keyboard and the selection are those of every variant.

`CwToggleGroupVariant` gains `'tile'`; an exhaustive `Record<CwToggleGroupVariant, …>` must add it.
