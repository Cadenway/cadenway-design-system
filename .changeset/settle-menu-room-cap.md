---
'@cadenway/ui': minor
---

Settle menu placement and item layout on one rule, taken from the mockup and the overlay placement guide. This changes what consumers see, hence a minor.

- Every overlay menu opens on its `side` when its content fits, otherwise on the side with the most room. Its height is capped at the room left on that side, less the 8 px viewport margin, never below 96 px, and the rest scrolls inside the panel. Long action menus are no longer pushed over their trigger at full height, as they were since `CwMenu.scrollable` shipped.
- `scrollable` keeps its meaning: a 20 rem ceiling for long option pickers, on top of the room cap.
- Menu items stay on one line again instead of wrapping (the wrapping came with the select description change). A label wider than the panel is cut: with an ellipsis when the item holds only text and icons, at the line's edge otherwise, so trailing shortcuts and values stay visible. Hovering or focusing a cut item shows its full label as a `title`. The items keep their single content slot, so the projected markup does not change.
- New `description` input on `cwMenuItem`, `cwMenuItemCheckbox` and `cwMenuItemRadio`: the explicit multi-line opt-in, a muted text under the label, exposed through `aria-describedby` while the one-line content alone names the item. An item that showed a hint by projecting a two-line span should move it to `description`.

Changelog note: the earlier `CwMenu.scrollable` (#119) and `CwDependency.checkOverlap` (#123) entries were released as patches (0.29.3 and 0.29.5) although each added a public API and visibly changed behaviour; they should have been minors. Released changelogs are not rewritten, so this entry records it.
