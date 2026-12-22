---
'@figatellultimate/next16': minor
---

A blog's feeds answer the query string of its listing (`/feed.xml?tags=release&authors=ada`), so every tag, author, series and combination has its feed without a route of its own; a term no post carries answers 404. Author and series pages announce theirs, `siteKit.feedUrlOf` gives any other's address, and `toNextPageMetadata` takes a page's `feed`. The feeds are no longer prerendered: they are built on request and cacheable by a CDN for an hour. `blogFeedRoute` and `blogJsonFeedRoute` also take an optional `term` and `filter`.
