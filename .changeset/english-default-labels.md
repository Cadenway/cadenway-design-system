---
'@cadenway/ui': minor
---

Default texts and locale are now English. Every text a brick writes by itself (accessible names,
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
