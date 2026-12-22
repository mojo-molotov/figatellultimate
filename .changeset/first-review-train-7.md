---
'@figatellultimate/cli': minor
'@figatellultimate/content-collections': patch
---

`figatellultimate migrate` names the files a collection's `exclude` leaves out, which it does not move. A pattern of `exclude` that names a folder (`'drafts'`, `'**/_*'`) leaves out all it holds, hidden files included, as Content Collections reads it, and nested collections no longer make every content label look unknown.
