---
'@cadenway/ui': patch
---

`cw-status-icon` and `cw-priority-icon` no longer throw when destroyed where the window has no animation frames, such as a server render: they cancel a frame only when they scheduled one. An Angular dev server rendering these icons no longer stops on `view?.cancelAnimationFrame is not a function` when the application is destroyed after a request.
