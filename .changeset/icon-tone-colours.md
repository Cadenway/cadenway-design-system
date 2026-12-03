---
'@cadenway/ui': patch
---

Show the tone colour of icons placed directly on an `ng-icon`: its own `color` rule sits in a later cascade layer than the Tailwind `text-*` utilities, so a `text-jade`, `text-destructive`, `text-balise`, `text-primary` or `text-muted-foreground` class on the icon never applied and the icon took the surrounding text colour. The icons of `cw-message` and its note and thread, `cw-bubble`, `cw-meter`, `cw-sidebar` items and spaces, `cw-code-block`, `cw-attachment`, `cw-kanban` lanes and columns, `cw-block-editor`, `cw-date-picker`, `cw-dropzone`, `cw-toggle-group`, `cw-accordion` and the other bricks that coloured an icon this way now set `--ng-icon__color` to the same token instead, with no change to layout or to the public API.
