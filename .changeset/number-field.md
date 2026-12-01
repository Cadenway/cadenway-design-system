---
'@cadenway/ui': minor
---

Add `cw-number-field`, a number chosen by steps or typed (the seat count of the billing settings,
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
