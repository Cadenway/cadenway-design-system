---
'@cadenway/ui': minor
---

Toast: every toast now draws an outline icon. The neutral tone (`show`) gets a muted
`phosphorCheckCircleBold`, and a new optional `icon` option (on `CwToastOptions`, `CwToastChanges`
and `CwToast`) names a registered `ng-icon` drawn instead of the tone's icon, in the tone's color,
for example `toasts.show('Task deleted', { icon: 'phosphorTrashBold', undo })`. The loading tone
keeps its spinner. An `update` with a new tone and no icon returns to that tone's icon. The consumer
registers the icons it names, for example with `provideCadenwayIcons()` of `@cadenway/icons`.

Toast, alert and banner: the tone icons now show their tone color (jade, primary, balise,
destructive, muted). The `ng-icon` host style reset the color class set on the icon to the text
color; the color now sits on a span around the icon.
