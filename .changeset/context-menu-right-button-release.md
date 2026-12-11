---
'@cadenway/ui': patch
---

A context menu opened with a right click stays open when the button is released. Where the browser fires `contextmenu` on the press (Chromium and Firefox on Linux and macOS), the `auxclick` of the same click reached the menu, and any popover or dialog below it, after the menu opened and closed them at once. The context menu trigger now stops that one release at the document, before the outside-click listeners of the overlays; it lets the release through when the menu was opened without a right click, once another press of the same kind of pointer starts (a touch or a pen in between changes nothing), and once the trigger is destroyed, including from its own `opened` output. A right click elsewhere still closes the menu through its `contextmenu` event, and a middle click outside still closes it.
