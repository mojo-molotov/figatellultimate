---
'@figatellultimate/core': minor
'@figatellultimate/cli': minor
'@figatellultimate/fs-node': minor
---

Warn when a shallow clone cuts off the history that modification dates come from. A file last changed before the clone's first commit has no known date, and the non-blocking `shallow-git-history` warning says how to fetch the whole history; files changed after it keep their dates. `readGitLastModifiedMap` now keeps those dates on a shallow clone, and reports the others in a new `truncated` set.
