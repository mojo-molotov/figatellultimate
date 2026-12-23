---
'@figatellultimate/fs-node': patch
'@figatellultimate/cli': patch
---

A project opened through a symbolic link keeps its modification dates from git: they were all lost, without a warning. `readGitLastModifiedMap` gives the folder's place in the repository (`prefix`).
