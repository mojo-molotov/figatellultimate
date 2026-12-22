---
'@figatellultimate/core': minor
'@figatellultimate/fs-node': minor
'@figatellultimate/cli': minor
---

`build`, `check` and `watch` read `redirects.json`: a loop, a chain or a target missing under a collection's base is an error, and a page renamed without a redirect a warning. A target only the app can answer, another writing of a page's address, or a redirect that hides a page is a warning too (`doubtful-redirect`). `validateRedirects` compares addresses as hosts do, with or without their final slash, and refuses an old address with a query.
