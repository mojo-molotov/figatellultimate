---
'@figatellultimate/ui': patch
---

`createMdxComponents` no longer wraps `sr-only` headings (such as GFM footnote labels) in a self-link anchor, avoiding an invisible keyboard focus stop.
