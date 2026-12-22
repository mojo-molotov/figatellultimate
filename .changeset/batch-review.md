---
'@figatellultimate/core': patch
'@figatellultimate/fs-node': patch
'@figatellultimate/next16': patch
'@figatellultimate/site': minor
---

Keep the modification dates of a long git history, and the place Forward restores on the blog's root. A link holding thousands of slashes no longer slows the build down.

`@figatellultimate/site/blog` exports `POSTS_SELECTION`, the parameters that filter or sort posts in an address.
