---
'@cadenway/ui': minor
---

`cw-markdown` gains an opt-in `interactiveTasks` input that enables its task checkboxes, and a `taskToggle` output (`CwMarkdownTaskToggle`: `source`, `index`, `checked`) carrying the source with only that task's marker flipped. The brick never changes its own `source`; without the input, task boxes stay disabled as before. A bulleted or numbered list that mixes tasks and plain items now shows a box on each task item (it showed none), next to its bullet or number.
