---
'@cadenway/ui': patch
---

Make the closed sections of `cw-accordion` searchable, like a native `<details>`. A closed panel
now carries `hidden="until-found"` instead of `inert`, in the server render too: find in page and
text fragment links (`#:~:text=`) reach its text. On a match the browser removes `hidden` and the
panel is laid out open at once by its styles, before the browser scrolls to the match and before
Angular renders. The section then opens through the accordion's model, so `valueChange` fires and
single mode closes the other section. It folds as before when it closes. A closed panel stays out
of the tab order and the accessibility tree.

- A section the browser revealed before hydration stays open and opens in the model as the page
  hydrates.
- A panel is `inert` while it folds away, then hidden until found.
- When a `valueChange` subscriber puts the previous value back (a controlled selection), the matched
  panel is hidden until found again rather than left revealed under a closed trigger.
- A disabled section stays `inert` while closed, so its text cannot be found.
- The panel sets no display of its own while `hidden`, so a browser without `hidden="until-found"`
  hides the server-rendered panel with its own `[hidden]` style until hydration. Once hydrated,
  such a browser (no `onbeforematch`) keeps the previous behaviour: closed panels are `inert`.
