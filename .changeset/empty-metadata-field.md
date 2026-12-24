---
"@figatellultimate/cli": minor
"@figatellultimate/core": minor
"@figatellultimate/site": patch
---

`figatellultimate build` warns about a title, a description or an image written empty in a page's frontmatter (`empty-metadata-field`). A value made of spaces is read as left out too: a title of spaces became the page's title, and such an image pointed link previews at the home page.
