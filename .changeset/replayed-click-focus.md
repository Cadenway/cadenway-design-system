---
'@cadenway/ui': patch
---

Give the focus to the item of a click replayed after hydration in tabs, toggle groups and radio
groups. A key pressed before hydration and replayed first could move the focus to another item,
and the click replayed after it only changed the value: the clicked item was selected while another
one kept the focus and the Tab stop. A replayed click now focuses its item while the focus is on
one of the group's items, so the selection, the focus and the Tab stop agree. A focus on another
control or the page stays where it is, and in a toggle group the clicked item still becomes the Tab
stop. In tabs, a replayed click that hides the panel holding the focus hands the focus to the panel
it shows, as a replayed key does.
