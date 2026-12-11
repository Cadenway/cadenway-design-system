---
'@cadenway/ui': patch
---

Leave the focus where the user put it when a key pressed before hydration is replayed. A
navigation key replayed by Angular event replay, or queued by incremental hydration, moves the
focus only while the focus is still in its group or on its own target. Tabs, toggle groups and
radio groups still select or activate the item the key reaches, and that item becomes the group's
Tab stop, but another control or the page keeps the focus. Accordions, item groups, steppers,
toolbars, timelines, message actions and the data table bulk bar only move the focus with their
arrows, so they ignore such a key.
