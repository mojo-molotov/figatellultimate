---
'@figatellultimate/core': minor
'@figatellultimate/fs-node': minor
'@figatellultimate/cli': minor
---

`build`, `check` and `watch` read `redirects.json`: a loop, a chain or a missing target is an error, and a page renamed without a redirect a warning. A target only the app can answer, or another writing of a page's address, is a warning too (`doubtful-redirect`).
