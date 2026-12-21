---
'@figatellultimate/core': patch
'@figatellultimate/cli': patch
'@figatellultimate/fs-node': patch
---

Warn when modification dates would come from a shallow clone. Git would date every file with its one commit, so the build leaves those dates out, and the non-blocking `shallow-git-history` warning says how to fetch the whole history. `readGitLastModifiedMap` now returns the repository root and the tracked files on a shallow clone too.
