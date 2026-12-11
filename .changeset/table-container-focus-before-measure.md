---
'@cadenway/ui': patch
---

`cw-table-container` is now keyboard-focusable (`tabindex="0"`) until it has been measured: in server-rendered or prerendered markup, before hydration and before the first browser render. A keyboard user can therefore scroll an overflowing table without JavaScript or before hydration, including in Safari, which does not make scroll containers focusable on its own. The first measurement in the browser removes the tab stop when the table fits, as before, and keeps it while the table overflows.
