---
'@cadenway/ui': minor
---

Add `cwThemeTransition` to `@cadenway/ui/core`, the light and dark switch animation of the mockup
as a reusable function. `cwThemeTransition(document, change, { origin, reducedMotion })` runs
`change` inside a View Transition and reveals the new theme by a circle that grows from `origin`
(viewport pixels; the bottom center by default) while an 8 px blur clears, in 700 ms. It runs
`change` at once, without animation, when View Transitions are missing (older browsers, server
rendering), when `reducedMotion` is true, or under `prefers-reduced-motion: reduce` or
`data-reduced-motion`. `change` applies its effect synchronously and may return a promise only to
say when the new theme is rendered; the reveal waits for it before it captures the new view (an
Angular change that sets a signal resolves it after the next render). Changes start once each, in
call order, the next as soon as the previous one's synchronous part has returned, and only the
latest one animates; a call made during a change's synchronous part is rejected at once with an
`Error`. It returns a promise that settles once its own `change` and its promise have. Import
`@cadenway/tokens/theme.css` 0.6.0 or later, which carries the matching view transition rules.
