---
'@cadenway/ui': patch
---

Chain the key presses that incremental hydration queues on a dehydrated `@defer` block. Angular
hands them to the listeners after their dispatch ended, so their phase reads `Event.NONE`, not
`EventPhase.REPLAY`. Tabs, toggle groups and radio groups treated them as live, so two arrows
pressed on the same prerendered item both started from that item. They now apply one after the
other. A key still starts from the item it was pressed on when the focus moved before hydration.
A click in the group, or the focus landing on another item, ends the chain.
