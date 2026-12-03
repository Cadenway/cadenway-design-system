---
'@cadenway/ui': minor
---

`kbd[cwKbd]`: the `inverse` variant now draws exactly the key of the mockup's primary button (`bg-background/15 text-background`, no border, four-pixel radius) in both themes, at every size, instead of switching to the secondary surface in dark. A key placed inside a solid `cwButton` (`default` or `destructive`) takes that inverse look by itself, whatever its variant, so a `cw-shortcut` in a primary button no longer shows dark blocks on the light button and consumers change nothing; the destructive button, a soft garnet tint in dark, tints its keys with its own ink. `cwButton` is now a `group/button` for that purpose. The tooltip bubble keeps its dark `secondary` keys.
