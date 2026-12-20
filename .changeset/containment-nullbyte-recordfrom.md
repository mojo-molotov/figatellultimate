---
'@figatellultimate/pagefind': patch
'@figatellultimate/fs-node': patch
'@figatellultimate/core': patch
---

Add explicit path-containment assertions in `pagefind`'s `writeBundles`, reject null bytes in `fs-node`'s `assertInsideOutput`, and define own properties via `Object.defineProperty` in `core`'s `recordFrom`.
