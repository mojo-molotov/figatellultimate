---
"@figatellultimate/facets": patch
"@figatellultimate/search": patch
"@figatellultimate/ui": patch
"@figatellultimate/visual-effects": patch
---

A `ref` or a handler given to a part no longer switches off the part's own behavior: both run. With a `ref`, a pagination link lost the focus after a change of page, the facets' options and the search box's field, filter, sort, input and "see more" lost their focus or their scroll, `CursorGlow` no longer followed the mouse, and `CodeBlock` never filled the `ref`. An `onValueChange` on `SearchBoxInput` stopped the search, and an `onClickCapture` or `onAuxClick` on `SearchBoxResult` its opening in a new tab.
