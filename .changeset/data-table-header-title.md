---
'@cadenway/ui': minor
---

`cw-data-table`: header titles, and columns declared after the first rendering.

- `headerTitle` on `cw-data-table-column` and `CwColumnDef`: the header's `title` (« Trier par
  Statut », « Champ personnalisé · Points »), never its accessible name.
- Fix: a `cw-data-table-column` the consumer creates in an `@for` (custom fields) with a bound
  `key` no longer throws NG0950 (« Input "key" is required but no value is available yet ») in a
  virtual table or at the first rendering: the table takes a column into account once its inputs
  are set.
