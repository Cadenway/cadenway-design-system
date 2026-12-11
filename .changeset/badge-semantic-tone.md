---
'@cadenway/ui': minor
---

`cwBadge` gains three inputs for badges that report a state, such as the goal health pills of the mockup (`App.dc.html`, goals). Existing variants, sizes and defaults are unchanged.

- `tone`: `success`, `warning` or `error` (new `CwBadgeTone` type), default `null`. A tone replaces the variant's colours with a soft tinted background and a text that keeps WCAG AA contrast in both themes: `success` is `jade-text` on `jade-soft`, `error` is `grenat-text` on `grenat-soft`, `warning` is ink on an opaque mix of 10 % `balise` into `surface` (16.7:1 light, 13.1:1 dark; balise has no text token and fails as text). Every tone background is opaque, so the contrast holds on any surface. The variant's non-colour styling stays: a toned `link` badge keeps its underline. On a link or a button, a toned badge shows hover with a border in the tone's hue (`jade`, `balise`, `grenat`) instead of the veil, which would dim the success text below 4.5:1; the text keeps its rest contrast on hover. The host carries `data-tone`.
- `dot`: a 6 px decorative dot before the label, in the tone's vivid hue (`jade`, `balise`, `grenat`) or the text colour without a tone; hidden from assistive technologies.
- `shape`: `default` or `pill` (new `CwBadgeShape` type), default `default`. `pill` rounds the ends fully, for health pills and counters, instead of a consumer `rounded-full` class. The host carries `data-shape`.

Consumers that drew toned pills with colour overrides (`bg-jade/10 text-jade-text`, `rounded-full!`) can use these inputs instead.
