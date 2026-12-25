---
{}
---

`SearchBoxResult` keeps its own registration ref stable across re-renders and respects `event.defaultPrevented` in `onClickCapture` and `onAuxClick` (covered by the `@figatellultimate/search` patch changeset in this train).
