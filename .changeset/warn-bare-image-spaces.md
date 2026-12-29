---
'@figatellultimate/core': patch
'@figatellultimate/cli': patch
---

Report a missing-image error when a bare local Markdown image path contains a space. Encode the space as `%20` or wrap the path in angle brackets.
