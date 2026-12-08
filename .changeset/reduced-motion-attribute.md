---
'@cadenway/tokens': minor
---

The global reduced-motion rule also applies when the root carries `data-reduced-motion`, the
application's own choice that `@cadenway/ui` already reads: animations and transitions shorten to
0.01 ms as under `prefers-reduced-motion: reduce`. Under both, animation and transition delays drop
to zero, so staggered menu and list items show at once instead of staying hidden for their delay,
and delayed status and priority layers no longer show the previous state.
