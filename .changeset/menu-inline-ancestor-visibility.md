---
'@cadenway/ui': patch
---

An inline menu closes its open submenu when a class, style or `hidden` change on the `cw-menu` host or on an ancestor hides the submenu's trigger.

- While an inline menu has an open submenu, it watches the `hidden`, `class`, `style` and `open` attributes (a closed `<details>` hides its content) of its panel's ancestors and runs the same hidden-item check as for changes inside the panel: the submenu closes and the focus goes to a visible item of the menu. The watch lives only while the submenu is open.
