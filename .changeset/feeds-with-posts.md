---
'@figatellultimate/next16': patch
---

A term that only posts marked `noindex` carry has no feed: its page announces none, and the address answers 404 instead of an empty feed, as does a feed route bound to that term (`term`). `feedUrlOf` and `announceFeeds` accept only the names a feed is filtered by: `authors`, `series` and `tags`.
