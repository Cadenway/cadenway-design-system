# @cadenway/ui

## 0.35.1

### Patch Changes

- 8cbae6f: Use outline icons for meter feedback, upload completion, workload warnings, timeline milestones and time tracker controls.

## 0.35.0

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

## 0.34.0

### Minor Changes

- e23dd19: Add the `tile` variant to `cw-toggle-group`: `rounded-xl` choice tiles 76 px high at least that stack their content (a sample over a label), in equal columns of 88 px at least, 8 px apart, that fill the group's width and wrap onto more rows when it is narrow; a long label wraps inside its tile. A chosen tile is `border-primary`, ringed in violet over a `primary/6` fill; the keyboard and the selection are those of every variant.
  
  `CwToggleGroupVariant` gains `'tile'`; an exhaustive `Record<CwToggleGroupVariant, …>` must add it.

## 0.33.4

### Patch Changes

- 4f91ffa: Document that `cwThemeTransition` blocks pointer input to the page for the 700 ms of the reveal: the root is captured, and the browser takes it out of hit-testing.

## 0.33.3

### Patch Changes

- 8aecab9: Raise the contrast of `cw-switch` off to WCAG 1.4.11 (non-text contrast, 3:1). The unchecked track
  was `line-control`, about 1.55:1 against the surface and against the thumb. It is now translucent
  ink, 50 % in the light theme and 40 % in the dark one: at least 3.3:1 for the track against the
  background, card, popover, canvas and muted surfaces, and for the thumb against the track, in both
  themes. The checked state is unchanged, and `line-control` still draws the checkbox and radio
  borders.

## 0.33.2

### Patch Changes

- d7df752: Keep `cw-accordion` closed panels `inert`, never `hidden="until-found"`, in WebKit before Safari 27,
  and stop rendering `hidden="until-found"` on the server. In Safari 26.x, VoiceOver cannot navigate
  into a panel once script removes its `hidden="until-found"` (WebKit bug 310623, fixed in Safari
  27.0), so an opened answer could be announced as expanded but stay unreachable. Hydration removing
  a server-rendered `hidden="until-found"` takes that same path.
  
  - The server render of a closed panel is `inert` and folded again, as before searchable panels
    shipped. In the browser, closed panels switch to `hidden="until-found"` on the first client
    render, without a transition or a layout shift, where the browser supports it and is not an
    affected WebKit.
  - Trade-off: a find in page or text fragment link resolved on a prerendered page before hydration
    no longer reaches closed panels; once hydrated it does. Render the section open on the server
    where prerendered text must be searchable.
  - The check runs in the browser only. The engine is WebKit when the user agent names `AppleWebKit`
    without `Chrome/`, and the version is Safari's `Version/` token. A WebKit browser without that
    token (Chrome, Firefox or Edge on iOS, in-app web views) counts as affected, since iOS freezes its
    OS version in the user agent. Safari 27, Chromium browsers and Firefox keep searchable panels.

## 0.33.1

### Patch Changes

- 13afd53: Make the closed sections of `cw-accordion` searchable, like a native `<details>`. A closed panel
  now carries `hidden="until-found"` instead of `inert`, in the server render too: find in page and
  text fragment links (`#:~:text=`) reach its text. On a match the browser removes `hidden` and the
  panel is laid out open at once by its styles, before the browser scrolls to the match and before
  Angular renders. The section then opens through the accordion's model, so `valueChange` fires and
  single mode closes the other section. It folds as before when it closes. A closed panel stays out
  of the tab order and the accessibility tree.
  
  - A section the browser revealed before hydration stays open and opens in the model as the page
    hydrates.
  - A panel is `inert` while it folds away, then hidden until found.
  - When a `valueChange` subscriber puts the previous value back (a controlled selection), the matched
    panel is hidden until found again rather than left revealed under a closed trigger.
  - A disabled section stays `inert` while closed, so its text cannot be found.
  - The panel sets no display of its own while `hidden`, so a browser without `hidden="until-found"`
    hides the server-rendered panel with its own `[hidden]` style until hydration. Once hydrated,
    such a browser (no `onbeforematch`) keeps the previous behaviour: closed panels are `inert`.
- c7a26aa: A context menu opened with a right click stays open when the button is released. Where the browser fires `contextmenu` on the press (Chromium and Firefox on Linux and macOS), the `auxclick` of the same click reached the menu, and any popover or dialog below it, after the menu opened and closed them at once. `cw-menu` now stops that one release at the document, before the outside-click listeners of the overlays, for every right-click entry point: the context menu trigger, the row menu of the data table, the card and column menus of the board and the day menu of the calendar view pass their `contextmenu` event in the new `event` open option. The release goes through when the menu was opened without a right click, once the pointer that opened the menu presses again (another pointer in between, even a second pen, changes nothing), when it comes from another pointer, told by its kind and its `pointerId` (attributed by its `pointerup` when `auxclick` does not say; a `contextmenu` that names no pointer is taken for a mouse's, so a pen or a touch releasing first still clicks outside), and once the menu closes or is destroyed, including by a `closed` handler while the menu opens again. A right click elsewhere still closes the menu through its `contextmenu` event, and a middle click outside still closes it. A menu that a `closed` handler destroyed while it opened again stays closed (`isOpen()` reads `false` after `open()`), and the context menu trigger and the data table then no longer mark it open or subscribe to it.

## 0.33.0

### Minor Changes

- 9a75ae9: Add `cwThemeTransition` to `@cadenway/ui/core`, the light and dark switch animation of the mockup
  as a reusable function. `cwThemeTransition(document, change, { origin, reducedMotion })` runs
  `change` inside a View Transition and reveals the new theme by a circle that grows from `origin`
  (viewport pixels; the bottom center by default) while an 8 px blur clears, in 700 ms. It runs
  `change` at once, without animation, when View Transitions are missing (older browsers, server
  rendering), when `reducedMotion` is true, or under `prefers-reduced-motion: reduce` or
  `data-reduced-motion`. `change` applies its effect synchronously and may return a promise only to
  say when the new theme is rendered; the reveal waits for it before it captures the new view (an
  Angular change that sets a signal resolves it after the next render). Changes start once each, in
  call order, the next as soon as the previous one's synchronous part has returned, and only the
  latest one animates; a call made during a change's synchronous part is rejected at once with an
  `Error`. It returns a promise that settles once its own `change` and its promise have. Import
  `@cadenway/tokens/theme.css` 0.6.0 or later, which carries the matching view transition rules.

## 0.32.4

### Patch Changes

- d7c3354: Give the focus to the item of a click replayed after hydration in tabs, toggle groups and radio
  groups. A key pressed before hydration and replayed first could move the focus to another item,
  and the click replayed after it only changed the value: the clicked item was selected while another
  one kept the focus and the Tab stop. A replayed click now focuses its item while the focus is on
  one of the group's items, so the selection, the focus and the Tab stop agree. A focus on another
  control or the page stays where it is, and in a toggle group the clicked item still becomes the Tab
  stop. In tabs, a replayed click that hides the panel holding the focus hands the focus to the panel
  it shows, as a replayed key does.

## 0.32.3

### Patch Changes

- 4c4271b: Leave the focus where the user put it when a key pressed before hydration is replayed. A
  navigation key replayed by Angular event replay, or queued by incremental hydration, moves the
  focus only while the focus is still on one of the items it navigates (a tab, a radio, a trigger, a
  toolbar item...) or on its own target. A field the user moved to, inside the group (an input in an
  accordion panel or a toolbar) or outside it, keeps the focus. Otherwise:
  
  - Tabs, toggle groups and radio groups still select or activate the item the key reaches, and that
    item becomes the group's Tab stop, but the focus stays on the other control or the page.
  - Navigation tabs (link tabs) ignore the key, so they do not follow a link after the user has
    moved on.
  - Button tabs still activate. When the panel holding the focus gets hidden, the focus moves to the
    newly shown panel.
  - Accordions, item groups, steppers, toolbars, timelines, message actions and the data table bulk
    bar ignore the key, since their arrows only move the focus.

## 0.32.2

### Patch Changes

- 5b08aa5: Chain the key presses that incremental hydration queues on a dehydrated `@defer` block. Angular
  hands them to the listeners after their dispatch ended, so their phase reads `Event.NONE`, not
  `EventPhase.REPLAY`. Tabs, toggle groups and radio groups treated them as live, so two arrows
  pressed on the same prerendered item both started from that item. They now apply one after the
  other. A key still starts from the item it was pressed on when the focus moved before hydration.
  A click in the group, or the focus landing on another item, ends the chain.

## 0.32.1

### Patch Changes

- 09d7a4e: Keys replayed by Angular event replay (pressed before the app hydrated) now take effect in the bricks that select or track the item the key reaches. These bricks called `preventDefault()` before updating their state, and `preventDefault()` throws on a replayed event, so the focus moved but the state change was lost and an error was logged:
  
  - `cw-toggle-group` in single choice: the reached item is selected and `value` changes.
  - `cw-radio-group`: the reached option is selected (the key did nothing at all before).
  - `cw-item-group`, `cw-command`, the data table bulk bar and `cw-timeline` rows now track the reached item. An inline `cw-menu` closes its open submenu. Message actions release their key manager.
  
  Every list navigation handler now cancels the key after its state change, through one shared rule that skips the cancellation on a replayed event (`event.eventPhase === EventPhase.REPLAY`). This covers `cw-tabs-list` (fixed the same way in the previous release), `cw-accordion`, `cw-stepper` and `cw-toolbar`, which no longer log the error on a replayed key.
  
  `cw-radio-group`, `cw-toggle-group` and `cw-tabs-list` now start a key press from the option, item or tab it was pressed on (its event target), not from the current focus or the last focused item. A key replayed after hydration therefore applies where it was pressed, even if the user moved the focus in between. Several keys pressed on the same element before hydration apply one after the other, each starting where the previous one went. Item group, data table bulk bar, timeline rows, message actions, accordion, stepper and toolbar already started from the event target.

## 0.32.0

### Minor Changes

- 466010e: `cwBadge` gains three inputs for badges that report a state, such as the goal health pills of the mockup (`App.dc.html`, goals). Existing variants, sizes and defaults are unchanged.
  
  - `tone`: `success`, `warning` or `error` (new `CwBadgeTone` type), default `null`. A tone replaces the variant's colours with a soft tinted background and a text that keeps WCAG AA contrast in both themes: `success` is `jade-text` on `jade-soft`, `error` is `grenat-text` on `grenat-soft`, `warning` is ink on an opaque mix of 10 % `balise` into `surface` (16.7:1 light, 13.1:1 dark; balise has no text token and fails as text). Every tone background is opaque, so the contrast holds on any surface. The variant's non-colour styling stays: a toned `link` badge keeps its underline. On a link or a button, a toned badge shows hover with a border in the tone's hue (`jade`, `balise`, `grenat`) instead of the veil, which would dim the success text below 4.5:1; the text keeps its rest contrast on hover. The host carries `data-tone`.
  - `dot`: a 6 px decorative dot before the label, in the tone's vivid hue (`jade`, `balise`, `grenat`) or the text colour without a tone; hidden from assistive technologies.
  - `shape`: `default` or `pill` (new `CwBadgeShape` type), default `default`. `pill` rounds the ends fully, for health pills and counters, instead of a consumer `rounded-full` class. The host carries `data-shape`.
  
  Consumers that drew toned pills with colour overrides (`bg-jade/10 text-jade-text`, `rounded-full!`) can use these inputs instead.

### Patch Changes

- 5e9893e: `cw-table-container` is now keyboard-focusable (`tabindex="0"`) until it has been measured: in server-rendered or prerendered markup, before hydration and before the first browser render. A keyboard user can therefore scroll an overflowing table without JavaScript or before hydration, including in Safari, which does not make scroll containers focusable on its own. The first measurement in the browser removes the tab stop when the table fits, as before, and keeps it while the table overflows.
- 51dc410: `cw-tabs-list`: an arrow, Home or End key replayed by Angular event replay (pressed before the app hydrated) now selects the tab it reaches under automatic activation. The list called `preventDefault()` first, which throws on a replayed event, so the replayed key moved the focus but never selected the tab and logged an error. The tab is now activated first, and `preventDefault()` is skipped on a replayed event (`event.eventPhase === EventPhase.REPLAY`), where cancelling has no effect anyway.
- ca8994e: `cw-toggle-group`: a spaced horizontal group (`spacing` above 0, not `swatch` or `segmented`) now wraps its items onto further lines when its column is too narrow, instead of overflowing it. Spaced items are independent chips, as the mockup's activity type chips (`App.dc.html`), so a consumer no longer needs `class="flex-wrap"` on the host. The group still shrinks to its items when they fit (`w-fit`). Joined groups (`spacing` 0), vertical groups, swatches and the segmented switch are unchanged.
  
  `cw-toggle-group` items and `button[cwToggle]` now show their on (pressed) state in Windows forced-colors mode, where the browser replaced the veil and tint that marked it and the on item looked like the others: the on item's border turns `Highlight`. `default` items gain a transparent border in forced-colors mode only, so the regular layout does not change. Swatches, whose chosen ring is a box shadow that forced-colors mode removes, are not covered by this change.

## 0.31.2

### Patch Changes

- 4ff57d6: `cw-status-icon` and `cw-priority-icon` no longer throw when destroyed where the window has no animation frames, such as a server render: they cancel a frame only when they scheduled one. An Angular dev server rendering these icons no longer stops on `view?.cancelAnimationFrame is not a function` when the application is destroyed after a request.

## 0.31.1

### Patch Changes

- f244c8a: CwDataTable: a `fillHeight` filler left without spare height draws its line under the pinned columns on the edge it shares with the last row, inside the table, so a grid whose rows fill or overflow it is marked flush at the end of its scroll and shows a single 1 px line at its bottom edge, while a classic horizontal scrollbar under the rows keeps that line under the pinned columns too.

## 0.31.0

### Minor Changes

- 3f59b40: Default texts and locale are now English. Every text a brick writes by itself (accessible names,
  button texts, placeholders, empty states, announcements, keyboard names, date words) defaults to
  natural English, and `provideCwLocale` defaults to `en-US` instead of `fr-FR` (dates, month and
  weekday names, numbers, percentages and file sizes). The complete English defaults stay exported as
  each entry point's `CW_<ENTRY>_LABELS` constant (`CW_DATA_TABLE_TEXTS` for the data table), and every
  key is replaceable with its `provideCw<Entry>Labels` provider (`provideCwDataTableTexts`). The
  design system ships no French locale.
  
  A few separators that were written in code follow English typography too: `X: Y` instead of
  `X : Y` in the chart, bubble, block editor, dropzone, message, stat and stepper announcements, and
  percentages through the locale's number format (`64%` in `en-US`, `64 %` in `fr-FR`), including
  the default `aria-valuetext` of `cw-progress`. The `unreadLabel` input of `cw-item` defaults to
  “(unread)”; pass your own text to the input to keep another language. The password
  strength rules read “At least 12 characters (not met)”; `met` and `unmet` carry their own leading
  space.
  
  **Migration: provide your own labels to keep French.** Add `provideCwLocale('fr-FR')` (or
  `provideCwLocale(() => inject(LOCALE_ID))` in an `@angular/localize` build) and, for each brick
  you render, `provideCw<Entry>Labels(...)` with your French texts, in the application config or the
  route that renders the bricks. Texts passed through a brick's inputs (`placeholder`, `emptyText`,
  `ariaLabel`, `labels`…) are unchanged. See `docs/integration.md#texts-and-locale` for the list of
  providers and keys.

### Patch Changes

- 8fd0dd4: `cw-data-table` draws a single 1 px line at its bottom edge. Where the rows reached the bottom of the
  grid, in a grid sized to its rows or scrolled to its end, the line under the last row lay right on
  top of the frame's bottom border, or of the pagination's top border, and the edge read as a 2 px
  line. The table now measures, on scroll and on resize, whether its bottom meets the bottom of the
  scroller, marks the scroller `data-cw-flush` while it does, and then draws the line under the last
  row transparent, with or without `cellBorders`, pinned columns, groups, add rows or `virtual`, at
  fractional device pixel ratios too, in the phone `cards` layout, where `fillHeight` hides its filler,
  and with `fillHeight` rows that fill or overflow the grid, leaving the filler no height. Nothing is
  clipped: the last row's focus ring and a horizontal scrollbar stay whole. With free space or a
  classic horizontal scrollbar under the rows, or once scrolled away from the end, the last row keeps
  its line; a grid with a footer row is unchanged.

## 0.30.1

### Patch Changes

- 3804570: An inline menu closes its open submenu when a class, style or `hidden` change on the `cw-menu` host or on an ancestor hides the submenu's trigger.
  
  - While an inline menu has an open submenu, it watches the `hidden`, `class`, `style` and `open` attributes (a closed `<details>` hides its content) of its panel's ancestors and runs the same hidden-item check as for changes inside the panel: the submenu closes and the focus goes to a visible item of the menu. The watch lives only while the submenu is open.
- 3557fc5: An open menu refits its panel when an item is shown or hidden, not only when items are added or removed.
  
  - A `hidden` attribute, a class such as `hidden` or an inline `display: none` on an item or inside it now measures the panel's minimum height again and repositions its pane. A hidden list no longer keeps a stale 96 px panel or a placement chosen for the earlier height, and a list shown again grows back and scrolls.
  - A viewport resize refits the panel too, so an item shown or hidden by a breakpoint (`max-sm:hidden`) is followed with no change to the DOM.
  - A hidden item is never a keyboard target: the arrows, Home, End and the typeahead skip it, and when the focused item is hidden the focus moves to the next visible item, else the previous one, else the panel. A submenu whose trigger item is hidden closes.
  - This holds in a phone sheet and in an inline menu too, not only beside a trigger, and an item set to `visibility: hidden` counts as hidden. Opening a menu by keyboard when every item is hidden focuses the panel, and a focus the user moved to another control is not pulled back into the menu.
  - A menu detached from outside (navigation) stops watching its content and the viewport.
  - Only `hidden`, `class` and `style` changes are watched, so unrelated attributes (`aria-*`, `title`, `data-*`) cost nothing, and the refits of one burst of changes share a single animation frame.

## 0.30.0

### Minor Changes

- dba0496: `cw-calendar` takes an `initialFocus` input: inside a `cw-popover`, the panel opens with the focus
  on the active day (the selected day, else today) instead of the first tabbable control.
- 4512f20: Settle menu placement and item layout on one rule, taken from the mockup and the overlay placement guide. This changes what consumers see, hence a minor.
  
  - Every overlay menu opens on its `side` when its content fits, otherwise on the side with the most room. Its height is capped at the room left on that side, less the 8 px viewport margin, never below 96 px, and the rest scrolls inside the panel. In a window too short for 96 px the panel slides back inside the margin, and drops that slide again after a scroll, a resize or a moved trigger. The cap follows the room at every reposition, so a menu opened with little room grows when a scroll or a moved trigger gives it more. Long action menus are no longer pushed over their trigger at full height, as they were since `CwMenu.scrollable` shipped.
  - `scrollable` keeps its meaning: a 20 rem ceiling for long option pickers, on top of the room cap.
  - Menu items stay on one line again instead of wrapping (the wrapping came with the select description change). A label wider than the panel is cut: with an ellipsis when the item holds only text and icons, at the line's edge otherwise, so trailing shortcuts and values stay visible. Hovering or focusing a cut item shows its full label as a `title`. On a coarse pointer (touch), where no hover shows that title, labels wrap instead of being cut, a label element such as a `truncate` span included, while trailing shortcuts and values keep one line. The items keep their single content slot, so the projected markup does not change.
  - New `description` input on `cwMenuItem`, `cwMenuItemCheckbox` and `cwMenuItemRadio`: the explicit multi-line opt-in, a muted text under the label, exposed through `aria-describedby` while the one-line content names the item only when the caller gave no `aria-label` or `aria-labelledby`; a caller's `aria-describedby` is kept, the description appended to it. These references are set in server rendering too. An item that showed a hint by projecting a two-line span should move it to `description`.
  - The leading icons of a default `cwMenuItem` and its submenu chevron are now muted, as the sheet asks. Their `text-muted-foreground` lost to the icon's own unlayered colour, so released versions showed them in the foreground colour.
  
  Changelog note: the earlier `CwMenu.scrollable` (#119) and `CwDependency.checkOverlap` (#123) entries were released as patches (0.29.3 and 0.29.5) although each added a public API and visibly changed behaviour; they should have been minors. Released changelogs are not rewritten, so this entry records it.

### Patch Changes

- dba0496: Close focus and accessibility gaps:
  
  - `cw-input-otp` passes a focus given to its host (a Signal Forms `focusBoundControl()`, a label)
    to its input, with the caret on the first empty box.
  - `cw-data-table` leaves the keys of an overlay opened from an edited cell (a select, a popover) to
    that overlay: Tab, arrows and Escape no longer commit or move the cell.
  - `cw-kanban` no longer adds a tab stop on every empty column: an empty column is focusable only
    while its body scrolls. The folded column's hover uses the `bg-accent` token instead of a 60 %
    veil with a hard-coded 200 ms transition.
  - `cw-select-option` exposes its description as the option's accessible description
    (`aria-describedby`) and keeps it out of the option's name.
  - `cw-timeline` moves dependency lines by transform (pieces that translate and scale) instead of
    animating the SVG `d` path; the line still follows its bars while they move.
  - The `info` toast's symbol uses `text-primary`, like the `info` alert.
- a23c6cd: Menus follow content changed while they are open, and keep a consumer's item title.
  
  - An open menu measures its minimum height again when the host replaces its items (a filtered or loaded list) and repositions its pane. A list that grows keeps the 96 px minimum and scrolls instead of being squeezed below it, and a list that shrinks fits its items instead of keeping an empty 96 px panel.
  - A cut menu item only replaces or removes the `title` it wrote itself. A `title` the consumer sets or binds later, after the item showed its full label, is kept on the next hover or focus.
- 90dbaa3: `cw-data-table` without `cellBorders` draws the line under the last rendered row of a pinned grid
  from the full-width cell after it rather than from the clipped edge of the row's pinned cells: an
  end row group, hidden from assistive technologies, at the end of a grid without a footer row or
  `fillHeight` filler, and every `virtual` spacer that follows rendered rows, including the gap
  before a focused or edited row kept outside the window. The line no longer fades at fractional
  device pixel ratios, and cells keep clipping their content as scroll containers.
- fca0bee: `cw-data-table` without `cellBorders` keeps the line under a row under its pinned columns where no
  pinned cell follows: an add row or the next group's header now draws it along its top across every
  column, and the pinned cells of the last row draw it when the grid has no footer row or `fillHeight`
  filler. No line is drawn twice, and cells keep clipping their content as scroll containers, so a
  focused control overflowing a narrow column still scrolls into view.
- c948297: Stop DataTable fold motion from reading row layout while the table scrolls. Row positions are now
  read only when a group folds or unfolds or nested rows appear or disappear: once just before and
  once just after that update, on the rows rendered around the viewport. Scrolling, virtual window
  moves and data changes that fold nothing no longer read any row geometry.
  
  Fold motion, introduced in 0.26.0, is on by default to follow the mockup. Set `[foldMotion]="false"`
  to make folds immediate; the `data-reduced-motion` root attribute and the system reduced-motion
  preference also turn it off. Grouped tables read `row.depth` to recognize nested rows: a row with a
  positive numeric `depth` is treated as nested, and any other row as top-level. The depth is
  used only to animate nested rows that appear or disappear under a parent; it does not change
  rendering or indentation. Pass `rowDepth` to read another field, or when `depth` means something else
  in your row type.
- 3b45797: `CwTimeline` dependency lines stay joined while they move. The corners of an elbow keep one fixed
  path and take their bend and direction from their transform, which transitions with the straight
  pieces over the same 300 ms. Before, a corner switched its path at once when the successor moved
  before the end of its predecessor, and the line came apart during the move.

## 0.29.5

### Patch Changes

- 94969be: Allow individual timeline dependencies to keep their connectors visible while suppressing date overlap warnings.

## 0.29.4

### Patch Changes

- 10132b9: Reserve a trailing column for sidebar space actions and counts so long names and badges stay clear of the controls on hover and keyboard focus.

## 0.29.3

### Patch Changes

- a092bf7: Display the full contents of action menus when they fit the viewport. Choice menus can set `scrollable` to keep the 20 rem limit and scroll to more options. The menu still fits the available screen at high zoom or in short windows.

## 0.29.2

### Patch Changes

- 26525e9: Remove the gap after the header when a virtual data table starts on its first row.

## 0.29.1

### Patch Changes

- b55e128: Keep the context menu open when a user lifts their finger after a long press. Releasing the original touch no longer activates the menu command underneath it.

## 0.29.0

### Minor Changes

- d4b1c88: Add a full-width option to one-time-code fields and optional descriptions to select options.
  
  Keep menu entries animated and within the viewport, and open the innermost context menu on a touch hold. Confirmation dialogs fit narrow screens and rail images respect their rounded corners.
  
  Keep workload totals visible while scrolling, align table borders during folding, and improve Kanban column menus, Gantt milestone labels and date handling.

## 0.28.0

### Minor Changes

- 5af1974: Allow Gantt group headers to show an optional status icon and items to animate from their previous status when changing groups. Draw dated milestone tasks as draggable diamonds at every Gantt scale, keep status glyphs readable on task bars, align week and month labels with the timeline grid while scrolling, and keep dependency arrows attached to moving bars.

### Patch Changes

- 5af1974: Limit long menus and submenus to 20 rem or the available viewport space and keep scrolling inside the panel.
- 5af1974: Respect the application's reduced-motion setting when labels change, buttons are pressed and overlays close.
- 5af1974: Animate updated status badge labels and draw the final status immediately when a user requests reduced motion.

## 0.27.1

### Patch Changes

- 973d48f: Align the empty Kanban message below the column header and keep the add action in the same footer as populated columns.

## 0.27.0

### Minor Changes

- 5ec7813: Add the optional `cwDataTableGroupSelection` template for a selection control beside each group disclosure in selectable data tables.

## 0.26.2

### Patch Changes

- fdcac25: Use the segmented toggle group for the Calendar view's month and week switch, matching the Gantt scale selector.

## 0.26.1

### Patch Changes

- 283f522: Keep the Kanban card aligned with the pointer during a drag. Apply the lift and tilt to the card
  inside the drag preview so it retains the size, spacing and surface of the original card.

## 0.26.0

### Minor Changes

- 50e99c6: Animate expanded and collapsed groups and nested rows in DataTable, including virtual tables. The
  grid updates its accessible rows immediately and respects reduced motion. Grouped tables recognize
  numeric row depths. An optional accessor supports custom row shapes and ungrouped hierarchies.

## 0.25.4

### Patch Changes

- cede528: - Keep the heat grid total visible when space allows horizontal scrolling with both pinned columns.
  - Place the comment submission shortcut inside the send button.
  - Apply the menu entrance delay to entries beyond the first twelve.
  - Soften the hover of collapsed Kanban columns.

## 0.25.3

### Patch Changes

- 06738cd: Align the row and column rules of grids with pinned columns, including the filler and sticky footer at fractional display scaling.
- 06738cd: Use the semantic icon colors across toast tones, with blue for information and the primary accent for loading.

## 0.25.2

### Patch Changes

- 1a2fd62: Match color swatch spacing in inline and popup icon pickers while retaining the 32-pixel targets and keyboard navigation.

## 0.25.1

### Patch Changes

- a00dfb0: `cw-data-table`: the lines of pinned columns (`stickyColumns`) and of the sticky header and footer are now as thin as the other lines of the grid at any display scaling, and stay in place while the grid scrolls.
  
  - A pinned cell drew its right line and its row line with 1 px inset shadows. At a fractional device pixel ratio (125 % Windows scaling, browser zoom) these spread over two device pixels and stacked on the row's own `border-b`, so the lines along and under the pinned column looked thicker or doubled. The right line is now a 1 px border on the cell's `::after`, in `--color-border` like the rest of the table.
  - Between two body rows, a pinned cell makes the collapsed edge above it transparent and draws that line once on its `::before`, so the line neither doubles nor fades under the pinned column.
  - Every header and footer cell now draws the line under the header and above the footer itself. Those lines used to stay behind at the table's grid once the stuck header or footer moved away from it during a vertical scroll, under every column.
  - The footer group keeps its own compositing layer, so its top line also shows while it rests right under the last row, and the empty trailing spacer of `virtual` leaves the layout, so the line above a `fillHeight` filler is drawn once.
  - Header, body, `fillHeight` filler and footer cells are covered, with and without `cellBorders`, the selection column included.

## 0.25.0

### Minor Changes

- bb04cc7: Toast: every toast now draws an outline icon. The neutral tone (`show`) gets a muted
  `phosphorCheckCircleBold`, and a new optional `icon` option (on `CwToastOptions`, `CwToastChanges`
  and `CwToast`) names a registered `ng-icon` drawn instead of the tone's icon, in the tone's color,
  for example `toasts.show('Task deleted', { icon: 'phosphorTrashBold', undo })`. The loading tone
  keeps its spinner. An `update` with a new tone and no icon returns to that tone's icon. The consumer
  registers the icons it names, for example with `provideCadenwayIcons()` of `@cadenway/icons`.
  
  Toast, alert and banner: the tone icons now show their tone color (jade, primary, balise,
  destructive, muted). The `ng-icon` host style reset the color class set on the icon to the text
  color; the color now sits on a span around the icon.

### Patch Changes

- 3923a39: Keep the leading icon on the first line when the message wraps: `cw-field-error` and the note of `cw-meter` align their row to the top (`items-start`) and nudge the 14 px icon down by 1 px (`mt-px`) so it stays centred on the first 16 px line, instead of centring it on the whole block.
- 8a1d08f: Show the tone colour of icons placed directly on an `ng-icon`: its own `color` rule sits in a later cascade layer than the Tailwind `text-*` utilities, so a `text-jade`, `text-destructive`, `text-balise`, `text-primary` or `text-muted-foreground` class on the icon never applied and the icon took the surrounding text colour. The icons of `cw-message` and its note and thread, `cw-bubble`, `cw-meter`, `cw-sidebar` items and spaces, `cw-code-block`, `cw-attachment`, `cw-kanban` lanes and columns, `cw-block-editor`, `cw-date-picker`, `cw-dropzone`, `cw-toggle-group`, `cw-accordion` and the other bricks that coloured an icon this way now set `--ng-icon__color` to the same token instead, with no change to layout or to the public API.
- 439c080: Menu: a current, checked or chosen item keeps its trailing text (pushed right with `ml-auto`, such as a list's space, a `cw-menu-shortcut` or a `cw-menu-item-value`) aligned with the other rows and draws its check after it, at the right edge, instead of splitting the free space with it. In a menu that holds a current, checkbox or radio item, the other items reserve the check's 16 px slot.

## 0.24.2

### Patch Changes

- 6e4b35c: `cw-timeline`: with `fillWidth`, changing the scale keeps the viewed day centred in two more cases. On the month scale, the day under a position is now read from the month column under it and that month's own length, the exact inverse of the ruler, instead of a 30.44-day average that drifted (the end of February could read as March, and the error grew on long ranges); the scheduling preview of an undated row uses the same exact reading. On a wide track, the new window now starts at least half the visible track before the viewed day (in working days when the weekends are hidden), so centring it no longer needs a negative scroll that clamped to zero and shifted the day. Without `fillWidth`, scale changes behave as before.

## 0.24.1

### Patch Changes

- 49f489d: Draw feedback and error icons in the outline (bold) weight instead of the filled one: the tone icons of `cw-alert`, `cw-banner`, the toasts, `cw-message`, `cw-message-note` and `cw-bubble`, and the error icons of `cw-field-error`, `cw-inline-edit`, `cw-property`, the time entry form, `cw-questionnaire-question`, `cw-comment-composer`, `cw-code-block`, `cw-attachment`, `cw-dropzone`, the kanban column limit notice and the relation warning. Status indicators (meter, heat grid, timeline, upload done check, reactions) keep their filled icons. A `cw-alert-dialog-media` icon is chosen by the consumer; its docs now suggest `phosphorWarningCircleBold`.

## 0.24.0

### Minor Changes

- 638aa09: `cw-data-table`: new `fillHeight` input. The grid stretches to the height of its scroll area, like a spreadsheet: when the rows are fewer than the area holds, an empty filler below them carries the column lines (`cellBorders` and the pinned columns' lines) down to the footer row, which then sits at the bottom of the area. The filler is hidden from assistive technologies and stays outside `aria-rowcount` and keyboard navigation; once the rows overflow it takes no height, so `virtual` scrolling is unchanged. Off by default; not drawn below 768 px in the `cards` layout.
- 41c8262: `cw-timeline`: the name column stays pinned on every row when the grid scrolls sideways. The task rows sat in the collapse wrapper of their group, whose `overflow-hidden` made it the scroll container of their sticky name cells, so their names and « Durée » scrolled away while the header and the group rows stayed; the wrapper now clips with `overflow-clip`, which keeps the collapse animation and lets the header, the group rows, the task rows and the filler below share one pinned, opaque column of the same width.
  
  New `fillWidth` input (off by default): columns are added after the end of `range`, in days, weeks or months of the scale and zoom, until the ruler reaches the right edge of the timeline, so a short period leaves no empty strip on a wide screen. The start and every bar stay in place, the ruler labels (weeks, months, years) cover the added columns, the fill is measured again when the timeline is resized, and `range` itself never changes.

## 0.23.1

### Patch Changes

- d0878f2: `cwTab`: in a `segmented` list, the counter now sits on its label's baseline (« Tous 1 », « En ligne 1 ») instead of being centred about 1 px above it. The bare number keeps the tab's font in its box, so its line is the label's line; leading icons and presence dots stay centred, and the `bar` and vertical pills are unchanged. Consumers need no change.
- 15152b8: `cw-timeline`: the empty state is centred safely (`items-center-safe`, `justify-center-safe`). When it fits the grid under the ruler it stays centred exactly as before; when it is taller (a short phone Gantt), it starts under the ruler instead of overflowing upwards under it, and the grid scrolls natively (touch, wheel, keyboard) to its way out. Ctrl + wheel zoom and the keyboard guard of the empty state are unchanged.

## 0.23.0

### Minor Changes

- b980313: `input[cwAutocomplete]`: three opt-in inputs, the default behaviour unchanged. `cwAutocompleteOpenOnFocus` opens the panel with the empty query (every suggestion) when an empty field receives the focus, a click or an arrow key, and keeps it open once the field is cleared; after Escape it stays closed until the next focus, click or arrow. `cwAutocompleteMinLength` is the minimum query length under a name Angular Signal Forms accepts next to `[formField]` (a `minLength` there fails with NG8022); it wins over `minLength` when set and accepts 0. `cwAutocompleteOrigin` (an element, its `ElementRef` or a `CdkOverlayOrigin`-like ref, new type `CwAutocompleteOrigin`) anchors the panel to a wrapper such as an input group, which it aligns to and is at least as wide as. Fields sharing one panel now each report their own `aria-expanded` and keys, and a panel reopened during its exit animation for another field or origin is re-anchored to it.
- bbaa34d: `cw-radio-group`: a new `indicatorPosition` input (`'start' | 'end'`, `'start'` by default) places the radio of `card` options in the card's top end corner (`end`, the top left in a right-to-left page), the content taking the full width and an icon row staying top start, in line with the radio. `cw-radio-group-item` takes the same optional input to override its group. The type `CwRadioGroupIndicatorPosition` is exported. Existing cards are unchanged.

## 0.22.0

### Minor Changes

- 4692db6: `cw-timeline`: the grid fills the height of the timeline whatever the number of rows. The day columns, weekends, week lines, milestone lines, today line and the sticky name column run down to the bottom of the visible area instead of stopping under the last row (or under the ruler when there is none), as in the mockup's Gantt (`App.dc.html`). Without rows, the empty state is a `cw-empty` centred over the grid under the ruler instead of a paragraph in the name column. The empty state stays in flow rather than overlaying the grid: it shares the grid's cell, sticks to the visible area while the grid scrolls sideways, and keeps the timeline's height in auto-height containers. Only its card takes the pointer, so wheel scrolling and ctrl+wheel zoom pass through to the grid. The drag and resize handles on a bar take the bar's status colour (its text colour at reduced opacity) instead of a fixed grey, so they contrast with every fill in light and dark. New optional `emptyTemplate` input: an `ng-template`, usually holding a `cw-empty` with its icon, description and way out (« Effacer les filtres », « Créer une tâche »), replaces the default title built from the `empty` text. Give the timeline a height (for example `flex-1` in a sized column) for the grid to fill it.
- 12c5411: `cw-toggle-group`: a new `segmented` variant draws the mockup's compact value switch (`App.dc.html`, the Gantt time scale) as a single-choice radio group: a 28 px `bg-muted` track (a bordered `bg-canvas` track in dark) around 24 px `text-xs` radios, the chosen one a raised `bg-background` pill (`bg-secondary` in dark) with an inset focus ring. Its look is fixed whatever `size`, `spacing` and `orientation`. The other variants and sizes are unchanged.

### Patch Changes

- 8ff82a4: `cw-kanban`: the empty state of an empty column (tray, title, sentence and « Ajouter une tâche » button) is now vertically centred in the column body, between the header and the bottom of the column, at any column height. It used to sit at the bottom of the column. The empty state is now content of the column's drop list (a `listitem` filling it), not an overlay, so the list still covers the whole body as the drop target. When the column is shorter than the empty state, the list scrolls natively (touch, wheel, zoom, keyboard) and the button stays reachable.
- 7def921: `cw-priority-icon`: the artwork is now vertically centred in its box for every priority. The bars sit in a group that moves up by 1.72 units for `basse` and `moyenne` and by 0.25 for `haute` (the bottom-anchored ghost bars left the ink about 1.7 units low), so the icon lines up with the adjacent text. `urgente`, the bar shapes, the colors and the morph between priorities are unchanged; the group offset animates with the bars and is disabled under reduced motion.

## 0.21.0

### Minor Changes

- 346a0a1: `cw-data-table`: four opt-in options draw the sheet of the mockup (`App.dc.html`, « Feuille »); the defaults are unchanged, so current tables keep their look.
  
  - `cellBorders`: a vertical line on the right of every header, body and footer cell (the last column drops it against the grid's border; the `cards` phone layout keeps its cards without lines).
  - `stickyColumns`: the number of leading data columns pinned at the left while the grid scrolls sideways, the selection column with them. Header, body and footer cells stay in place, keep the row's hover and selected veils and draw their own lines (the table's collapsed borders do not follow a sticky cell); a focused cell of another column scrolls clear of them. Pinned columns are fixed-width: each is drawn at its `width`, else at its `minWidth`, the value the offsets use; while columns are pinned the table is at least as wide as its columns, so it scrolls instead of squeezing them.
  - `phoneLayout="scroll"`: below 768 px the whole grid keeps its header and columns and scrolls sideways, pinned columns included (held to 176 px on a phone).
  - `ng-template[cwHeaderCell]` (`CwHeaderCellDef`, context `CwHeaderCellContext`: `let-header`, `key`, `sort`) inside a `cw-data-table-column` renders the header label, for example a custom field's type icon before it, inside the built-in sort button, which keeps its arrow, rank and `aria-sort`.
- 021c2a9: `kbd[cwKbd]`: the `inverse` variant now draws exactly the key of the mockup's primary button (`bg-background/15 text-background`, no border, four-pixel radius) in both themes, at every size, instead of switching to the secondary surface in dark. A key placed inside a solid `cwButton` (`default` or `destructive`) takes that inverse look by itself, whatever its variant, so a `cw-shortcut` in a primary button no longer shows dark blocks on the light button and consumers change nothing; the destructive button, a soft garnet tint in dark, tints its keys with its own ink. `cwButton` is now a `group/button` for that purpose. The tooltip bubble keeps its dark `secondary` keys.

### Patch Changes

- 36122b3: `cw-avatar`: the presence dot takes the fills of the mockup's user statuses (`App.dc.html`, `USER_STATUSES`). `away` is now `bg-balise` (it was the muted gray) and `invisible` the filled, dimmed offline gray `bg-ink-muted/50` (it was a hollow ring). `online` (`bg-jade`), `dnd` (`bg-grenat` with its bar), the dot's size, position and ring are unchanged.
- 8de7f65: `cw-heat-grid`: every body row is at least as tall as a day cell (48 px), whatever its total holds. The total cell is laid out on two compact lines: the total, capacity and note on the first, then the meter with the `cwHeatGridTotal` content beside it on the second. A person row and « Non assigné » (no capacity) now line up. The chips of a day cell, or projected total content taller than one `text-xs` line (wrapping text, a larger font, enlarged text), still make the row taller instead of overlapping the next row. Skeleton rows take the same height.

## 0.20.1

### Patch Changes

- cd33a9a: `cw-autocomplete`: the Loading and NoSuggestion stories look for the panel's text inside the story, not the whole page, where the polite live announcement repeats it; their interaction tests no longer fail when the announcement lands before the panel has faded in. No change to the component.
- 6433f29: `cw-kanban`: the card actions slot (`ng-template[cwKanbanCardActions]`) no longer covers the card's content. A card with the slot keeps room for one `icon-xs` button (24 px) on the whole right side of its content, in both densities and whatever the card template's markup (an element, text, an empty or short first row), at rest too so nothing moves when the button shows on hover. The button is centred on the first row of a detailed card and on the line of a compact one, and no longer paints a `bg-card` patch over the hover and selected veils. The lifted preview keeps the same room, so the fields do not move when a card is dragged.

## 0.20.0

### Minor Changes

- d67eab6: Allow consumers to choose which heat grid items can move.

### Patch Changes

- d67eab6: Preserve the accessible name of a custom date picker trigger.
- d67eab6: Document touch behavior when focused icon options refresh.

## 0.19.1

### Patch Changes

- 6a7150b: `cw-chart`: when `maxSeries` folds series into « Autres », `barColor` now receives the caller's own entry of `data` for vertical and horizontal bars, instead of the copy holding the sum, so a mapping keyed by identity (a `WeakMap`, a `Set` of entries) keeps working.
- 6a7150b: `cw-icon-picker`: when `options` change, the grid's Tab stop follows the option it was on, or falls back to the current option (else the first) once that option is gone, so the grid always keeps one Tab stop and the arrows keep working; if the option holding the focus is removed or moved, the focus goes to the new Tab stop instead of falling to the page. Disabling the picker while its grid is open through the `disabled` input now closes the grid and sets `open` to false, as a disabled Signal Forms field or Reactive form control already did.
- 6a7150b: `cw-timeline`: the `CwTimelineBarLabelDef` documentation now states that the bar label is decorative and that what it shows must be available elsewhere in the row (the item's name or a `cwTimelineName` cell, visible or `sr-only`); the Gantt story with bar labels gives the assignee to assistive technologies in the name cell.

## 0.19.0

### Minor Changes

- dbb8f59: `cw-alert-dialog`: add `closeOnConfirm` (default `true`) so an action refused before the next render no longer closes the dialog when set to `false`, `initialFocus` (`auto`, `cancel`, `field`) to choose where the focus starts, and a `{text}` placeholder in `confirmLabel` that places the typed-confirmation text inside the sentence.
- dbb8f59: `cw-attachment` gains `uploadedBy` and `uploadedAt` (a `Date` worded in the provided locale, or a worded string): a card or thumbnail then reads « size · uploader · time » instead of « size · type ». The attachment entry adds `cw-attachment-viewer`, a dark full-screen viewer over the CDK Dialog with `open` and `index` models, `items` (`CwAttachmentViewerItem`), previous and next buttons and arrow keys, Escape, focus return and the `download` and `closed` outputs; its French texts are new `CW_ATTACHMENT_LABELS` keys.
- dbb8f59: `cw-checklist` gains an `editable` input (default `true`): set to `false`, items can only be ticked and new ones added through `cw-checklist-add`, with no inline edition (label click, F2), item menu, drag handle, keyboard move or nesting.
- dbb8f59: Add `@cadenway/ui/components/icon-picker`: `cw-icon-picker` picks one icon among consumer options (`CwIconPickerOption`: value, label, icon or text) in a two-dimensional `role="listbox"` grid, either from an icon-only trigger opening a floating panel (`variant="popup"`) or inline (`variant="inline"`). It has `value` and `open` models, `columns`, `size`, `ariaLabel`, `ariaLabelledBy` and `disabled`, works with Signal Forms and Reactive forms, and takes its French texts from `CW_ICON_PICKER_LABELS`, replaceable with `provideCwIconPickerLabels`.
- dbb8f59: `cw-markdown` gains an opt-in `interactiveTasks` input that enables its task checkboxes, and a `taskToggle` output (`CwMarkdownTaskToggle`: `source`, `index`, `checked`) carrying the source with only that task's marker flipped. The brick never changes its own `source`; without the input, task boxes stay disabled as before. A bulleted or numbered list that mixes tasks and plain items now shows a box on each task item (it showed none), next to its bullet or number.
- dbb8f59: `cw-combobox` and `cw-date-picker`: a projected `ng-template[cwComboboxTrigger]` or `ng-template[cwDatePickerTrigger]` draws the trigger's content (typed contexts `CwComboboxTriggerContext` and `CwDatePickerTriggerContext`: the chosen values and texts, the placeholder, the open state); the trigger's behavior, size and states stay the brick's.
- dbb8f59: Add `@cadenway/ui/components/qr-code`: `cw-qr-code` draws a QR Code for its `value` (byte mode, UTF-8 with the UTF-8 ECI header for non-ASCII text, versions 1 to 40, `errorCorrection` L, M, Q or H, M by default) as one SVG image named by `ariaLabel` (« Code QR » by default, replaceable with `provideCwQrCodeLabels`), with `size` in px and a `margin` quiet zone in modules; it paints black modules on its own white ground, quiet zone included, in every theme, and uses an encoder of its own, with no runtime dependency.
- dbb8f59: `cw-sidebar`: `a[cwSidebarItem]` takes a `color` (the palette of `cw-sidebar-space`) that tints its icon, current or not; a projected `ng-template[cwSidebarItemBadge]` shows after an item's label and a projected `ng-template[cwSidebarSpaceBadge]` right after a space's name (a private space's lock, a badge), both part of the accessible name and hidden in the icon rail.

### Patch Changes

- dbb8f59: `cw-dialog`, `cw-sheet` and `cw-alert-dialog`: the modal backdrop, a pointer-only shortcut, is now `aria-hidden="true"`, so assistive technologies no longer meet an unnamed clickable region; Escape and the close button stay the named ways out.

## 0.18.0

### Minor Changes

- 753ccf8: `cw-chart`: a color per bar and a visible table.
  
  - `barColor` (`CwChartBarColor`): the data color of each vertical or horizontal bar from its
    entry, series and index; a `null` answer keeps the series' color (the current sprint of the
    velocity chart). The legend, the tooltip and the data table keep the series' color.
  - `view` (`CwChartView`, two-way: `chart` or `table`) shows every value in a visible
    `table[cwTable]` in place of the plot; `tableToggle` draws the « Afficher le tableau » /
    « Afficher le graphique » ghost button above it (`showTableLabel`, `showChartLabel`, and the new
    optional `showTable` and `showChart` of `CwChartLabels`). Style hook `data-view`.
- 753ccf8: `cw-data-table`: header titles, and columns declared after the first rendering.
  
  - `headerTitle` on `cw-data-table-column` and `CwColumnDef`: the header's `title` (« Trier par
    Statut », « Champ personnalisé · Points »), never its accessible name.
  - Fix: a `cw-data-table-column` the consumer creates in an `@for` (custom fields) with a bound
    `key` no longer throws NG0950 (« Input "key" is required but no value is available yet ») in a
    virtual table or at the first rendering: the table takes a column into account once its inputs
    are set.
- 753ccf8: `cw-heat-grid`: move the chips of a cell to another cell, with the pointer or the keyboard.
  
  - `dragItems` (off by default) makes each chip a CDK drag (at once with a mouse, after a 300 ms
    press on a touch screen) and each day cell a drop target; the cell under the chip and its row
    header are tinted (`data-drop-target`).
  - `itemDrop` emits `CwHeatGridItemDrop<T>`: the item, its `source` and its `target` cell
    (`CwHeatGridCellRef<T>`, row and column). The grid moves nothing itself; a drop on the chip's own
    cell, or a release outside every cell, emits nothing.
  - Keyboard path: while `dragItems` is on, the chip template's context gives `move()`. Bound to a
    control of the chip (a « Déplacer » menu item, a key), it focuses the chip's cell; the arrows
    choose the target cell, Enter or Space drops it there with the same `itemDrop`, Escape or leaving
    the grid cancels. Each step is announced politely with the new optional labels `moveStart`,
    `moveDone` and `moveCancel`.
- 753ccf8: `cw-kanban`: a card actions slot, so a card menu has a visible trigger on touch screens.
  
  - New `CwKanbanCardActionsDef` (`ng-template[cwKanbanCardActions]`) and its context
    `CwKanbanCardActionsContext<T>`: `$implicit` (the item), `selected`, `tabIndex` (0 on the card
    holding the board's tab stop, -1 elsewhere) and `openMenu(trigger, focusFirst?)`, which opens the
    board's `cardMenu` on that card against the trigger.
  - The slot is drawn over the card's top right corner, beside the focusable card rather than inside
    it (no nested control; its click does not open the card), visible on hover and focus and always
    on a coarse pointer. Boards without the slot render as before.
- 753ccf8: `cw-meter`: data tones, a header with a leading element and its note, and a value held in range.
  
  - `tone` (`CwMeterTone`, `chart-1` … `chart-5`) paints the fill of a `bar` or `segmented` gauge,
    and `CwMeterSeries.tone` a part of a `stacked` gauge and its swatch, with a data color (a
    person's color); the zone, its note and its icon are unchanged.
  - New `CwMeterLeadingDef` (`ng-template[cwMeterLeading]`): content before the header label (an
    avatar); `notePlacement="header"` (`CwMeterNotePlacement`) writes the note beside the label, still
    describing the meter.
  - Fix: `aria-valuenow` is held within `[min, max]` (an overloaded person read `7` over a `max` of
    `6`); `aria-valuetext` keeps the real amount.
- 753ccf8: `cw-progress`: `expected` draws a decorative tick over the track where the progress is expected by
  now (the goals of the mockup), clamped to the range; say what it means in `valueText` or in
  visible text.
- 753ccf8: `cw-stat-group`: `layout="responsive"` (`CwStatGroupLayout`) lays the stats out two by two with
  inner borders below 1024 px and in one row from 1024 px, as the home, dashboards and goals of the
  mockup; `row`, the default, is unchanged. Style hook `data-layout`.
- 753ccf8: `cw-stat`: an icon before the label and a value tone.
  
  - New `CwStatIconDef` (`ng-template[cwStatIcon]`): a decorative icon before the label at 14 px
    (the timesheet figures of the mockup).
  - `valueTone` (`CwStatValueTone`: `default`, `positive`, `negative`) colors the value in jade or
    grenat (the mockup's `En retard` count), with the `data-value-tone` style hook.
- 753ccf8: `cw-timeline`: a label beside the bars, subtask rows, and the duration of milestones and undated
  items.
  
  - New `CwTimelineBarLabelDef` (`ng-template[cwTimelineBarLabel]`, context
    `CwTimelineBarLabelContext`: the item and its drawn dates): decorative content after a bar's end
    (before its start near the right edge), next to the name that does not fit and the late mark,
    such as the assignees' avatars of the mockup's Gantt.
  - `CwTimelineItem.depth` (0 by default) nests a row: its name cell is indented by 20 px per step
    and its `aria-level` grows by the depth. `CwTimelineNameContext` gains an optional `depth`.
  - `CwTimelineItem.milestone`: with `showDuration`, its duration reads `milestoneDuration`
    (« Jalon ») instead of « 1 j ». An undated item now shows `undatedDuration` (« — », the mockup's
    Gantt) in the duration column, where nothing was written; set it to an empty string to keep the
    column blank. Both texts are new optional members of `CwTimelineLabels`.

## 0.17.0

### Minor Changes

- 4d146f7: Add `cw-number-field`, a number chosen by steps or typed (the seat count of the billing settings,
  mockup `Organisation.dc.html`).
  
  - New entry point `@cadenway/ui/components/number-field`: `CwNumberField`, `CwNumberFieldSize`,
    `CwNumberFieldLabels`, `CW_NUMBER_FIELD_LABELS` and `provideCwNumberFieldLabels`.
  - A decrement button, a numeric input and an increment button welded like a `cw-button-group`,
    in its `sm`, `default` and `lg` heights. `[(value)]` is `number | null`; `min`, `max` and `step`
    (1 by default) bound and snap the value, which is committed on blur, on Enter and before a step,
    clamped to the bounds; an empty input commits `null`. Typed text other than digits, a permitted
    minus sign and a decimal separator (when `step` or `min` is fractional) is refused.
  - The input is a `role="spinbutton"` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`, and
    the only Tab stop: ↑ ↓ step, Page Up and Page Down step ten times, Home and End reach `min` and
    `max` when set. The buttons keep the focus in the input and are disabled at the bounds.
  - `disabled`, `readonly`, `invalid`, `touched`, `required`, `ariaLabel`, `ariaLabelledBy`,
    `ariaDescribedBy` and `id`; Signal Forms (`[formField]`, receiving the field's `min` and `max`),
    Reactive and template-driven forms.
  - The button names default to English (`Decrease`, `Increase`): override them with the
    `decrementLabel` and `incrementLabel` inputs, or for an application or subtree with
    `provideCwNumberFieldLabels`.

## 0.16.0

### Minor Changes

- fadb29d: Start the calendar weeks on any day, so an application can follow an account's week-start preference.
  
  - `@cadenway/ui/components/calendar` exports `CwWeekday` (`0 | 1 | 2 | 3 | 4 | 5 | 6`, the
    `Date.getDay()` numbering: 0 Sunday, 1 Monday … 6 Saturday). `CwWeekStart` widens from `0 | 1`
    to `CwWeekday`, and so does `CwCalendarWeekStart` of `@cadenway/ui/components/calendar-view`.
  - `cw-calendar` and `cw-calendar-view`: `weekStartsOn` accepts any `CwWeekday`. The weekday
    headers, the rows of the month grid (leading and trailing days of the neighbouring months), the
    days of the week view and its title, and Home and End follow that day. `showWeekends=false` keeps
    the order without Saturday and Sunday. Monday (1) stays the default; Monday and Sunday weeks are
    unchanged.
  - `cw-calendar` with `showWeekNumbers` names each row by the ISO week that holds most of its days
    (its middle day). Monday and Sunday rows show the same numbers as before; a row starting on
    Thursday no longer shows the following week's number.
  - `cw-calendar-view`: the name of a week grid that crosses months gives the first day its month
    (« Semaine du 28 novembre au 4 décembre 2026 », was « Semaine du 28 au 4 décembre 2026 »), and
    its year too across the new year (« Semaine du 26 décembre 2026 au 1 janvier 2027 »). `{to}` of
    `weekGrid` is now formatted by the locale with its year (« November 15, 2026 » in `en-US`, was
    « November 15 2026 »); French names within one month are unchanged.
  - `cw-date-picker`: new `weekStartsOn` input (`CwWeekStart`, Monday by default), passed to the
    calendar of its panel.

### Patch Changes

- fadb29d: Keep the @ng-icons icon sets on the minor of the @ng-icons/core the application installs.
  
  An @ng-icons icon set requires the core of its own minor (`@ng-icons/phosphor-icons@36.2.0` wants
  `@ng-icons/core@^36.2.0`). The caret ranges let a fresh install take a newer icon set than the
  application's core, an unmet peer. `@cadenway/icons` now depends on `@ng-icons/flag-icons`,
  `@ng-icons/phosphor-icons` and `@ng-icons/svgl` `~36.1.0`, and `@cadenway/ui` on
  `@ng-icons/phosphor-icons` `~36.1.0`. Their `@ng-icons/core` peer becomes `^36.1.0`, the floor the
  36.1 icon sets already required (the webapp and the public site declare `^36.1.0`).

## 0.15.0

### Minor Changes

- 2f7f208: Align a third batch of bricks with the mockup (`App.dc.html`, `Compte.dc.html`).
  
  - `cw-combobox`: new `minWidth` input (type `CwComboboxMinWidth`, the `CwMenuMinWidth` scale of
    `cw-menu`: `32` 128 px to `72` 288 px), a floor for the panel beyond the trigger's width,
    never more than the viewport less 16 px and none in a phone sheet. Unset by default: the panel
    stays at least as wide as its trigger.
  - `cw-calendar-view`: the month grid sizes each week to the lines its fullest day uses (bar
    lines, pills and « +n autres », up to `maxPerDay`) instead of giving every week the height of
    `maxPerDay` lines. A week with at most two lines keeps the variant's minimum (96 px outlined,
    76 px default); a fuller week grows 30 px (outlined) or 22 px (default) a line, so no item is
    clipped and the bars across days keep their lines. A bar across days is now positioned on its
    line over the days it covers: its `absolute` lost to the pill's `relative`, which left it in
    the flow of its first day, one day wide and clipped. Now that a bar can be grabbed on any of its
    days, a pointer drag moves it by the days between the day it was grabbed by and the drop day
    (a Monday–Wednesday bar grabbed on Tuesday and dropped on Wednesday starts on Tuesday), and a
    drop back on that day emits no `itemMove`. Pills, blocks and keyboard moves keep moving the
    item's start onto the target. An item or outside item released outside every day and slot is
    left where it is (no `itemMove`, no `itemSchedule`). During a drag, bars let the pointer through
    to the days they cover, so an item can be dropped on a day under a bar; they stay clickable
    otherwise.
  - `cw-card`: a standard card holding a `cw-card-footer` drops its bottom padding, and the footer
    frames itself with `py-3` (12 px above and below its content, the mockup's `Compte.dc.html`
    blocks) instead of 12 px above and the card's 16 px below. Cards without a footer and `sm`
    cards are unchanged.

## 0.14.0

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

## 0.13.0

### Minor Changes

- acb58bf: Align several bricks with the mockup (`App.dc.html`).
  
  - `cwButton`: each size now sets its icon size once. `xs` and `icon-xs` draw 14 px icons again; the shared 16 px declaration used to win over theirs. The other sizes keep 16 px.
  - Menu: the chosen `cwMenuItemRadio` shows the same check on the right as a `selected` `cwMenuItem`, in place of the dot in a left slot; radio items lose their `pl-8` inset, so a leading icon or dot lines up with the other items, and radio group labels no longer need `inset`. The submenu chevron is 14 px. New `cw-menu-item-value` (`CwMenuItemValue`): the current value at the end of an item (« Thème … Sombre »); on a submenu trigger the chevron follows it at the right edge instead of sharing the free space with it. Triggers without a value keep their chevron at the right.
  - `cwSidebarItem`: the current item is violet, `bg-primary/5` with `text-primary` and `font-medium`, and still shows the Fill icon; its count stays muted and regular. The icon rail's current item takes the same tint.
  - `cwPopoverTrigger`: the grey veil of an open trigger is now a fallback that yields to any state style of the host, such as the violet `aria-expanded` tint of a `cwAppRailItem`; it still covers a button's plain background.
  - `cwKbd` and `cw-shortcut`: new `size="xl"`, 24 px keys with 12 px text for the keyboard shortcuts dialog. `sm` remains the command palette footer key. The default is unchanged.
  - `cw-chart`: new `size="lg"` (192 px plot, 12 px axis text, single-series bars up to 36 px wide with 4 px corners), `current` (the `x` of the category still in progress, drawn at 45 % opacity) and `valueLabels` (`none` by default, `all`, or `peak` for the highest bars and the current one, as on the dashboards' weekly completion card). Value labels come one per category: the stack total when stacked, else the category's highest value; a category at 0 is labelled on the baseline, one without any value is not, negative values (not drawn) are never labelled, so a category whose highest value is negative or a stack with a negative part gets no label, labels stay inside the plot (edge ones slide inward), a label that would touch its left neighbour is dropped, and with `markers` the plot leaves room for the marker labels above the values. New type `CwChartValueLabels`. Other sizes keep their geometry.
  - `cw-avatar`: the presence dot overhangs the bottom right corner by 2 px and is larger (12 px on a 32 px avatar). The new `ring` input (`background` by default, `canvas`, `popover`, `card`, `sidebar`) colors its ring after the surface the avatar sits on. New type `CwAvatarRing`.

## 0.12.0

### Minor Changes

- e82cc55: Add an optional `closeOnNavigation` input to `cw-dialog`. The CDK closes a dialog on a browser Back or Forward (`popstate`); set the input to `false` for a dialog that must stay open through history navigation, such as a full-screen flow whose consumer binds `[open]` one way, or to `true` to close on navigation whatever the application configures. Left unset (the default), the CDK default and any application `DEFAULT_DIALOG_CONFIG` apply, exactly as before. The value is read when the dialog opens. A navigation close still sets `open` to false and emits `closed` with the reason `action`. `cw-sheet` and `cw-alert-dialog` keep following the CDK default and `DEFAULT_DIALOG_CONFIG`.
  
  Fix the focus after a navigation close of `cw-dialog` and `cw-sheet`: they no longer keep the trigger that opened them, so reopening one through `[(open)]` returns the focus to the element focused before it opened, not to that old trigger.
  
  Fix NG0950 in `cw-radio-group` when its items come from a `@for` and the checked item is not the first one rendered, or no item is checked. The group placed its Tab stop by reading the required `value` of every item from the template of the first item, before Angular had set the inputs of the next ones. Each item now marks when its `value` is set, through a component effect and an internal `hasValue` signal, the mechanism `CwToggleGroupItem.hasValue` already uses; until then the group leaves the item out of its Tab stop. Selection, roving tabindex and arrow keys are unchanged.

## 0.11.0

### Minor Changes

- f85d906: Add the bricks the onboarding assistant needs. All additions are opt-in; existing defaults are unchanged.
  
  - `cw-dialog`: new `size="screen"`. The panel fills the overlay container edge to edge on the canvas surface, with no border, radius, shadow, padding or backdrop, and without the scrollbar overflow of `100vw`. The body fills the height, scrolls as a focusable region and stays unpadded; with `scrollable`, the header and footer are also pinned. The consumer lays out the content. Focus trapping, Escape, the close button and `cwDialogClose` behave as at the other sizes. Changing `size` while the dialog is open, to or from `screen`, resizes the window and shows or hides the backdrop in place, without closing it. `CwDialogSize` gains `'screen'`.
  - `cw-stepper`: new `variant` input, `'default' | 'segments'`, and its `CwStepperVariant` type. `segments` draws the steps as a segmented progress bar: one bar per step with the label below. The state follows the position alone: the bars are filled up to the current step, later steps are empty and read "to do", and a step in error is red; `completed` does not change it. No step is clickable, and the stepper writes no "Step n of N" line, so the consumer writes it. The current step's description shows under the bar. The current step keeps `aria-current="step"`, every step keeps its hidden state text, and `next()` and `previous()` still announce the change. `segments` ignores `orientation` and `size`.
  - `cw-radio-group-item`: new `indicator` input, `true` by default. With `variant="card"`, `[indicator]="false"` hides the radio dot. The card then shows its selection by its fill and border alone and draws the cues the dot carried: the focus ring, the dimming without hover veil when disabled, and the destructive border when invalid. The radio stays the focused, announced control.

## 0.10.0

### Minor Changes

- 68f3a11: Add the `md` and `xl` sizes to `cw-dialog` (`CwDialogSize`). `md` is 512 px (`max-w-lg`), between `default` (448 px) and `lg` (672 px), for the Space statuses, sharing and keyboard shortcuts dialogs of the mockup `App.dc.html`. `xl` is 896 px (`max-w-4xl`), between `lg` and `full`, for its sprint report and custom fields dialogs. Existing sizes and the default are unchanged; under 768 px the window still fills the screen.

### Patch Changes

- 68f3a11: Fix NG0950 in `cw-toggle-group` when its items come from a `@for` and the item that is on is not the first one rendered. The group placed its Tab stop by reading the required `value` of every item from the host bindings of the first item, before Angular had set the inputs of the next ones. Items now report when their `value` is set (`CwToggleGroupItem.hasValue`), and until then the group treats them as off. Selection, roving tabindex and keyboard behavior are unchanged.

## 0.9.0

### Minor Changes

- 6fe94ea: Add the data bricks of the list views (workload, sheet, activity, sprint report):
  
  - `cw-data-table`: a sticky footer row of per-column aggregates, from a `footer` function on a
    column or an `ng-template[cwFooterCell]` (`CwFooterCellDef`, `CwFooterCellContext`), reached with
    the arrows; and a `rowContextMenu` input that opens a `cw-menu` on a data row with a right click, a
    long press, Shift + F10 or the Menu key, the row given as the menu's `data()`.
  - `cw-chart`: `markers` (`CwChartMarker`), vertical reference lines with a label such as « today »,
    described to screen readers; `maxSeries`, `othersLabel` and `othersColor`, which sum the series
    past the limit into one « Autres » series (`CW_CHART_OTHERS_KEY`). New `othersLabel` and `marker`
    texts in `CwChartLabels`.
  - New `@cadenway/ui/components/heat-grid`: `cw-heat-grid`, a rows × columns load grid (person × day)
    with load levels, item chips (`ng-template[cwHeatGridChip]`), a day popover, row headers with an
    avatar, a total column with a `cw-meter` (`ng-template[cwHeatGridTotal]`), grid keyboard navigation
    and `provideCwHeatGridLabels`.
  - New `@cadenway/ui/components/activity-feed`: `cw-activity-feed`, a list of activity entries with an
    actor avatar or icon, a rich-text summary, a quote, a detail template, a time, optional grouping by
    day and `provideCwActivityFeedLabels`.
  
  Existing defaults are unchanged; the new texts have French defaults, from the mockup where it has the wording.
- 0de9114: Add the planning hooks the webapp board, calendar and Gantt views need, every one additive and off by default:
  
  - `cw-kanban`: `addRequest` (`CwKanbanAddRequest`: `column`, `lane`) on « + », the footer, the empty-column button and N, with `quickAdd=false` to turn the inline quick add off; `cardMenu` and `columnMenu` take a `cw-menu` opened by a right click, Shift + F10 or the Menu key, on the item or the `CwKanbanColumn` (`data()`); the `ng-template[cwKanbanColumnMenu]` header slot (`CwKanbanColumnMenuDef`, `CwKanbanColumnMenuContext`); `loading` draws a column skeleton. New optional `loading` text.
  - `cw-calendar-view`: outside items (an undated side panel) are scheduled by dropping them on a day from a `cdkDropList` connected to `dropListIds()`, or with the keyboard through `scheduleWithKeyboard(data, label)`; both emit `itemSchedule` (`CwCalendarItemSchedule`: `data`, `date`, `allDay`). `dayMenu` takes a `cw-menu` opened on a day or slot with a `CwCalendarDayMenuData`; `loading` draws a grid skeleton. New optional `loading` and `scheduled` texts.
  - `cw-timeline`: `showDuration` adds a duration column; `ng-template[cwTimelineName]` (`CwTimelineNameDef`, `CwTimelineNameContext`) replaces the name cell content; `fit()` fits the scale and window to the dated items; `milestoneDisplay="lines"` (`CwTimelineMilestoneDisplay`) draws full-height milestone lines with a ruler marker; `showOffWindow` marks bars outside the window with a chip that brings them into view (also Enter on the row); `loading` draws a skeleton and an empty timeline shows the `empty` text. New optional `durationHeader`, `duration`, `reveal`, `fitted`, `loading` and `empty` texts.
  
  The new texts default to French, from the mockup (`App.dc.html`) where it has the wording; the label constants are now typed `Required<…>`.

## 0.8.0

### Minor Changes

- 2929a60: Add the follow-ups the webapp list view needs, every one additive:
  
  - `cw-data-table`: `groups` declares groups (`CwGroupDef`: `value`, optional `label` and `count`) with `groupBy`; they render in order before the undeclared values, even without a loaded row (and instead of the empty state), and their header reads the declared count. `nearEnd` fires in `virtual` mode when the rendered window comes within `nearEndThreshold` lines (10 by default) of the last line, once per approach. `rowMotion` selects the built-in row entrance animation. `phoneLayout="grid"` keeps a compact grid of the first data column and the `phoneColumns` under its header below 768 px (`cards` stays the default). `addRow` ends each open group with an « Ajouter une tâche » row that emits `rowAdd` with the group value; its label is the new optional `addRow` text of `provideCwDataTableTexts`. New types `CwGroupDef` and `CwDataTablePhoneLayout`.
  - `cw-tabs`: a tab or panel created by a `@for` in the same change that makes it active no longer throws NG0950; the set ignores it until its `value` is bound.
  - `cw-popover`: `size="xl"` (384 px) and `padding="none"`, which hands the inner spacing to the content (the inbox panel of the mockup). New type `CwPopoverPadding`.
  - `cw-avatar`: the `dnd` (« ne pas déranger », a bar across the dot) and `invisible` (a hollow dot) presences, read through the new optional `dnd` and `invisible` labels of `provideCwAvatarLabels`.

## 0.7.0

### Minor Changes

- ba33b3b: Add `phoneLayout` to `nav[cwAppRail]`: `tab-bar` (the default, unchanged) turns the rail into the bottom tab bar below 768 px; `column` keeps the 56 px column at every width, with its separators, groups and `desktopOnly` items, as the settings screens of the mockup do (`Compte.dc.html`, `Organisation.dc.html`); the column scrolls when it is taller than a short or landscape phone screen. The parts follow the layout through the rail's `data-phone-layout` attribute, so they also work when projected through a wrapper component; used outside a `nav[cwAppRail]`, a part no longer changes below 768 px. New type `CwAppRailPhoneLayout`.
- 5248f10: Add two opt-in inputs to `cw-sidebar` for the application shell of the mockup (`App.dc.html`). `overlayBelow="lg"` (default `md`, the phone drawer only) also floats the expanded sidebar over the content between 768 and 1023 px, with a `shadow-md`: it starts hidden there instead of showing the icon rail, closes on Escape and on a click outside it (a transparent backdrop), stays open when an item is followed, and opens again when the window grows back to a desktop width. `backdrop="container"` (default `viewport`) makes the backdrop `absolute` inside the nearest positioned ancestor instead of `fixed` over the viewport, so it leaves out the bottom tab bar of `cw-app-rail`; use it with `overlayBelow="lg"` when controls sit beside the content panel. When a floating sidebar (the phone drawer or the tablet overlay) closes with the focus inside it, however it closes, the focus now goes back to the element that opened it, or to a visible toggle outside it, instead of staying in the inert navigation. The phone and tablet media queries now use Tailwind's rem breakpoints (`48rem`, `64rem`), so the script and the classes switch together whatever the default font size. New types `CwSidebarOverlayBelow` and `CwSidebarBackdrop`.

## 0.6.0

### Minor Changes

- 6ee2f56: Add `virtual` to `cw-data-table` for long lists (the List and Sheet views): only the lines in view plus ten above and below are rendered, between spacer rows that keep the scrollbar to the full list. Rendered rows and group headers are measured on every layout and observed for later size changes; scrolling stays anchored as estimates change. Unmeasured desktop rows use 32, 36 or 44 px and group headers use 28, 32 or 36 px by density; below 48rem, unmeasured lines use the mean of measured heights of their kind. Keyboard navigation reaches the selection banner and expanded rows, while active, focused and editing rows remain rendered. The table requires a bounded height, such as a fixed height or a flex parent with `min-h-0`. Virtual rows have no entry motion, and column auto-fit measures rendered cells only.

## 0.5.0

### Minor Changes

- 2ae2174: Add the `@cadenway/ui/components/password-strength` entry point, the strength of a new password as the mockup shows it under the field (`Inscription.dc.html`, `Reinitialisation.dc.html`): `cw-password-strength` (`exportAs` `cwPasswordStrength`) draws a `cw-meter` in `segmented` with one notch per rule (its value text is the level) and the list of rules, each read as met or not; `cw-password-strength-level` (`for`) writes the level (« Trop court » to « Excellent ») in a polite live region next to the field label. `value` is the password, `minLength` (12 code points, as the identity service's policy) sets the length rule and `rules` replaces the four default rules (length, upper and lower case, a digit, a symbol, read in Unicode, built by `cwPasswordRules`). The level follows the share of rules met, whatever their number, and its `tone` (weak, fair, good) follows the level. `score`, `total`, `level`, `tone`, `empty` and `rulesId` (for the field's `aria-describedby`) are readable; the meter never validates. Texts come from `provideCwPasswordStrengthLabels` over `CW_PASSWORD_STRENGTH_LABELS`.
- d544e0c: Add the `@cadenway/ui/components/split-button` entry point, the two-part button of the task status in the mockup (`App.dc.html`): `cw-split-button` runs a quick action from its main half (out `triggered`; named by the required `label`, titled by `tooltip`, its content the visual of the current value, a → hint on hover and focus with `arrow`; with `opensMenu` it opens the menu instead) and opens the projected `cw-menu`, placed against the whole button, from its caret half, a menu button named by `menuLabel` (« Plus d’options » by default, `provideCwSplitButtonLabels` over `CW_SPLIT_BUTTON_LABELS`). The main half grows when the button is stretched. `disabled` disables and dims both halves and closes an open menu.

## 0.4.0

### Minor Changes

- b0651f2: Add the `@cadenway/ui/components/app-rail` entry point, the applications rail of the app shell (mockup `App.dc.html`): `nav[cwAppRail]` (named by `ariaLabel`), `cw-app-rail-group` (`desktopOnly`), `cw-app-rail-separator`, `cw-app-rail-footer` (pushed to the bottom) and `a` or `button[cwAppRailItem]`. An item is a 36 px icon button whose content is its label (hidden on screen, its accessible name and its tooltip, shown on the right on hover and keyboard focus; `tooltip`, `shortcut`), `current` for `aria-current="page"`, the violet tint and the filled icon (`activeIcon`, by default the Fill weight), a `badge` read after the label (`badgeLabel`), the `primary` variant of the organization switcher, and a `[cwAppRailItemMedia]` element (initials, an avatar) when it has no icon. From 768 px the rail is a 56 px column; below, a 56 px tab bar fixed at the bottom of the screen, without the separators and the `desktopOnly` groups and items.
- c2b99ac: Make every French default text of the bricks injectable, so an application can provide its own copy (for example English source text translated with `$localize`) once for the whole tree, a route or a component subtree. Each entry point that writes text exports a `Cw<Entry>Labels` type, its French defaults `CW_<ENTRY>_LABELS` and a `provideCw<Entry>Labels(labels | () => labels)` provider (`provideCwDataTableTexts` for the data table; tracker, entry form and entry list providers for the time tracker; zone and file providers for the dropzone; message, thread and tone providers for the message). Provided texts merge over those of the parent injector, then over the French defaults; a brick's text inputs and `labels` input still override them. `injectCwStatusLabels` and `injectCwPriorityLabels` return the status and priority words in effect, used by the badges and the timeline. Hard-coded texts that no input could change (toast « Annuler », attachment and avatar states, key names of shortcuts, result counts, pagination and stepper texts…) are now part of these labels. The French defaults are unchanged: an application that provides nothing renders exactly as before.
- 9bfee0d: Make the locale of every date, number and file size written by the bricks injectable with `provideCwLocale(locale | () => locale)` from `@cadenway/ui/core`, so an English application gets English months, weekdays, times, relative times, numbers and sizes once for the whole tree, a route or a component subtree. The function form runs once in an injection context, for example `provideCwLocale(() => inject(LOCALE_ID))` to follow Angular's locale. It covers the avatar initials, block editor matching, chart, checklist due dates, data table dates and sorting, filter chip dates, message times, meter, pagination, stat, time tracker and time entry list, timeline ruler and periods, attachment and dropzone sizes (« Mo » in French, « MB » elsewhere). The `locale` inputs of `cw-calendar`, `cw-calendar-view` and `cw-date-picker` default to the provided locale and still override it; the date picker's typed date and its default hint (`inputPlaceholder`) now follow the order and separators of that locale (« mm/dd/yyyy » in `en-US`), always in the Gregorian calendar with Latin digits so the shown date parses back. Without a provider the locale stays `fr-FR`: an application that provides nothing renders exactly as before. Texts (« sur », « depuis », « du … au ») are not part of the locale.
- 9fc1441: Add the `lockup` variant to `cw-logo`: the mark followed by the « Cadenway » wordmark (bold, `-0.035em` tracking, in the ink color), as in the mockup's sign-in header. The wordmark and the gap scale with `size` (16 px and 8 px next to a 24 px mark). The lockup is one image named « Cadenway », hidden as a whole with `decorative`. `variant` still defaults to `mark`.
- efecf22: Add the `@cadenway/ui/components/sheet` entry point: `cw-sheet`, a panel docked to an edge of the screen above a backdrop (Sheet sheet), with `[cwSheetTrigger]`, `cw-sheet-header`, `h2[cwSheetTitle]`, `p[cwSheetDescription]`, `cw-sheet-body`, `cw-sheet-footer` and `button[cwSheetClose]`; `side` right (`animate-sheet-in`), left, top or bottom (`animate-drawer-in`), `size` sm, default, lg or full, `showClose`, `closeOnEscape`, `closeOnOverlayClick`, `closeLabel`, a two-way `open` and a `closed` output carrying the reason. Built on CDK Dialog like `cw-dialog`: focus trap, scroll block, focus returned to the trigger. Its close label is French by default and replaced with `provideCwSheetLabels`, like the other bricks.
  
  Add `provideCwPhoneSheets` to `@cadenway/ui/core`: an application that provides it gets, below 768 px, the panels of `cw-menu`, `cw-popover`, `cw-select` and `cw-combobox` docked above the bottom tab bar, full width between 8 px gutters (mockup `App.dc.html`). Opt-in: without the provider every brick behaves as before.

## 0.3.1

### Patch Changes

- fc97fac: Share the Markdown grammar between the renderer and Block Editor through UI core. The Markdown entry point continues to re-export the existing compatibility symbols.

## 0.3.0

### Minor Changes

- 1f32819: Allow consumers to format message and thread timestamps while keeping the existing French display by default.
- 1f32819: Add the `@cadenway/ui/components/accordion` entry point: `cw-accordion` (`type` single or multiple, `collapsible`, `[(value)]`, `variant` default or card), `cw-accordion-item` (`value`, `disabled`; wraps its trigger in an `h3`), `button[cwAccordionTrigger]` (chevron, ripple, `aria-expanded`, `aria-controls`; ↓ ↑ Home End between triggers through the CDK `FocusKeyManager`) and `cw-accordion-content` (a `region` named by its trigger, grid rows animation, `inert` when closed).
- 1f32819: Add `@cadenway/ui/components/alert-dialog`: `cw-alert-dialog` (`role="alertdialog"`) with its trigger, media, title, description, cancel and action buttons; `default` and `destructive` variants, `sm` and `default` sizes, the typed confirmation of `confirmText` (« Pour confirmer, saisissez … »), the list of the items concerned (eight, then « + n autres »), `pending`, and `confirm` and `cancel` outputs. The focus starts on « Annuler »; a backdrop click never closes it.
- 1f32819: Add `@cadenway/ui/components/alert`: `cw-alert` with its title, description and actions; four tones (info, success, warning, destructive), a compact size, and dismissal by button or Escape.
- 1f32819: Add the `@cadenway/ui/components/attachment` entry point: `cw-attachment` (image, PDF, file and link types
  detected from the MIME type or the name, thumbnail, French sizes, done, uploading, processing and
  error states, card, compact chip and vertical thumbnail, download or open, retry, cancel and
  « Retirer »).
- 1f32819: Add `@cadenway/ui/components/autocomplete`: `input[cwAutocomplete]` (`CwAutocompleteTrigger`) with `cw-autocomplete`, `cw-autocomplete-group` and `cw-autocomplete-option`; suggestions while typing that keep the free text, a `trigger` character for mentions, `minLength`, `loading`, the typed part in bold, and the field's native value accessor.
- 1f32819: Add the `@cadenway/ui/components/avatar` entry point: `cw-avatar` (photo, initials or fallback icon, presence
  dot, deactivated state, hidden name), `cw-avatar-group` (stack with « +N » beyond `max`) and
  `button[cwAvatarAdd]` (« Non assigné »).
- 1f32819: Add `@cadenway/ui/components/badge`: `CwBadge` on `span`, `a` or `button` (six variants, two sizes), and the
  `cw-status-badge` and `cw-priority-badge` compositions built on the status and priority icons.
- 1f32819: Add `@cadenway/ui/components/banner`: `cw-banner` and `cw-banner-actions`; five tones, inline and top placements, and a dismissal remembered in `localStorage` through `dismissKey`.
- 1f32819: Add the `@cadenway/ui/components/block-editor` entry point: `cw-block-editor`, rich text editing stored as
  Markdown (`[(value)]`, Signal Forms and value accessor) on headless Tiptap, with the formatting
  toolbar of the mockup, the « / » block menu (ten block types), « @ » mentions, a link panel,
  Ctrl + B, I, U, E, K and Ctrl + Entrée. It reads and writes the grammar of `cw-markdown`. Only this
  entry point (and the comment composer built on it) loads the editor engine.
- 1f32819: Add the `@cadenway/ui/components/breadcrumb` entry point: `nav[cwBreadcrumb]` (`size` `default` or `sm`, `separator` `chevron` or `slash`, `maxItems` = 4, `ariaLabel` = Fil d'Ariane, `ellipsisLabel` = Niveaux masqués), `a[cwBreadcrumbLink]` (and `button[cwBreadcrumbLink]` for a level with a menu), `span[cwBreadcrumbPage]` (`aria-current="page"`, truncated past 192 px with a tooltip), `cw-breadcrumb-separator` and `cw-breadcrumb-ellipsis`. The levels are written flat and laid out as an ordered list; past `maxItems` the middle levels fold into « … », which opens a `cw-menu` of the hidden levels.
- 1f32819: Add the `@cadenway/ui/components/bubble` entry point: `cw-bubble` (five variants, four tones, two sizes,
  `start` and `end`), `cw-bubble-group` (tightened corners), `cw-bubble-quote`, `cw-bubble-reactions`,
  `button[cwBubbleReaction]` and the `CW_BUBBLE_DEFAULTS` token a container uses to give its bubbles a
  variant, a side and a position.
- 1f32819: Add the `@cadenway/ui/components/button-group` entry point: `cw-button-group` (welded buttons, horizontal or
  vertical, nested groups), `cw-button-group-separator` and `cw-button-group-text`.
- 1f32819: Add `@cadenway/ui/components/calendar-view`: `cw-calendar-view`, a generic calendar (`items` of any type, `trackBy`, `itemLabel`, `itemSpan`) with the item content given by `ng-template[cwCalendarItem]` (`CwCalendarItemDef`). Month view (six weeks from Monday, `maxPerDay` lines then « +n autres » and the day popover, bars across days) and week view (all-day row, `hours` in `slotMinutes` slots, blocks as tall as their duration, current time line); `showWeekends`; today marker; drag to reschedule with the CDK (`itemMove`, duration kept); `create` from « + », a double click on a slot or N; `open`; « Sans date » (`unscheduledOpen`); grid keyboard navigation (arrows, Home, End, Page Up, Page Down, T, M, S, N) and keyboard move announced through the CDK `LiveAnnouncer`; `readonly`.
- 1f32819: Add `@cadenway/ui/components/calendar`: `cw-calendar`, the month calendar with the week on Monday, single day or range selection (`[(selected)]`, `[(month)]`), `min`, `max` and `disabledDates`, ISO week numbers, month and year lists, French names from `Intl.DateTimeFormat`, grid keyboard (arrows, Home, End, Page Up and Down), Signal Forms and value accessor support.
- 1f32819: Add the `@cadenway/ui/components/card` entry point: `cw-card` (sizes `default`, `sm`; `interactive`; `selected`) and its parts `cw-card-header`, `-title`, `-description`, `-action`, `-content`, `-footer`. The task card is built by the web application on top of it.
- 1f32819: Add `@cadenway/ui/components/chart`: `cw-chart`, dashboard charts drawn in SVG without a library (grouped and stacked bars, horizontal bars on a capacity track, lines, areas with a dashed reference, ring) in the `chart-1` … `chart-5` colors, with a toggling legend, French number format, keyboard category navigation with a polite announcement, a hidden data table, and loading and empty states.
- 1f32819: Add `@cadenway/ui/components/checklist`: `cw-checklist`, `cw-checklist-item`, `cw-checklist-add` and `[cwChecklistItemMenu]`. A collapsible checklist with its « 3 / 9 » count and progress bar, items to tick (`[(checked)]`), to edit in place (click or F2, Enter, Escape, Tab nests), one level of sub-items, inline addition that stays open after Enter, « Masquer les éléments terminés » (`[(hideCompleted)]`), reordering by CDK drag-drop and from the keyboard (Space, arrows, announced), a default menu (Modifier, Ajouter un sous-élément, Convertir en tâche, Supprimer) and a `subtasks` variant whose status control is a consumer slot. The consumer owns the data: `itemAdd`, `itemMove`, `itemConvert`, `itemRemove`, `labelChange`.
- 1f32819: Add `@cadenway/ui/components/code-block`: `cw-code-block`, plain-text code with line numbers, highlighted lines, a diff mode and a copy button (CDK Clipboard) that turns into « Copié ».
- 1f32819: Add the `@cadenway/ui/components/collapsible` entry point: `cw-collapsible` (`[(expanded)]`, `disabled`, exported as `cwCollapsible`), the `[cwCollapsibleTrigger]` directive (`bare` on a `cwButton`, or the 36 px `row` of the List view; `aria-expanded`, `aria-controls`, `aria-disabled`), `cw-collapsible-content` (grid rows 0fr to 1fr with a fade, 300 ms `ease-snap`, `inert` when closed) and `cw-collapsible-chevron` (`down` turning 180°, `right` turning 90°). Every part carries `data-state="open|closed"`.
- 1f32819: Add `@cadenway/ui/components/combobox`: `cw-combobox` with `cw-combobox-group`, `cw-combobox-option` and `cw-combobox-empty`; a searchable single or `multiple` choice with accent-insensitive filtering on text and keywords, `creatable`, `loading`, a custom `filter`, announced result counts, and `[(value)]`, `[(open)]`, Signal Forms and `ControlValueAccessor` support.
- 1f32819: Add `@cadenway/ui/components/command`: `cw-command` and its parts (`input[cwCommandInput]`, list, group, item, separator, empty, loading, footer, match highlight) with a fuzzy filter by default, and `cw-command-dialog`, the `Ctrl K` palette in a CDK dialog.
- 1f32819: Add the `@cadenway/ui/components/comment-composer` entry point: `cw-comment-composer`, the comment editor of a
  task on `cw-block-editor` (full and compact variants, create and edit modes, « @ » mentions through
  `mentionSearch`, « / » commands, attachments as compact `cw-attachment`, send with Ctrl + Entrée,
  sending, error with Réessayer and disabled states).
- 1f32819: Add the `@cadenway/ui/components/context-menu` entry point: `[cwContextMenuTriggerFor]` opens a `cw-menu` from `@cadenway/ui/components/menu` at the pointer on a right click or a 500 ms long press, and on the focused element with Shift + F10 or the Menu key (`cwContextMenuData`, `cwContextMenuDisabled`; outputs `opened`, `closed`; `data-state="open|closed"` on the element). Editable fields keep the browser's menu.
- 1f32819: Add the `@cadenway/ui/core` entry point: the `CwRipple` press ripple and the `CwSwap` label
  animation shared by the bricks. Each brick ships as its own entry point (`@cadenway/ui/components/<brick>`).
- 1f32819: Add the `@cadenway/ui/components/data-table` entry point: `cw-data-table`, a grid of generic rows (`data`, `columns` or `cw-data-table-column` children with `ng-template[cwCell]` and `ng-template[cwCellEditor]`, `trackBy`) with multi-column sorting (`[(sort)]`, Shift + click), selection (`[(selection)]`, header checkbox with the mixed state, Shift ranges, `'all'` beyond the page), collapsible groups (`groupBy`, `groupOrder`, `[(collapsed)]`, `ng-template[cwDataTableGroup]`), three densities, skeleton rows, empty (`[cwDataTableEmpty]`) and error states, a single-tab-stop keyboard grid (arrows, Home / End, Page keys, Space, Enter, F2, Escape), inline editors (`cellEdit`), the selection bar `cw-data-table-bulk-bar` driven by the consumer's `bulkActions` (`bulkAction`), resizable, reorderable and hideable columns (`[(columnWidths)]`, `[(columnOrder)]`, `[(columnVisibility)]`), the `cw-data-table-pagination` footer built on `cw-pagination`, and cards under 768 px. Its French texts are `CW_DATA_TABLE_TEXTS`, overridable through `texts`.
- 1f32819: Add `@cadenway/ui/components/date-picker`: `cw-date-picker`, a button or a typed « jj/mm/aaaa » field that opens `cw-calendar` in a CDK overlay, with presets, « Effacer », an optional time, single or range mode, `[(value)]` and `[(open)]`, Signal Forms and value accessor support.
- 1f32819: Add `@cadenway/ui/components/dialog`: `cw-dialog` with `[cwDialogTrigger]`, its header, title, description, footer and `button[cwDialogClose]`; four sizes (sm, default, lg, full, full screen under 768 px), a scrollable body, `pending`, a two-way `open` and a `closed` output carrying the reason (escape, overlay, close, action). Built on CDK Dialog: focus trap, scroll block, focus returned to the trigger; Escape closes a popup open inside it first.
- 1f32819: Add the `@cadenway/ui/components/dropzone` entry point: `cw-dropzone` (drop, « parcourez » through a hidden
  native file input, paste; `accept`, `maxSize` and `maxFiles` checks with `filesAdded` and
  `filesRejected` reasons; drag-over and reject states; `default` and `compact`) and
  `cw-dropzone-file` (an upload row: queued, uploading with progress, done, error; cancel, retry,
  remove).
- 1f32819: Add the `@cadenway/ui/components/empty` entry point: `cw-empty` (variants `default`, `outline`; sizes `default`, `sm`) and its parts `cw-empty-header`, `-media` (with a `destructive` tone for loading errors), `-title`, `-description`, `-content`.
- 1f32819: Add `@cadenway/ui/components/field`: field sets, legends, groups, fields (vertical and horizontal) with
  labels, choice cards, titles, descriptions, errors and separators. A field wires `id`, `for`,
  `aria-labelledby` and `aria-describedby` to its control and deduces its invalid and disabled
  states from the bound form control.
- 1f32819: Add the `@cadenway/ui/components/filter-bar` entry point: `cw-filter-bar` (`[(filters)]`, `fields` required, `savedFilters`, `dirty`, `total`, `labels`; outputs `saveView`, `applySaved`, `saveFilter`, `manageSaved`) and `cw-filter-chip` (`[(filter)]`, `field`, `labels`; output `removed`), with `ng-template[cwFilterValue]` and `ng-template[cwFilterOption]`, the types `CwFilter`, `CwFilterField`, `CwFilterOperator`, `CwFilterOption`, `CwFilterValue`, `CwSavedFilter`, `CwFilterBarLabels` and the default French texts `CW_FILTER_BAR_LABELS`. Fields, operators and values are given by the consumer; operators and ticked values are edited in `cw-menu` menus, dates in a `cw-calendar` popover, texts in a popover field.
- 1f32819: Add `@cadenway/ui/components/inline-edit`: `cw-inline-edit`, a text that turns into a field at the same place and size (title, list name, short description). Reading, hover, keyboard focus, editing (text selected, « Entrée pour valider · Échap pour annuler »), saving (spinner, « Enregistrement… », `aria-busy`), error (the field reopens with the typed text), empty (placeholder) and read-only states; `multiline` validates with Ctrl + Enter; `[(value)]`, `[(editing)]`, `save` and `cancel`; a Signal Forms value control and a `ControlValueAccessor`.
- 1f32819: Add `@cadenway/ui/components/input-group`: a field and its addons in one border (inline and block addons,
  text, Button-based buttons, sizes `sm`, `default`, `lg`), focus halo, error and disabled states on
  the group.
- 1f32819: Add the `@cadenway/ui/components/input-otp` entry point: `cw-input-otp`, its groups, slots and separator. One
  native `autocomplete="one-time-code"` input carries the code (typing, paste, autofill), digits or
  alphanumeric, `[(value)]`, the `complete` output, Signal Forms and Reactive or template-driven forms.
- 1f32819: Add `@cadenway/ui/components/input`: `input[cwInput]` (sizes `sm`, `default`, `lg`; read-only, disabled and
  invalid states) on the native value accessor, with `aria-invalid` from the bound form control.
- 1f32819: Add the `@cadenway/ui/components/item` entry point: `cw-item`, `a[cwItem]` and `button[cwItem]` (variants `default`, `outline`, `muted`; sizes `default`, `sm`, `xs`; `[(selected)]`, `disabled`, `unread`), their parts, and `cw-item-group` with one tab stop and arrow navigation (CDK `FocusKeyManager`), selectable as a multi-selection listbox.
- 1f32819: Add `@cadenway/ui/components/kanban`: `cw-kanban`, a generic board (`columns`, `items` of any type, `trackBy`, `groupBy`, `itemLabel`, optional `lanes` and `swimlaneBy`) with the card content given by `ng-template[cwKanbanCard]` (`CwKanbanCardDef`), the empty-column text by `ng-template[cwKanbanEmpty]` and the lane marker by `ng-template[cwKanbanLaneMarker]`. CDK drag-drop between columns and swimlanes with a full-ink line or a dashed ghost as drop indicator and a lifted `rotate-1 shadow-lg` preview; work-in-progress limits (« 3/2 », « Limite de 2 dépassée », `wipExceeded`); foldable columns and swimlanes; the quick add (`created`, Enter keeps it open); `detailed` and `compact` densities; selection with Ctrl; keyboard move (Space, arrows, Space, Escape) announced through the CDK `LiveAnnouncer`; `moved` and `open` outputs; `readonly`.
- 1f32819: Add the `@cadenway/ui/components/kbd` entry point: `kbd[cwKbd]` (sizes `sm`, `default`, `lg`; variants `default`, `inverse`), `kbd[cwKbdGroup]` for a combination, and `cw-shortcut`, which writes a shortcut from its keys (`mod+K`, `g i`) for the platform with a spelled-out text for assistive technologies and an `ariaKeyShortcuts()` value.
- 1f32819: Add the `@cadenway/ui/components/label` entry point: `label[cwLabel]`, the visible name of a control, dimmed next to a disabled peer control or in a disabled field.
- 1f32819: Add the `@cadenway/ui/components/logo` entry point: `cw-logo`, the Cadenway mark in the brand violet or the ink color, switching to its small drawing under 32 px. The horizontal and stacked lockups come once their logotype is redrawn.
- 1f32819: Add the `@cadenway/ui/components/markdown` entry point: `cw-markdown` renders stored Markdown with Angular
  templates over the `marked` lexer (headings, paragraphs and breaks, bold, italic, `__underline__`,
  strike, inline code, safe links, bullet, numbered and task lists, quotes, code blocks through
  `cw-code-block`, separators, tables, `@[name](id)` mentions); HTML in the source is shown as text,
  never injected. It owns the Markdown grammar shared with the block editor.
- 1f32819: Add the `@cadenway/ui/components/menu` entry point: `cw-menu` (`side`, `align`, `ariaLabel`, `inline`; output `closed`; `data()` of the trigger that opened it), `[cwMenuTriggerFor]` on a button or on a menu item (submenus), `button[cwMenuItem]` (`variant` `default` or `destructive`, `inset`, `selected`, `disabled`; output `triggered`), `button[cwMenuItemCheckbox]` (`[(checked)]`), `cw-menu-radio-group` (`[(value)]`) with `button[cwMenuItemRadio]`, `cw-menu-group`, `cw-menu-label`, `cw-menu-separator` and `cw-menu-shortcut`. The panel opens in a CDK overlay from the trigger's corner, one menu at a time, with arrow, Home, End, typeahead, →/← submenu, Escape and Tab keys, and closes on an outside click.
- 1f32819: Add the `@cadenway/ui/components/message` entry point: `cw-message` (incoming, outgoing and system notices;
  author, relative French time, « modifié », sending and failed states with Réessayer, state notes
  with tones, action bar on hover) with `cw-message-avatar`, `cw-message-actions`, `cw-message-note`,
  `cw-message-thread`, `cw-message-footer` and `cw-message-group` (consecutive messages grouped).
- 1f32819: Add `@cadenway/ui/components/meter`: `cw-meter`, a `role="meter"` gauge with zones (normal, high at 80 %, critical at 95 %, optimum), a capacity threshold with its overrun, `bar`, `segmented` and `stacked` forms, a note, and loading and unmeasured states.
- 1f32819: Add the `@cadenway/ui/components/page-header` entry point: `cw-page-header` (`size` `default` or `compact`) with its parts `cw-page-header-title` (the page's `h1`), `cw-page-header-favorite` (`[(favorite)]`, `ariaLabel` « Favori », `aria-pressed`), `cw-page-header-description`, `cw-page-header-actions` and `cw-page-header-tabs`, which renders the projected `cw-tabs` in the `bar` variant with the « + Vue » area after it. Without tabs the default header draws its own bottom rule; the compact header puts everything on one 44 px row.
- 1f32819: Add the `@cadenway/ui/components/pagination` entry point: `cw-pagination` (`[(page)]`, `[(pageSize)]`, `total`, `pageSizes` = 10, 25, 50, 100 through `cw-select`, `variant` `full` or `simple`, `size` `default` or `sm`, `siblings`, `showFirstLast`, `showRange`, `ariaLabel`, `labels`), with `a[cwPaginationLink]` / `button[cwPaginationLink]` and `cw-pagination-ellipsis` for a routed pagination built by hand. Page changes are announced (« Page 6 sur 12 ») and a new page size goes back to page 1.
- 1f32819: Add the `@cadenway/ui/components/popover` entry point: `cw-popover` (`open` model, `side`, `align`, `sideOffset`, `arrow`, `modal`, `closeOnOutsideClick`, `size`: `sm`, `default`, `lg`, `ariaLabel`, `ariaLabelledby`), `[cwPopoverTrigger]`, `cw-popover-arrow` and `button[cwPopoverClose]`. The panel is a non-modal `role="dialog"` in a CDK overlay, flipped and shifted to stay on screen, revealed from the trigger corner; the focus moves into it on opening, and it closes on Escape, outside click, a new click of the trigger, a close button or when the focus tabs out, the focus returning to the trigger.
- 1f32819: Add `@cadenway/ui/components/priority-icon`: `cw-priority-icon`, the animated bars of the four task priorities
  (`CwPriorityKey`, French words in `CW_PRIORITY_LABELS`), with the `from` morph on mount and four
  sizes.
- 1f32819: Add `@cadenway/ui/components/progress`: `cw-progress`, a `role="progressbar"` bar with three variants (default, success, destructive), three sizes, and an indeterminate state.
- 1f32819: Add `@cadenway/ui/components/property-list`: `cw-property-list`, `cw-property-group`, `cw-property` and `[cwPropertyValue]`, the label / value rows of an item whose values edit in place through the projected `cw-select`, `cw-combobox`, `cw-date-picker` or `cw-inline-edit`. `vertical` rows (label column of `labelWidth`) or `inline` chips; « Vide » for an empty value, `hideEmpty` folds the empty rows behind « Champs vides N » (`[(showEmpty)]`), « Ajouter un champ » (`canAddField`, `addField`); read-only values with a lock, an `error` message linked to the control; each value named « label value ».
- 1f32819: Add the `@cadenway/ui/components/questionnaire` entry point: `form[cwQuestionnaire]` (one question per step,
  letter shortcuts, Enter to go on, required errors, `submitted` answers and a confirmation screen),
  `fieldset[cwQuestionnaireQuestion]` (single or multiple, value accessor and Signal Forms control),
  `label[cwQuestionnaireChoice]` (with « Autre » and its field), `legend[cwQuestionnaireTitle]`,
  `cw-questionnaire-description`, `cw-questionnaire-progress`, `cw-questionnaire-actions` and
  `cw-questionnaire-done`.
- 1f32819: Add `@cadenway/ui/components/radio-group`: `cw-radio-group` and `cw-radio-group-item` (vertical or
  horizontal, roving focus with wrapping arrows, `card` choice-card variant) for Signal Forms,
  Reactive Forms and `ngModel`.
- 1f32819: Add the first bricks: `@cadenway/ui/components/button` (six variants, eight sizes, loading, ripple),
  `@cadenway/ui/components/spinner` (ring, delayed indicator, loading overlay) and `@cadenway/ui/components/checkbox`
  (checked, indeterminate; Signal Forms and Reactive Forms).
- 1f32819: Add `@cadenway/ui/components/relations`: `cw-relations`, `cw-relation-picker` and `ng-template[cwRelationLeading]`. The relations of an item grouped by the consumer's relation types (in their order, empty groups hidden), each row with the consumer's glyph, the reference, the title as a link (the whole row clickable, `open`), the path of an item that lives elsewhere, a written warning (« Non terminée ») and the assignee; a row menu (Ouvrir la tâche, Changer le type, Copier le lien, Retirer la relation), Delete and Shift + F10 on the title; « Aucune relation. » when empty. « Ajouter » opens the picker in a popover: the type in a `cw-select`, then a search in a `cw-combobox` whose results come from the consumer (`search`, `results`, `loading`), an item already related disabled with « Déjà liée »; `add`, `remove`, `changeType`.
- 1f32819: Add `@cadenway/ui/components/select`: `cw-select` with `cw-select-group`, `cw-select-option`, `cw-select-separator` and `cw-select-empty`; a single-choice list in a CDK overlay with `aria-activedescendant` navigation, typeahead, the chosen option copied into the trigger through `CwSwap`, three sizes, and `[(value)]`, `[(open)]`, Signal Forms and `ControlValueAccessor` support.
- 1f32819: Add the `@cadenway/ui/components/separator` entry point: `cw-separator`, a 1 px line, horizontal or vertical, decorative by default, with an optional centered label.
- 1f32819: Add the `@cadenway/ui/components/sidebar` entry point: `cw-sidebar` (`[(state)]` expanded or collapsed, `collapsible` icon, offcanvas or none, Ctrl B, an off-canvas drawer with a backdrop under 768 px), `cw-sidebar-header`, `cw-sidebar-group` (`label`, `cwSidebarGroupAction` slot), `a[cwSidebarItem]` (`icon` Bold then Fill when `active`, `count`, `countLabel`, `tooltip` in the icon rail through `[cwTooltip]`, `aria-current="page"`), `cw-sidebar-space` (`name`, `icon` or initial, `color` from the space palette, `count`, `[(expanded)]`, → and ←, `cwSidebarSpaceAction` slot), `cw-sidebar-footer` and `button[cwSidebarToggle]`.
- 1f32819: Add the `@cadenway/ui/components/skeleton` entry point: `div[cwSkeleton]`, a loading shape with the `pulse`, `shimmer` or `none` animation, still under reduced motion.
- 1f32819: Add `@cadenway/ui/components/stat`: `cw-stat`, a dashboard figure with its change colored by its meaning (never its sign), the direction in visually hidden text, a period comparison, an optional goal track and shimmer loading or refresh spinner; `cw-stat-group` for a row of stats in one card and `cw-stat-sparkline` for an 80 × 28 px line or bar mini chart.
- 1f32819: Add `@cadenway/ui/components/status-icon`: `cw-status-icon`, the animated icon of the ten task statuses
  (`CwStatusKey`, French words in `CW_STATUS_LABELS`), with the `from` morph on mount, the milestone
  diamond and four sizes.
- 1f32819: Add the `@cadenway/ui/components/stepper` entry point: `cw-stepper` (`orientation` `horizontal` or `vertical`, `size` `default` or `sm`, `[(selected)]`, `linear` = true, `ariaLabel` = Progression, `labels`; methods `next()`, `previous()`, `reset()`) and `cw-step` (`label`, `description`, `optional`, `completed`, `error`, `editable`; its content is the panel of the current step). Done steps are buttons, steps to come plain text; ← → (↑ ↓ vertical), Home and End move between reachable steps; a change moves the focus to the new panel and is announced (« Étape 3 sur 5 : Équipe »).
- 1f32819: Add `@cadenway/ui/components/switch`: `cw-switch` (sizes `default`, `sm`; checked model) for Signal Forms,
  Reactive Forms and `ngModel`.
- 1f32819: Add `@cadenway/ui/components/table`: directives on the native table elements (`table[cwTable]`, `thead[cwTableHeader]`, `tbody[cwTableBody]`, `tfoot[cwTableFooter]`, `tr[cwTableRow]`, `th[cwTableHead]`, `td[cwTableCell]`, `td[cwTableEmpty]`, `caption[cwTableCaption]`) and `cw-table-container`.
- 1f32819: Add the `@cadenway/ui/components/tabs` entry point: `cw-tabs` (`[(value)]`, `variant` `segmented` or `bar`, `size` `default` or `sm`, `orientation` `horizontal` or `vertical` with `bar`, `activation` `automatic` or `manual`), `cw-tabs-list` (`ariaLabel`), `button[cwTab]` and `a[cwTab]` (`value`, `disabled`, `count`, `active` for router links; `exportAs: 'cwTab'` with `isActive()`), `cw-tab-panel` (`value`) and `provideCwTabs({ variant, size })`. One Tab stop with arrow, Home and End keys that wrap and skip disabled tabs; one indicator slides to the active tab (off under reduced motion). Buttons make a `tablist` with linked `tabpanel`s; links make a `navigation` whose active link is `aria-current="page"`.
- 1f32819: Add `@cadenway/ui/components/textarea`: `textarea[cwTextarea]`, growing with its content between 64 and
  240 px (`autoResize`), on the native value accessor, with `aria-invalid` from the bound form
  control.
- 1f32819: Add `@cadenway/ui/components/time-tracker`: `cw-time-tracker` (timer stopped, running and paused with `[(state)]`, a live `h:mm:ss` duration, `start`, `pause`, `resume` and `stop` rounded to the minute; the total against the estimate through `cw-meter`, the excess written « +33 min »; the billable line; a `compact` chip), `cw-time-entry-list` (entries with person, date, note, billable, duration, a running entry, totals, edit, duplicate and remove) and `cw-time-entry-form` (shortcuts « + 15 min » … « + 2 h », a duration read as typed, date, note, billable; opened from « Ajouter du temps »). `parseDuration` reads « 1 h 30 », « 1:30 », « 90 min », « 1,5 h » (a bare number in minutes, or hours for an estimate) and `formatDuration` writes « 1 h 30 », « 48 min » or `h:mm:ss`.
- 1f32819: Add `@cadenway/ui/components/timeline`: `cw-timeline`, a generic Gantt tree grid with a name column, day, week and month scales and an eight-step zoom (Ctrl + wheel, Ctrl + / −), bars moved and resized by pointer and by the arrows, finish-to-start dependency arrows with conflicts, milestones, today line, weekends, collapsible groups, selection and « Planifier » for undated items; `CwTimelineBarDef` and `CwTimelineToolbar`.
- 1f32819: Add `@cadenway/ui/components/toast`: `cw-toaster` and `CwToastService` (`show`, `success`, `info`, `warning`, `error`, `loading`, `promise`, `update`, `dismiss`); a title, a description, one action or `undo` (« Annuler »), 6 s by default (errors and running operations stay), durations paused on hover and focus, a folded stack that unfolds on hover or F8, swipe to dismiss, `role="status"` or `role="alert"` for errors.
- 1f32819: Add the `@cadenway/ui/components/toggle-group` entry point: `cw-toggle-group` and `button[cwToggleGroupItem]`,
  single (radio group) or multiple choice, welded or spaced, horizontal or vertical, with a roving
  tabindex, `[(value)]`, Signal Forms (`[formField]`) and Reactive or template-driven forms.
- 1f32819: Add the `@cadenway/ui/components/toggle` entry point: `button[cwToggle]`, a two-state button with
  `[(pressed)]`, `aria-pressed`, the `default` and `outline` variants, three sizes and the press ripple.
- 1f32819: Add the `@cadenway/ui/components/toolbar` entry point: `cw-toolbar` (`ariaLabel` required, `size` `default` or `sm`, `overflowLabel` « Plus d’options »; output `overflowChange`), `cw-toolbar-group`, `cw-toolbar-separator`, `cw-toolbar-spacer`, `[cwToolbarItem]` (`overflowLabel`, `overflowIcon`, `pinned`) and `cw-toolbar-overflow`. The `[cwToolbarItem]` controls share one Tab stop with ← → (in a loop), Home and End navigation; when the width runs short, the non-pinned ones move from the last into a « Plus » `cw-menu`.
- 1f32819: Add the `@cadenway/ui/components/tooltip` entry point: the `[cwTooltip]` directive (text or template, `cwTooltipShortcut` keys drawn with the inverse `kbd[cwKbd]`, `cwTooltipSide`, `cwTooltipAlign`, `cwTooltipArrow`, `cwTooltipOpenDelay`, `cwTooltipDisabled`) and `provideCwTooltip({ openDelay, skipDelay })`. The bubble is a `role="tooltip"` in a CDK overlay, referenced by the host's `aria-describedby` while open; it opens after 700 ms of hover, at once on keyboard focus and within the 300 ms skip window, stays open while hovered, closes on leave, blur, press and Escape, one at a time.

### Patch Changes

- 1f32819: Use an internal provider token to avoid a circular import between avatars and their group.
- 1f32819: Wait for pagination label animations before checking story accessibility.
- 1f32819: Reuse shared date and text normalization utilities and keep command search highlights aligned with accented and emoji text.
- 1f32819: Wait for both spinner labels before checking the Storybook interaction.
- 1f32819: Style priority and status icon morphs with Tailwind utilities while preserving their motion and reduced-motion behavior.
- 1f32819: Propagate touched and disabled states consistently from the time entry form to Angular forms.
- 1f32819: Use the timer handle type supplied by the active runtime declarations in the time tracker.
- 1f32819: Cover timeline date boundaries and keyboard activation of editor and combobox options.
- 1f32819: Document UI declarations and make their types and class member accessibility explicit throughout the package.
- 1f32819: Organize the shared Angular forms compatibility test with the package integration tests.
- 1f32819: Improve keyboard handling of listbox options and remove inline lint suppressions from UI components.

## 0.2.0

### Minor Changes

- c1141b2: Declare the third-party dependencies the bricks are built on. `@cadenway/ui` now requires `@angular/cdk`, `@angular/aria`, `@angular/forms` and `@ng-icons/core` as peer dependencies, and depends on Tiptap (`@tiptap/core`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-list`, `@tiptap/extensions`, `@tiptap/suggestion`, `@tiptap/markdown`), `@floating-ui/dom` and `marked` for the future `cw-block-editor` and `cw-markdown` bricks. `@cadenway/icons` depends on `@ng-icons/svgl` and `@ng-icons/flag-icons` for logos and flags. `@cadenway/tokens` takes the Inter and Geist Mono variable fonts from Fontsource as development dependencies; what it publishes is unchanged.

## 0.1.0

### Minor Changes

- 85a4d03: Bootstrap the three packages: `@cadenway/tokens` ships the structure of `tokens.css` and `theme.css` without values yet, `@cadenway/icons` exports `provideCadenwayIcons()`, and `@cadenway/ui` is an Angular library whose public API is still empty.
