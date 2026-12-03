---
'@cadenway/ui': minor
---

`input[cwAutocomplete]`: three opt-in inputs, the default behaviour unchanged. `cwAutocompleteOpenOnFocus` opens the panel with the empty query (every suggestion) when an empty field receives the focus, a click or an arrow key, and keeps it open once the field is cleared; after Escape it stays closed until the next focus, click or arrow. `cwAutocompleteMinLength` is the minimum query length under a name Angular Signal Forms accepts next to `[formField]` (a `minLength` there fails with NG8022); it wins over `minLength` when set and accepts 0. `cwAutocompleteOrigin` (an element, its `ElementRef` or a `CdkOverlayOrigin`-like ref, new type `CwAutocompleteOrigin`) anchors the panel to a wrapper such as an input group, which it aligns to and is at least as wide as. Fields sharing one panel now each report their own `aria-expanded` and keys, and a panel reopened during its exit animation for another field or origin is re-anchored to it.
