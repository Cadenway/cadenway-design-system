---
'@cadenway/ui': minor
---

`cw-attachment` gains `uploadedBy` and `uploadedAt` (a `Date` worded in the provided locale, or a worded string): a card or thumbnail then reads « size · uploader · time » instead of « size · type ». The attachment entry adds `cw-attachment-viewer`, a dark full-screen viewer over the CDK Dialog with `open` and `index` models, `items` (`CwAttachmentViewerItem`), previous and next buttons and arrow keys, Escape, focus return and the `download` and `closed` outputs; its French texts are new `CW_ATTACHMENT_LABELS` keys.
