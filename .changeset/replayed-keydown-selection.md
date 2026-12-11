---
'@cadenway/ui': patch
---

Keys replayed by Angular event replay (pressed before the app hydrated) now take effect in the bricks that select or track the item the key reaches. These bricks called `preventDefault()` before updating their state, and `preventDefault()` throws on a replayed event, so the focus moved but the state change was lost and an error was logged:

- `cw-toggle-group` in single choice: the reached item is selected and `value` changes.
- `cw-radio-group`: the reached option is selected (the key did nothing at all before).
- `cw-item-group`, `cw-command`, the data table bulk bar and `cw-timeline` rows now track the reached item. An inline `cw-menu` closes its open submenu. Message actions release their key manager.

Every list navigation handler now cancels the key after its state change, through one shared rule that skips the cancellation on a replayed event (`event.eventPhase === EventPhase.REPLAY`). This covers `cw-tabs-list` (fixed the same way in the previous release), `cw-accordion`, `cw-stepper` and `cw-toolbar`, which no longer log the error on a replayed key.
