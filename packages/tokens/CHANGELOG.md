# @cadenway/tokens

## 0.7.0

### Minor Changes

- 4cad971: Carry the mockup's Linear-like surfaces into the tokens and the bricks.
  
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

## 0.6.0

### Minor Changes

- 9a75ae9: `theme.css` turns the default cross-fade of the root view transition snapshots off while the root
  carries `data-cw-theme-transition`, the attribute `cwThemeTransition` from `@cadenway/ui/core` sets
  during a light and dark switch, so the old theme stays opaque behind the growing circle. View
  transitions without that attribute, such as the router's, keep their own animation.

## 0.5.0

### Minor Changes

- dba0496: The global reduced-motion rule also applies when the root carries `data-reduced-motion`, the
  application's own choice that `@cadenway/ui` already reads: animations and transitions shorten to
  0.01 ms as under `prefers-reduced-motion: reduce`. Under both, animation and transition delays drop
  to zero, so staggered menu and list items show at once instead of staying hidden for their delay,
  and delayed status and priority layers no longer show the previous state.

### Patch Changes

- 3b45797: The `data-reduced-motion` rule also applies to the root element itself, as the
  `prefers-reduced-motion` rule does, so a smooth `scroll-behavior` on `html` turns instant too.

## 0.4.0

### Minor Changes

- 50e99c6: Animate expanded and collapsed groups and nested rows in DataTable, including virtual tables. The
  grid updates its accessible rows immediately and respects reduced motion. Grouped tables recognize
  numeric row depths. An optional accessor supports custom row shapes and ungrouped hierarchies.

## 0.3.1

### Patch Changes

- a59b292: Keep overlay panel shadows visible while `animate-menu-in` and `animate-menu-out` play. The open
  state of the reveal mask now reaches 40 px outside the panel instead of stopping at its border, so
  the `shadow-md` of Select, Combobox, Menu, context menu, Popover, Autocomplete, Date Picker, Icon
  Picker and the block editor menus grows with the panel instead of appearing at once when the
  entrance ends. Timings, easing, the reveal corner and reduced motion are unchanged.

## 0.3.0

### Minor Changes

- 4293e2b: Align a second batch of bricks with the mockup (`App.dc.html`, `Compte.dc.html`,
  `Organisation.dc.html`).
  
  `@cadenway/tokens`: new `animate-menu-item` and `animate-menu-item-up` animations (the mockup's
  menu item entrance: 420 ms on the spring easing, out of a 3 px blur and a 6 px slide).
  
  `@cadenway/ui`, new inputs and variants (existing visuals unchanged unless listed below):
  
  - `cw-popover`: `width` (`'fixed'` default, `'content'`: follows the content from the width of its
    `size`, both bounds kept within the viewport less 16 px). New type `CwPopoverWidth`.
  - `cw-menu`: `sideOffset` (px, 4 by default) and `minWidth` (`'32'` default to `'72'`, Tailwind
    spacing steps, kept within the viewport less 16 px, none in a phone sheet). New type
    `CwMenuMinWidth`.
  - `cw-toggle-group`: `size="xs"` (28 px chip, 12 px text, 14 px icons, 6 px gap) and
    `variant="swatch"` (32 px color circles ringed in violet when chosen, wrapping 8 px apart).
  - `cw-progress`: `variant="primary"` (violet bar). `cw-stepper`: `tone` (`'default'` ink,
    `'primary'` violet segments). New type `CwStepperTone`.
  - `cw-dialog`: sizes `2xl` (1024 px) and `tall` (1024 px, 88 % of the viewport high), `placement`
    (`'center'` default, `'top'`: pinned 8vh from the top from 768 px, at most 16 px above the bottom
    edge with the body scrolling between header and footer, following the breakpoint and size or
    placement changes while open; `tall`, `full` and `screen` stay centered), `padding` (`'none'` leaves the
    body unpadded); `cw-dialog-header` `variant="bar"` (a wrapping row over a rule, 16 px title).
    New types `CwDialogPlacement`, `CwDialogPadding`, `CwDialogHeaderVariant`.
  - `cw-command-dialog`: `fieldEnd` (an `ng-template` drawn at the end of the field row), and
    `clearOnEscape` (`true` default; `false` closes on the first Escape).
  - `cw-calendar-view`: `variant="outlined"` (the mockup's month: days of 96 px, growing 30 px a line beyond two `maxPerDay`, other months on
    `bg-muted`, today's number alone in a filled circle, the first of a month with its short month name beside the
    circle, bordered chips, 24 px « + »), `toolbar="title"` (the month as
    an `h2`, « Aujourd'hui » and 28 px arrows grouped at the end) and `viewToggle` (`true` default).
    New label `navigation`, new types `CwCalendarViewVariant`, `CwCalendarViewToolbar`.
  - `cw-meter`: `marker` (an alert mark at a value, decorative).
  - `cw-toolbar`: `wrap` (controls, and the controls of a group wider than the bar, wrap onto new
    rows instead of moving into « Plus »).
  - `cw-data-table`: `editOn` (`'dblclick'` default, `'click'`). New type `CwDataTableEditTrigger`.
  - `cwSidebarItem`: `activeIcon` (`null` keeps `icon`, a name replaces the Fill weight).
  - `cwTab`: `countLabel` (spoken form of `count`).
  
  Visible changes for every consumer (mockup rules: selected is violet, check on the right):
  
  - `cw-menu`: a ticked `cwMenuItemCheckbox` shows its check on the right after the label (no more
    16 px slot on the left, `pl-8` removed); `cw-menu-label inset` now aligns with icon-led items.
    Menu items enter with `animate-menu-item` (`-up` in a menu opened upwards), 80 ms then +35 ms.
  - `cw-toggle-group variant="outline"`: a selected item is violet (`border-primary/50 bg-primary/5`,
    icon `text-primary`) instead of `bg-selected`.
  - `cw-radio-group-item variant="card"`: a checked card is violet (`border-primary/50 bg-primary/5`,
    `bg-primary/10` on hover) instead of grey.
  - `button[cwButton] variant="outline"` with `aria-pressed="true"` turns violet
    (`border-primary/50 bg-primary/10 text-primary`).
  - `cw-sidebar-space` in the icon rail: the space holding the current page takes the violet tint
    (`bg-primary/5`) instead of `bg-selected`. A current `cwSidebarItem` whose Fill twin is not
    registered, without an icon loader, keeps its Bold icon instead of drawing a blank one; its count is read inside the label
    text (« Boîte de réception, 3 non lus »).
  - `cwButton size="lg"`: `gap-1.5 px-3` (`px-2.5` with an icon) instead of `gap-2 px-4`;
    `input[cwInput] size="lg"`: `px-2.5` instead of `px-3`.
  - `cw-data-table`: the selection column is 40 px wide (was 36 px).
  - `cw-activity-feed`: an entry row hovers in `bg-muted` instead of `bg-accent`.
  - `cw-kanban`: given a height, the board and its column tracks fill it (`min-h-0 flex-1`).
  - `cw-calendar-view`: a day's « + » is named with its weekday (« Créer une tâche le mardi 3
    novembre »). With `maxPerDay` above 2, the default month days grow 22 px a line beyond their
    76 px (the outlined ones 30 px beyond 96 px), so no item is clipped and « +n autres » stays
    reachable.
  - Consumer layout classes now win over brick defaults, which sit behind `[:where(&)]:`: the gap of
    `fieldset[cwFieldSet]`; the margin, size and weight of `legend[cwFieldLegend]`; the gap and padding
    of `cw-card` and `cw-empty`; the `mb-1` of `cw-empty-media`; the full width of `cw-alert`; the gap
    of a spaced `cw-toggle-group`; the side padding of a scrollable `cw-dialog-footer`. A consumer
    class that used to lose against these defaults now applies.

## 0.2.0

### Minor Changes

- 1f32819: Fill the tokens from the Design System artifact (tokens.json v17): colors in light and dark with
  the semantic layer, the mockup's eight extra hues, the text scale, radii, self-hosted Inter and
  Geist Mono, and the Tailwind 4 theme (colors, shadows, easings, animations, base layer, reduced
  motion).

## 0.1.1

### Patch Changes

- c1141b2: Declare the third-party dependencies the bricks are built on. `@cadenway/ui` now requires `@angular/cdk`, `@angular/aria`, `@angular/forms` and `@ng-icons/core` as peer dependencies, and depends on Tiptap (`@tiptap/core`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-list`, `@tiptap/extensions`, `@tiptap/suggestion`, `@tiptap/markdown`), `@floating-ui/dom` and `marked` for the future `cw-block-editor` and `cw-markdown` bricks. `@cadenway/icons` depends on `@ng-icons/svgl` and `@ng-icons/flag-icons` for logos and flags. `@cadenway/tokens` takes the Inter and Geist Mono variable fonts from Fontsource as development dependencies; what it publishes is unchanged.

## 0.1.0

### Minor Changes

- 85a4d03: Bootstrap the three packages: `@cadenway/tokens` ships the structure of `tokens.css` and `theme.css` without values yet, `@cadenway/icons` exports `provideCadenwayIcons()`, and `@cadenway/ui` is an Angular library whose public API is still empty.
