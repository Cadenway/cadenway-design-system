---
'@cadenway/tokens': minor
'@cadenway/ui': minor
---

Carry the mockup's Linear-like surfaces into the tokens and the bricks.

`@cadenway/tokens`:

- Cool neutrals on a single hue (about 264.5 in OKLCH) and a darker dark theme. Light: `canvas` `#eceef1`, `surface-muted` `#f3f4f6`, `stone` `#dcdfe5`, veils and rules on `#121721` (`hover` `#1217210a`, `selected` `#12172117`, `line` `#1217210d`, `line-strong` `#1217211a`, `line-control` `#12172136`, `track` `#1217212d`, shadows `#12172114` and `#1217210d`), `ink` `#16181d`, `ink-muted` `#5e636c` (one step darker than the mockup's `#5f646d`, which reaches only 4.45:1 on `stone`). Dark: `canvas` `#08090b`, `surface` `#0e0f11`, `surface-muted` `#17181a`, `surface-overlay` `#131416`, `stone` `#222428`, veils and rules on `#e9ecf2` (`hover` `0b`, `selected` `17`, `line` `0e`, `line-strong` `1a`, `line-control` `2c`, `track` `27`), `ink` `#f3f4f6`, `ink-muted` `#8b8f98`.
- New primary: `amethyste` and `focus` `#6857e0` in light, `#9a8ffb` in dark.
- New `balise-text` token (`#8f6200` light, `#ffd466` dark) and its `text-balise-text` / `bg-balise-text` utilities.

`@cadenway/ui` (visible changes, no API change):

- Hover is the translucent `accent` veil, never `bg-muted`: `cw-activity-feed` rows and `cw-split-button` halves.
- Selected, current and pressed states take the `selected` veil in the text color instead of a violet tint: an outline `cwButton` with `aria-pressed="true"` (`border-line-control`), a selected outline `cw-toggle-group` item (`border-line-control`, its icon still `primary`), the current `cwSidebarItem`, a rail `cw-sidebar-space` holding the current page, and a current or expanded `cwAppRailItem`. A checked `cw-radio-group-item variant="card"` is outlined in `primary` without a fill; an accepted `cw-dropzone` drag adds a `primary` outline to its `selected` veil.
- The `destructive` `cwButton` stays solid in the dark theme (no soft garnet tint), and a `cwKbd` inside it follows. A `destructive` `cw-alert` is neutral, `bg-muted` with the regular border and text, only its icon red.
- 1 px dividers are borders on a zero-size box (`h-0 border-t`, `w-0 border-l`), which no longer render 2 px at fractional zoom: `cw-separator`, the menu, command, select, item, field, toolbar and app rail separators, the sidebar group and property group rules, the data table bulk bar, the page header tabs, the calendar day and the activity feed thread.
- `cw-kanban`: columns, their skeleton and the swimlane tracks sit on `muted` (was `canvas`), a drop target layers `selected` over it, and cards use `surface-muted` in the dark theme so they lift over the columns.
- `cw-timeline`: week and month lines at `border-border/60`, day lines at `border-border/30` on the day scale, weekends `bg-muted/50`.
- `cw-heat-grid`: the current column takes the `accent` veil (was `bg-muted/60`).
- `cw-priority-icon` sits 1 px higher to meet the cap height of its word; `cw-priority-badge` writes `urgente` in the text color like the other levels.
- `cw-toggle-group variant="segmented"`: the dark track keeps `muted` (no `canvas` fill).
- `cw-attachment-viewer`: the scrim is the dark `canvas` at 90 % (`#08090b`) instead of black; the command palette backdrop is the modal scrim, `bg-black/30` (`/60` in dark).
