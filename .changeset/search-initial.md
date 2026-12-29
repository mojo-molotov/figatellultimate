---
'@figatellultimate/search': patch
'@figatellultimate/next16': patch
---

Choose what the search dialog checks and sorts by when it opens: `createNextSite({ search: { initial } })` and the
`initial` prop of `SearchBox` and `SearchDialog` take `{ filter: ['docs'], sort: 'date-desc' }`. The reader changes it
freely, and the field always starts empty.
