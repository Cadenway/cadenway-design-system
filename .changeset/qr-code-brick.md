---
'@cadenway/ui': minor
---

Add `@cadenway/ui/components/qr-code`: `cw-qr-code` draws a QR Code for its `value` (byte mode, UTF-8, versions 1 to 40, `errorCorrection` L, M, Q or H, M by default) as one SVG image named by `ariaLabel` (« Code QR » by default, replaceable with `provideCwQrCodeLabels`), with `size` in px and a `margin` quiet zone in modules; it stays dark on light in the dark theme and uses an encoder of its own, with no runtime dependency.
