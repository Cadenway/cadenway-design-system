---
'@cadenway/ui': minor
---

`cw-meter`: data tones, a header with a leading element and its note, and a value held in range.

- `tone` (`CwMeterTone`, `chart-1` … `chart-5`) paints the fill of a `bar` or `segmented` gauge,
  and `CwMeterSeries.tone` a part of a `stacked` gauge and its swatch, with a data color (a
  person's color); the zone, its note and its icon are unchanged.
- New `CwMeterLeadingDef` (`ng-template[cwMeterLeading]`): content before the header label (an
  avatar); `notePlacement="header"` (`CwMeterNotePlacement`) writes the note beside the label, still
  describing the meter.
- Fix: `aria-valuenow` is held within `[min, max]` (an overloaded person read `7` over a `max` of
  `6`); `aria-valuetext` keeps the real amount.
