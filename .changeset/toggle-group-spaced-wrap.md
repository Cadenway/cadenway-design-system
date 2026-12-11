---
'@cadenway/ui': patch
---

`cw-toggle-group`: a spaced horizontal group (`spacing` above 0, not `swatch` or `segmented`) now wraps its items onto further lines when its column is too narrow, instead of overflowing it. Spaced items are independent chips, as the mockup's activity type chips (`App.dc.html`), so a consumer no longer needs `class="flex-wrap"` on the host. The group still shrinks to its items when they fit (`w-fit`). Joined groups (`spacing` 0), vertical groups, swatches and the segmented switch are unchanged.

`cw-toggle-group` items and `button[cwToggle]` now show their on (pressed) state in Windows forced-colors mode, where the browser replaced the veil and tint that marked it and the on item looked like the others: the on item's border turns `Highlight`. `default` items gain a transparent border in forced-colors mode only, so the regular layout does not change. Swatches, whose chosen ring is a box shadow that forced-colors mode removes, are not covered by this change.
