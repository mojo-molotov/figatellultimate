---
"@figatellultimate/facets": patch
"@figatellultimate/next16": minor
"@figatellultimate/themes": minor
---

On a phone, the posts of a tag, an author and a category load as the reader scrolls, as the blog's folders do, their filters and sort kept. An address with a page in it (`/page/2`, `?page=2`) keeps its pagination, back on the first page too, and so does a phone without scripts, on every list.

`BlogListingViewLabels` asks for `failure.more`, the name of the button that loads more posts without scrolling: `blogListingLabelsFrom` gives it already.
