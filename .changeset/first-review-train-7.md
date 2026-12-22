---
'@figatellultimate/cli': minor
'@figatellultimate/content-collections': patch
---

`figatellultimate migrate` names the files a collection's `exclude` leaves out, which it does not move. A folder's name in `exclude` (`'drafts'`) leaves out all it holds, as Content Collections reads it, and nested collections no longer make every content label look unknown.
