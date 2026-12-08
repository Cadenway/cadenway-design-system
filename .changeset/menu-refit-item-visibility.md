---
'@cadenway/ui': patch
---

An open menu refits its panel when an item is shown or hidden, not only when items are added or removed.

- A `hidden` attribute, a class such as `hidden` or an inline `display: none` on an item or inside it now measures the panel's minimum height again and repositions its pane. A hidden list no longer keeps a stale 96 px panel or a placement chosen for the earlier height, and a list shown again grows back and scrolls.
- A viewport resize refits the panel too, so an item shown or hidden by a breakpoint (`max-sm:hidden`) is followed with no change to the DOM.
- A hidden item is never a keyboard target: the arrows, Home, End and the typeahead skip it, and when the focused item is hidden the focus moves to the next visible item, else the previous one, else the panel. A submenu whose trigger item is hidden closes.
- A menu detached from outside (navigation) stops watching its content and the viewport.
- Only `hidden`, `class` and `style` changes are watched, so unrelated attributes (`aria-*`, `title`, `data-*`) cost nothing, and the refits of one burst of changes share a single animation frame.
