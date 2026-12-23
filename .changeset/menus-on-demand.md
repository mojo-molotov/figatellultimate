---
"@figatellultimate/facets": patch
"@figatellultimate/next16": patch
---

The blog's listings load the menus of their pagination on demand, as the documentation's lists do: about 1 kB less script on their first load, and nothing at all for a phone that scrolls. `LazyPageSelect` and `LazyPagination` do the same in a list that places its controls itself.

What stands for a menu until it loads is now in the server's page, without `Suspense`: React's own script for it leaves the HTML of every paginated list.
