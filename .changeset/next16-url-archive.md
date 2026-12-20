---
'@figatellultimate/next16': patch
---

Normalize trailing slashes when comparing locations in `useNextUrl` (avoiding redirect loops under `trailingSlash: true`), and load page 1 when returning from "Show all" to pagination after starting on `page > 1` in `NextArchiveList`.
