---
"@figatellultimate/facets": minor
"@figatellultimate/next16": minor
"@figatellultimate/ui": patch
---

A link to a listing's page keeps its page when a network or a campaign adds a parameter to it: `/blog/page/3?fbclid=…` opened page 1, and `/blog?utm_source=…` loaded the whole index for nothing. The blog's listings, the sections and the archive of `@figatellultimate/next16/kit` do it by themselves. For a listing of your own, pass `selects`, the parameters that filter and sort it, to `useNextUrl` or `NextUrlBoundary`; an engine gives its facets' names as `facets`. Given its `selection`, `filteredListingScript` hides the cards for those parameters only.
