---
'@cadenway/ui': patch
---

Menus follow content changed while they are open, and keep a consumer's item title.

- An open menu measures its minimum height again when the host replaces its items (a filtered or loaded list) and repositions its pane. A list that grows keeps the 96 px minimum and scrolls instead of being squeezed below it, and a list that shrinks fits its items instead of keeping an empty 96 px panel.
- A cut menu item only replaces or removes the `title` it wrote itself. A `title` the consumer sets or binds later, after the item showed its full label, is kept on the next hover or focus.
