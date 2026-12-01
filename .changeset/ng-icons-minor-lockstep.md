---
'@cadenway/icons': patch
'@cadenway/ui': patch
---

Keep the @ng-icons icon sets on the minor of the @ng-icons/core the application installs.

An @ng-icons icon set requires the core of its own minor (`@ng-icons/phosphor-icons@36.2.0` wants
`@ng-icons/core@^36.2.0`). The caret ranges let a fresh install take a newer icon set than the
application's core, an unmet peer. `@cadenway/icons` now depends on `@ng-icons/flag-icons`,
`@ng-icons/phosphor-icons` and `@ng-icons/svgl` `~36.1.0`, and `@cadenway/ui` on
`@ng-icons/phosphor-icons` `~36.1.0`. Their `@ng-icons/core` peer becomes `^36.1.0`, the floor the
36.1 icon sets already required (the webapp and the public site declare `^36.1.0`).
