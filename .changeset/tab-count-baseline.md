---
'@cadenway/ui': patch
---

`cwTab`: in a `segmented` list, the counter now sits on its label's baseline (« Tous 1 », « En ligne 1 ») instead of being centred about 1 px above it. The bare number keeps the tab's font in its box, so its line is the label's line; leading icons and presence dots stay centred, and the `bar` and vertical pills are unchanged. Consumers need no change.
