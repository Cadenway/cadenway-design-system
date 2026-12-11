---
'@cadenway/ui': minor
---

Add `cwThemeTransition` to `@cadenway/ui/core`, the light and dark switch animation of the mockup
as a reusable function. `cwThemeTransition(document, change, { origin, reducedMotion })` runs
`change` inside a View Transition and reveals the new theme by a circle that grows from `origin`
(viewport pixels; the bottom center by default) while an 8 px blur clears, in 700 ms. It runs
`change` at once, without animation, when View Transitions are missing (older browsers, server
rendering), when `reducedMotion` is true, or under `prefers-reduced-motion: reduce` or
`data-reduced-motion`. `change` may return a promise, which the reveal waits for before it
captures the new view (an Angular change driven by a signal resolves it after the next render).
Calls run their changes once each, in call order, and only the latest one animates; a call made
from inside a change is rejected at once with an `Error`, so a change applies its theme itself. It
returns a promise that settles once its own `change` has run. Import
`@cadenway/tokens/theme.css` 0.6.0 or later, which carries the matching view transition rules.
