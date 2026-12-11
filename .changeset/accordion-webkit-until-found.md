---
'@cadenway/ui': patch
---

Keep `cw-accordion` closed panels `inert`, never `hidden="until-found"`, in WebKit before Safari 27,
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
