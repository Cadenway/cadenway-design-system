---
'@cadenway/ui': patch
---

Keep `cw-accordion` closed panels `inert`, without `hidden="until-found"`, in WebKit before Safari 27. In Safari 26.x, VoiceOver cannot navigate into a panel once script removes its
`hidden="until-found"` (WebKit bug 310623, fixed in Safari 27.0), so an opened answer could be
announced as expanded but stay unreachable. The check runs in the browser only: the engine is WebKit
when the user agent names `AppleWebKit` without `Chrome/`, and the version is Safari's `Version/`
token. A WebKit browser without that token (Chrome, Firefox or Edge on iOS, in-app web views)
counts as affected, since iOS freezes its OS version in the user agent. The server render still
carries `hidden="until-found"`; an affected browser switches closed panels to `inert` as it
hydrates. Find in page does not reach closed panels in those browsers, as before searchable panels
shipped; Safari 27, Chromium browsers and Firefox keep them searchable.
