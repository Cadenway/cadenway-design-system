---
'@cadenway/ui': patch
---

Leave the focus where the user put it when a key pressed before hydration is replayed. A
navigation key replayed by Angular event replay, or queued by incremental hydration, moves the
focus only while the focus is still on one of the items it navigates (a tab, a radio, a trigger, a
toolbar item...) or on its own target. A field the user moved to, inside the group (an input in an
accordion panel or a toolbar) or outside it, keeps the focus. Otherwise:

- Tabs, toggle groups and radio groups still select or activate the item the key reaches, and that
  item becomes the group's Tab stop, but the focus stays on the other control or the page.
- Navigation tabs (link tabs) ignore the key, so they do not follow a link after the user has
  moved on.
- Button tabs still activate. When the panel holding the focus gets hidden, the focus moves to the
  newly shown panel.
- Accordions, item groups, steppers, toolbars, timelines, message actions and the data table bulk
  bar ignore the key, since their arrows only move the focus.
