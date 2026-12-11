---
'@cadenway/ui': patch
---

Make the closed sections of `cw-accordion` searchable, like a native `<details>`. A closed panel
now carries `hidden="until-found"` instead of `inert`, in the server render too: find in page and
text fragment links (`#:~:text=`) reach its text, and a match opens its section through the
accordion's model, so `valueChange` fires and single mode closes the other section. The matched
section opens without its transition, so the browser scrolls to the final position; it folds as
before when it closes. A closed panel stays out of the tab order and the accessibility tree.

- A section the browser revealed before hydration opens as the page hydrates.
- A panel is `inert` while it folds away, then hidden until found.
- A disabled section stays `inert` while closed, so its text cannot be found.
- Browsers without `hidden="until-found"` (no `onbeforematch`) keep the previous behaviour: closed
  panels are `inert`.
