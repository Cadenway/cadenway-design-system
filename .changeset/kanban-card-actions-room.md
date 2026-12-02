---
'@cadenway/ui': patch
---

`cw-kanban`: the card actions slot (`ng-template[cwKanbanCardActions]`) no longer covers the card's content. A card with the slot keeps room for one `icon-xs` button (24 px) at the end of its first row in detailed density (the template's first element; a template that starts with text keeps it on the card's whole right side), and at the end of its line in compact density, at rest too so nothing moves when the button shows on hover; the button is centred on that row and no longer paints a `bg-card` patch over the hover and selected veils. The lifted preview keeps the same room, so the fields do not move when a card is dragged.
