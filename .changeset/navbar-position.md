---
'@figatellultimate/ui': patch
'@figatellultimate/next16': patch
'@figatellultimate/themes': patch
---

Choose where the navbar stays, page by page: `createNextSite({ header: { navbar } })` and `Navbar`'s `position` take
`'page'` (it scrolls away with the page) or `'sticky'` (it stays at the top, never detached). Left out, the theme decides
as before.
