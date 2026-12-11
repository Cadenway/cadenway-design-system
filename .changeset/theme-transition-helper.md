---
'@cadenway/ui': minor
---

Add `cwThemeTransition` to `@cadenway/ui/core`, the light and dark switch animation of the mockup
as a reusable function. `cwThemeTransition(document, change, { origin, reducedMotion })` runs
`change` inside a View Transition and reveals the new theme by a circle that grows from `origin`
(viewport pixels; the bottom center by default) while an 8 px blur clears, in 700 ms. It runs
`change` at once, without animation, when View Transitions are missing (older browsers, server
rendering), when `reducedMotion` is true, or under `prefers-reduced-motion: reduce` or
`data-reduced-motion`. It returns a promise that settles once `change` has run. Import
`@cadenway/tokens/theme.css` 0.6.0 or later, which carries the matching view transition rules.
