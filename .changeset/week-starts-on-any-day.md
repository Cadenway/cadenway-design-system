---
'@cadenway/ui': minor
---

Start the calendar weeks on any day, so an application can follow an account's week-start preference.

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
