---
'@cadenway/ui': patch
---

Chain the key presses that incremental hydration queues on a dehydrated `@defer` block. Angular
hands them to the listeners after their dispatch ended, so their phase reads `Event.NONE`, not
`EventPhase.REPLAY`: tabs, toggle groups and radio groups treated them as live, and two arrows
pressed on the same prerendered item both started from it. They now apply one after the other,
still starting from the item they were pressed on when the focus moved before hydration.
