---
'@cadenway/tokens': patch
---

Keep overlay panel shadows visible while `animate-menu-in` and `animate-menu-out` play. The open
state of the reveal mask now reaches 2.5rem outside the panel instead of stopping at its border, so
the `shadow-md` of Select, Combobox, Menu, context menu, Popover, Autocomplete, Date Picker, Icon
Picker and the block editor menus grows with the panel instead of appearing at once when the
entrance ends. Timings, easing, the reveal corner and reduced motion are unchanged.
