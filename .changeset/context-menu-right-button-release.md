---
'@cadenway/ui': patch
---

A context menu opened with a right click stays open when the button is released. Where the browser fires `contextmenu` on the press (Chromium and Firefox on Linux and macOS), the `auxclick` of the same click reached the menu after it opened and closed it at once. The release of the secondary button no longer closes a menu by itself; a right click elsewhere still closes it through its `contextmenu` event, and a middle click outside still closes it.
