---
'@figatellultimate/next16': minor
'@figatellultimate/scaffold': patch
---

A blog's feeds answer the query string of its listing (`/feed.xml?tags=release&authors=ada`), so every tag, author, series and combination has its feed without a route of its own; a term no post carries answers 404. With `head.feedCollection` naming the blog the feed serves, author and series pages announce theirs before the site's, and `siteKit.feedUrlOf` gives any other's address. The kit's pages now announce feeds in their metadata instead of the layout's head: a page written by hand calls `siteKit.announceFeeds(metadata, locale)`. The feeds are no longer prerendered: they are built on request and cacheable by a CDN for an hour. `blogFeedRoute` and `blogJsonFeedRoute` also take an optional `term` and `filter`.
