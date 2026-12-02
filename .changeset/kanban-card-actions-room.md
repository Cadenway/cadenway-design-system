---
'@cadenway/ui': patch
---

`cw-kanban`: the card actions slot (`ng-template[cwKanbanCardActions]`) no longer covers the card's content. A card with the slot keeps room for one `icon-xs` button (24 px) on the whole right side of its content, in both densities and whatever the card template's markup (an element, text, an empty or short first row), at rest too so nothing moves when the button shows on hover. The button is centred on the first row of a detailed card and on the line of a compact one, and no longer paints a `bg-card` patch over the hover and selected veils. The lifted preview keeps the same room, so the fields do not move when a card is dragged.
