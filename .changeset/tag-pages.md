---
"@figatellultimate/cli": minor
"@figatellultimate/codegen": minor
"@figatellultimate/core": minor
"@figatellultimate/next16": minor
"@figatellultimate/scaffold": minor
"@figatellultimate/site": minor
"@figatellultimate/themes": patch
"@figatellultimate/ui": minor
---

Give each tag of a `blogPreset` blog a page of its own, with its filters, its pagination, its feed and its schema.org `CollectionPage`. Serve them with the Next.js kit's `tagsRoute` (`app/[locale]/tags/[...url]/page.tsx`) and `tagListingRoute` (`app/[locale]/tag-listing/[...term]/route.ts`), or write `tags: { terms, pages: false }` to have none: a tag that is not a lowercase URL segment needs one or the other.

`/tags` lists the tags in use, by name, each with its number of posts: serve it with the kit's `tagListRoute` (`app/[locale]/tags/page.tsx`). At the foot of a post, its tags lead to their pages. `tags: { terms, pages: { root } }` says what is there: `'list'` by default, the list's options (`{ title, description, counts, indexed, llms }`), `'own'` for a page you write in the content or the app, or `'none'`. `figatellultimate build` warns when the site does otherwise (`own-root`). `defineTaxonomy`'s `pages` takes `root` too: left out, there is no list, and nothing is checked.

The folder of the tag pages must be `[...url]`: an optional `[[...url]]` would answer `/tags` itself, and the build stops on it (`route-shadowed`). A content page under `/tags/` is still an error with split routes: move it, or the tags with `pages: { base: 'topics' }`.

They stay out of the search engines, the sitemap and the LLM artifacts unless `tags.pages` asks for them: `indexed: true` for the first two, `llms: true` for the last. `defineTaxonomy`'s `pages` takes `llms` too, off by default, with `metadata.title` naming a term.
