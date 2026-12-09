# Language

Everything written in this repository is in **English**: source code, identifiers, comments and
docblocks, documentation, agent prompts, rules, skills, hook messages, test titles, commit messages,
branch names, pull request titles and descriptions.

**Default user-facing copy is natural English.** Every brick text lives in its `CW_<ENTRY>_LABELS`
constant and is replaceable with its `provideCw<Entry>Labels` provider; the default locale is
`en-US`. Consumers supply French (the mockup's copy, word for word) through their own i18n: no
French locale ships in this repository. Keep UI strings out of logic: one place per brick. Text quoted
from the mockup (screen names such as `App.dc.html`) stays as it is, inside code formatting.

No emojis. The conversation with the user follows the user's language.
