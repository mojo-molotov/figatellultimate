---
'@figatellultimate/fs-node': patch
---

Ignore `ENOENT` in `removeEmptyFolders` so concurrent deletion during cleanup does not fail `commit()`.
