---
'@cadenway/ui': patch
---

Draw feedback and error icons in the outline (bold) weight instead of the filled one: the tone icons of `cw-alert`, `cw-banner`, the toasts, `cw-message`, `cw-message-note` and `cw-bubble`, and the error icons of `cw-field-error`, `cw-inline-edit`, `cw-property`, the time entry form, `cw-questionnaire-question`, `cw-comment-composer`, `cw-code-block`, `cw-attachment`, `cw-dropzone`, the kanban column limit notice and the relation warning. Status indicators (meter, heat grid, timeline, upload done check, reactions) keep their filled icons. A `cw-alert-dialog-media` icon is chosen by the consumer; its docs now suggest `phosphorWarningCircleBold`.
