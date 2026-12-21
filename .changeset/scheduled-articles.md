---
'@figatellultimate/core': minor
'@figatellultimate/cli': minor
---

Exclude scheduled entries whose `publishedTime` is after `environment.now` during production builds (`reason: 'scheduled'`), keeping them visible in development alongside drafts.
