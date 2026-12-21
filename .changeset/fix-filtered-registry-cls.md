---
"@figatellultimate/next16": patch
"@figatellultimate/themes": patch
---

Keep `data-filtered-listing='loading'` active on split-index listings until both the index and the visible page's card chunks have loaded (or failed), and hide `listing-controls` during that phase to prevent the cards collapse/expand and sort-button layout shifts on filtered loads.
