---
'@cadenway/ui': patch
---

`cw-autocomplete`: the Loading and NoSuggestion stories look for the panel's text inside the story, not the whole page, where the polite live announcement repeats it; their interaction tests no longer fail when the announcement lands before the panel has faded in. No change to the component.
