---
'@figatellultimate/messages': patch
---

Merge repeated `select` options and `open` flags for the same argument, deduplicate `missing-plural-other` and `missing-plural-category` diagnostics per argument, and replace `!(file in modules)` with `!Object.hasOwn(modules, file)`.
