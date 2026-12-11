---
'@cadenway/ui': patch
---

`cw-tabs-list`: an arrow, Home or End key replayed by Angular event replay (pressed before the app hydrated) now selects the tab it reaches under automatic activation. The list called `preventDefault()` first, which throws on a replayed event, so the replayed key moved the focus but never selected the tab and logged an error. The tab is now activated first, and `preventDefault()` is skipped on a replayed event (`event.eventPhase === EventPhase.REPLAY`), where cancelling has no effect anyway.
