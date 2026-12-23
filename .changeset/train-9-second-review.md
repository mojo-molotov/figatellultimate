---
"@figatellultimate/cli": patch
"@figatellultimate/core": patch
"@figatellultimate/messages": minor
---

`figatellultimate build` stops on a `title` or a `description` of `pages.root` that is not one of your messages (`unknown-term-list-message`). A redirect from the address of a list your app does not serve is no longer said to hide a page, and a link to it is reported as dead. The check of what is at the root of the term pages reads the page itself, never a slot drawn beside it nor a comment in it, and looks at a base a collection shares when that collection has no page there.
