---
'@cadenway/ui': minor
---

Add `@cadenway/ui/components/qr-code`: `cw-qr-code` draws a QR Code for its `value` (byte mode, UTF-8 with the UTF-8 ECI header for non-ASCII text, versions 1 to 40, `errorCorrection` L, M, Q or H, M by default) as one SVG image named by `ariaLabel` (« Code QR » by default, replaceable with `provideCwQrCodeLabels`), with `size` in px and a `margin` quiet zone in modules; it paints black modules on its own white ground, quiet zone included, in every theme, and uses an encoder of its own, with no runtime dependency.
