---
'@cadenway/tokens': minor
---

`theme.css` turns the default cross-fade of the root view transition snapshots off while the root
carries `data-cw-theme-transition`, the attribute `cwThemeTransition` from `@cadenway/ui/core` sets
during a light and dark switch, so the old theme stays opaque behind the growing circle. View
transitions without that attribute, such as the router's, keep their own animation.
