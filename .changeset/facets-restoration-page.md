---
'@figatellultimate/facets': patch
---

Sanitize non-finite/fractional page numbers in `useFacetedCollection.searchOf`, clear `placing.current` when standalone batch restoration is superseded, guard `nextScrollIndex >= 0` on restore error, catch synchronous throws in `usePagedCollection.prefetch`, and guard `definition.indexes` with `Object.hasOwn`.
