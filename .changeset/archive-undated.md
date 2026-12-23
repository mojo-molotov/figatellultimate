---
"@figatellultimate/next16": patch
---

An archive no longer announces an empty last page when some posts have no date: `createNextArchiveBatches` counts the dated ones, as its batches hold them.
